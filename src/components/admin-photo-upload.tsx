
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import {
  PHOTO_ACCEPT,
  photoPath,
  validatePhotoFile,
} from "@/lib/photo-files";

export default function AdminPhotoUpload() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [service, setService] = useState("");
  const [beforeFile, setBeforeFile] = useState<File | null>(null);
  const [afterFile, setAfterFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function uploadPhoto(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    setMessage("");

    if (!title.trim()) {
      setMessage("Please enter a photo title.");
      return;
    }

    // The website gallery shows before-and-after pairs only.
    if (!beforeFile || !afterFile) {
      setMessage("Please choose both a before photo and an after photo.");
      return;
    }

    const beforeError = validatePhotoFile(beforeFile);
    const afterError = validatePhotoFile(afterFile);

    if (beforeError || afterError) {
      setMessage(beforeError || afterError || "Invalid image.");
      return;
    }

    setLoading(true);

    const supabase = createClient();
    const photoId = crypto.randomUUID();
    const uploadedPaths: string[] = [];

    async function uploadImage(file: File, label: "before" | "after") {
      const path = photoPath(photoId, label, file);

      const { error } = await supabase.storage
        .from("photos")
        .upload(path, file, {
          contentType: file.type,
          upsert: false,
        });

      if (error) throw error;

      uploadedPaths.push(path);

      return path;
    }

    try {
      const beforePath = await uploadImage(beforeFile, "before");
      const afterPath = await uploadImage(afterFile, "after");

      const { error: databaseError } = await supabase
        .from("photos")
        .insert({
          id: photoId,
          title: title.trim(),
          service: service.trim(),
          before_path: beforePath,
          after_path: afterPath,
        });

      if (databaseError) throw databaseError;

      setTitle("");
      setService("");
      setBeforeFile(null);
      setAfterFile(null);
      form.reset();

      setMessage("Photo entry uploaded successfully.");

      // Reload the photo list below so the new entry appears.
      router.refresh();
    } catch (error) {
      if (uploadedPaths.length > 0) {
        try {
          const { error: cleanupError } = await supabase.storage
            .from("photos")
            .remove(uploadedPaths);

          if (cleanupError) {
            console.error("Photo cleanup failed:", cleanupError);
          }
        } catch (cleanupError) {
          console.error("Photo cleanup failed:", cleanupError);
        }
      }

      console.error("Photo upload failed:", error);
      setMessage("Unable to upload the photos. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={uploadPhoto}
      className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5"
    >
      <div>
        <h3 className="text-lg font-semibold">
          Add before-and-after photos
        </h3>

        <p className="mt-1 text-sm text-gray-600">
          Upload JPEG, PNG, or WebP images. Maximum 5 MB per image.
        </p>
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Photo title

        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={100}
          required
          className="rounded border border-gray-300 px-3 py-2"
          placeholder="Example: Kitchen deep clean"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Service

        <input
          value={service}
          onChange={(event) => setService(event.target.value)}
          className="rounded border border-gray-300 px-3 py-2"
          placeholder="Example: Cleaning"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Before image

        <input
          type="file"
          accept={PHOTO_ACCEPT}
          onChange={(event) =>
            setBeforeFile(event.target.files?.[0] ?? null)
          }
          className="text-sm"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        After image

        <input
          type="file"
          accept={PHOTO_ACCEPT}
          onChange={(event) =>
            setAfterFile(event.target.files?.[0] ?? null)
          }
          className="text-sm"
        />
      </label>

      {message && (
        <p role="status" className="text-sm text-gray-700">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-fit rounded-lg bg-[#70438f] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5a3574] disabled:opacity-50"
      >
        {loading ? "Uploading..." : "Upload photos"}
      </button>
    </form>
  );
}
