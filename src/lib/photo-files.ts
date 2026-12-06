// Rules shared by photo upload and photo edit in the Admin Portal.
// They match the "photos" storage bucket limits.
export const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

export const PHOTO_EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const PHOTO_ACCEPT = "image/jpeg,image/png,image/webp";

export function validatePhotoFile(file: File | null) {
  if (!file) return null;

  if (!PHOTO_EXTENSION_BY_TYPE[file.type]) {
    return "Only JPEG, PNG, and WebP images are allowed.";
  }

  if (file.size > MAX_PHOTO_SIZE) {
    return "Each image must be 5 MB or smaller.";
  }

  return null;
}

// Storage path for one image of a photo entry, e.g. "<id>/before-<uuid>.jpg".
export function photoPath(photoId: string, label: "before" | "after", file: File) {
  return `${photoId}/${label}-${crypto.randomUUID()}.${PHOTO_EXTENSION_BY_TYPE[file.type]}`;
}
