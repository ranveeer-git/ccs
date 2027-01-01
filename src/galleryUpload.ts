import type { GalleryPhoto } from "./content";

// Re-encode selected camera photos to apply orientation, strip metadata and keep uploads bounded.
export async function preparePhoto(
  file: File,
  upload: (file: File) => Promise<string>,
): Promise<GalleryPhoto> {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 25 * 1024 * 1024
  )
    throw new Error("Choose JPEG, PNG or WebP photos up to 25 MB each.");
  const image = await createImageBitmap(file).catch(() => {
    throw new Error("Could not read " + file.name + ". Choose another photo.");
  });
  try {
    const encode = async (limit: number, quality: number) => {
      const ratio = Math.min(1, limit / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * ratio));
      canvas.height = Math.max(1, Math.round(image.height * ratio));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("This browser cannot resize the photo.");
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality),
      );
      if (!blob || blob.size > 4194304)
        throw new Error("Please try a smaller version of " + file.name);
      return {
        file: new File([blob], "photo.webp", { type: blob.type }),
        width: canvas.width,
        height: canvas.height,
      };
    };
    const full = await encode(1920, 0.9);
    const small =
      Math.max(full.width, full.height) > 750 ? await encode(750, 0.8) : null;
    const src = await upload(full.file);
    const thumb = small ? await upload(small.file) : src;
    return {
      src,
      thumb,
      width: full.width,
      height: full.height,
      caption: "Churu Container Service fleet",
    };
  } finally {
    image.close();
  }
}
