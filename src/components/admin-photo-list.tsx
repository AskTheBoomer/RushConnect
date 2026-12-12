"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import {
  PHOTO_ACCEPT,
  photoPath,
  validatePhotoFile,
} from "@/lib/photo-files";

type Photo = {
  id: string;
  title: string;
  service: string;
  before_path: string | null;
  after_path: string | null;
};

export default function AdminPhotoList({
  initialPhotos,
}: {
  initialPhotos: Photo[];
}) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  function photoUrl(path: string | null) {
    if (!path) return null;
    return createClient().storage.from("photos").getPublicUrl(path).data
      .publicUrl;
  }

  async function deletePhoto(photo: Photo) {
    // Ask for confirmation before deleting.
    const confirmed = window.confirm(
      `Delete "${photo.title}"? This will permanently delete its record and associated images.`
    );

    if (!confirmed) return;

    setBusyId(photo.id);
    setMessage("");

    const supabase = createClient();

    try {
      // Delete the database record first.
      const { data, error } = await supabase
        .from("photos")
        .delete()
        .eq("id", photo.id)
        .select("id")
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setMessage("The photo record could not be deleted. Please refresh and try again.");
        return;
      }

      // Remove the deleted record from the displayed list.
      setPhotos((current) =>
        current.filter((item) => item.id !== photo.id)
      );

      // Remove associated files from Supabase Storage.
      const paths = [photo.before_path, photo.after_path].filter(
        (path): path is string => Boolean(path)
      );

      if (paths.length > 0) {
        const { data: removed, error: storageError } = await supabase.storage
          .from("photos")
          .remove(paths);

        // Storage reports no error when it removes nothing, so check the count.
        if (storageError || (removed ?? []).length !== paths.length) {
          console.error("Photo file cleanup failed:", storageError);
          setMessage(
            `"${photo.title}" was removed from the website, but its image files could not be deleted from storage.`
          );
          return;
        }
      }

      setMessage(`"${photo.title}" was deleted successfully.`);
    } catch (error) {
      console.error("Photo delete failed:", error);
      setMessage("Unable to delete the photo. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function savePhoto(
    photo: Photo,
    changes: {
      title: string;
      service: string;
      beforeFile: File | null;
      afterFile: File | null;
    }
  ) {
    const title = changes.title.trim();

    if (!title) {
      setMessage("Please enter a photo title.");
      return;
    }

    const fileError =
      validatePhotoFile(changes.beforeFile) ||
      validatePhotoFile(changes.afterFile);

    if (fileError) {
      setMessage(fileError);
      return;
    }

    setBusyId(photo.id);
    setMessage("");

    const supabase = createClient();
    const uploadedPaths: string[] = [];

    async function upload(file: File, label: "before" | "after") {
      const path = photoPath(photo.id, label, file);
      const { error } = await supabase.storage
        .from("photos")
        .upload(path, file, { contentType: file.type, upsert: false });

      if (error) throw error;

      uploadedPaths.push(path);
      return path;
    }

    try {
      // 1. Upload any replacement images first.
      const beforePath = changes.beforeFile
        ? await upload(changes.beforeFile, "before")
        : photo.before_path;
      const afterPath = changes.afterFile
        ? await upload(changes.afterFile, "after")
        : photo.after_path;

      // 2. Save the new title, service, and image paths.
      const { data, error } = await supabase
        .from("photos")
        .update({
          title,
          service: changes.service.trim(),
          before_path: beforePath,
          after_path: afterPath,
        })
        .eq("id", photo.id)
        .select("id, title, service, before_path, after_path")
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("No photo record was updated.");

      setPhotos((current) =>
        current.map((item) => (item.id === photo.id ? (data as Photo) : item))
      );
      setEditingId(null);

      // 3. Remove the images that were replaced.
      const replaced = [
        changes.beforeFile ? photo.before_path : null,
        changes.afterFile ? photo.after_path : null,
      ].filter((path): path is string => Boolean(path));

      if (replaced.length > 0) {
        const { data: removed, error: storageError } = await supabase.storage
          .from("photos")
          .remove(replaced);

        if (storageError || (removed ?? []).length !== replaced.length) {
          console.error("Old photo cleanup failed:", storageError);
        }
      }

      setMessage(`"${title}" was updated successfully.`);
    } catch (error) {
      // Nothing was saved, so remove any images uploaded for this edit.
      if (uploadedPaths.length > 0) {
        try {
          await supabase.storage.from("photos").remove(uploadedPaths);
        } catch (cleanupError) {
          console.error("Photo cleanup failed:", cleanupError);
        }
      }

      console.error("Photo update failed:", error);
      setMessage("Unable to update the photo. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  if (photos.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        {message && (
          <p role="status" className="text-sm text-gray-700">
            {message}
          </p>
        )}
        <p className="text-sm text-gray-600">No photo records yet.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {message && (
        <p role="status" className="text-sm text-gray-700">
          {message}
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {photos.map((photo) => {
          const complete = Boolean(
            photo.before_path && photo.after_path
          );
          const beforeUrl = photoUrl(photo.before_path);
          const afterUrl = photoUrl(photo.after_path);

          return (
            <li
              key={photo.id}
              className="rounded border border-gray-200 p-4 text-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-4">
                  {/* Thumbnails so the owner can tell entries apart */}
                  <div className="flex shrink-0 gap-2">
                    {[
                      { url: beforeUrl, label: "Before" },
                      { url: afterUrl, label: "After" },
                    ].map(({ url, label }) => (
                      <div key={label} className="text-center">
                        {url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={url}
                            alt={`${label}: ${photo.title}`}
                            className="h-16 w-16 rounded object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded bg-gray-100 text-xs text-gray-500">
                            None
                          </div>
                        )}
                        <p className="mt-1 text-xs text-gray-500">{label}</p>
                      </div>
                    ))}
                  </div>

                  <div>
                    <p className="font-semibold">
                      {photo.title}
                    </p>

                    <p className="text-gray-600">
                      {photo.service || "No service set"}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {complete
                        ? "Complete photo pair (shown on site)"
                        : "Incomplete: add both images to show it on the site"}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingId(editingId === photo.id ? null : photo.id)
                    }
                    disabled={busyId !== null}
                    className="w-fit rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {editingId === photo.id ? "Cancel" : "Edit"}
                  </button>

                  <button
                    type="button"
                    onClick={() => deletePhoto(photo)}
                    disabled={busyId !== null}
                    className="w-fit rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {busyId === photo.id && editingId !== photo.id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </div>

              {editingId === photo.id && (
                <PhotoEditForm
                  photo={photo}
                  saving={busyId === photo.id}
                  onSave={(changes) => savePhoto(photo, changes)}
                />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PhotoEditForm({
  photo,
  saving,
  onSave,
}: {
  photo: Photo;
  saving: boolean;
  onSave: (changes: {
    title: string;
    service: string;
    beforeFile: File | null;
    afterFile: File | null;
  }) => void;
}) {
  const [title, setTitle] = useState(photo.title);
  const [service, setService] = useState(photo.service ?? "");
  const [beforeFile, setBeforeFile] = useState<File | null>(null);
  const [afterFile, setAfterFile] = useState<File | null>(null);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave({ title, service, beforeFile, afterFile });
      }}
      className="mt-4 flex flex-col gap-3 rounded border border-gray-200 bg-gray-50 p-4"
    >
      <label className="flex flex-col gap-1 font-medium">
        Photo title
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={100}
          required
          disabled={saving}
          className="rounded border border-gray-300 bg-white px-3 py-2 font-normal"
        />
      </label>

      <label className="flex flex-col gap-1 font-medium">
        Service
        <input
          value={service}
          onChange={(event) => setService(event.target.value)}
          disabled={saving}
          className="rounded border border-gray-300 bg-white px-3 py-2 font-normal"
        />
      </label>

      <label className="flex flex-col gap-1 font-medium">
        Replace before image (optional)
        <input
          type="file"
          accept={PHOTO_ACCEPT}
          disabled={saving}
          onChange={(event) =>
            setBeforeFile(event.target.files?.[0] ?? null)
          }
          className="text-sm font-normal"
        />
      </label>

      <label className="flex flex-col gap-1 font-medium">
        Replace after image (optional)
        <input
          type="file"
          accept={PHOTO_ACCEPT}
          disabled={saving}
          onChange={(event) =>
            setAfterFile(event.target.files?.[0] ?? null)
          }
          className="text-sm font-normal"
        />
      </label>

      <p className="text-xs text-gray-500">
        Leave an image empty to keep the current one. JPEG, PNG, or WebP, up
        to 5 MB.
      </p>

      <button
        type="submit"
        disabled={saving}
        className="w-fit rounded-lg bg-[#70438f] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5a3574] disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
