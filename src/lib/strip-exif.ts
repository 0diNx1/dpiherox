/**
 * Re-encodes an image in the browser: drops EXIF data (such as GPS) and
 * shrinks it until it fits the size limit.
 */
export async function prepareImage(file: File, maxBytes: number, maxSide: number): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  const canvas = document.createElement("canvas");
  const encode = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  try {
    let side = Math.min(maxSide, Math.max(image.width, image.height));
    for (let attempt = 0; attempt < 6; attempt++, side = Math.round(side * 0.8)) {
      const scale = side / Math.max(image.width, image.height);
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const draw = canvas.getContext("2d")!;
      draw.drawImage(image, 0, 0, canvas.width, canvas.height);
      // Keep the original format first, so screenshots stay sharp.
      let blob = await encode(file.type, 0.9);
      if (blob && blob.size <= maxBytes) return blob;
      blob = await encode("image/webp", 0.85);
      if (blob?.type === "image/webp" && blob.size <= maxBytes) return blob;
      // Browsers without WebP output: JPEG on a white background.
      draw.globalCompositeOperation = "destination-over";
      draw.fillStyle = "#fff";
      draw.fillRect(0, 0, canvas.width, canvas.height);
      blob = await encode("image/jpeg", 0.85);
      if (blob && blob.size <= maxBytes) return blob;
    }
    throw new Error("Image is too large");
  } finally {
    image.close();
  }
}
