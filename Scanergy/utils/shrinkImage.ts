export async function shrinkImage(
  file: File,
  maxSide = 2800,
  quality = 0.82,
  mime = "image/webp"
): Promise<File> {
  if (file.size < 6 * 1024 * 1024) return file;

  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bmp, 0, 0, w, h);

  const blob: Blob = await new Promise(res => canvas.toBlob(b => res(b!), mime, quality)!);
  const name = file.name.replace(/\.\w+$/, "") + ".webp";
  return new File([blob], name, { type: mime });
}
