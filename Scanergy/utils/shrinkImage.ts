export async function shrinkImage(
  file: File,
  targetBytes = 950_000,
  maxSide = 1600,
  mime = "image/webp"
): Promise<File> {
  // Load image
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  let w = Math.round(bmp.width * scale);
  let h = Math.round(bmp.height * scale);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  canvas.width = w;
  canvas.height = h;
  ctx.drawImage(bmp, 0, 0, w, h);

  // Binary-search quality until under 1 MB
  let lo = 0.4, hi = 0.9, q = 0.8;
  let blob = await new Promise<Blob>(r => canvas.toBlob(b => r(b!), mime, q)!);

  for (let i = 0; i < 6 && blob.size > targetBytes; i++) {
    q = (lo + hi) / 2;
    blob = await new Promise<Blob>(r => canvas.toBlob(b => r(b!), mime, q)!);
    if (blob.size > targetBytes) hi = q; else lo = q;
  }

  // If still too big, downscale further once
  if (blob.size > targetBytes) {
    const factor = Math.sqrt(targetBytes / blob.size);
    w = Math.round(w * factor);
    h = Math.round(h * factor);
    canvas.width = w;
    canvas.height = h;
    ctx.drawImage(bmp, 0, 0, w, h);
    blob = await new Promise<Blob>(r => canvas.toBlob(b => r(b!), mime, 0.75)!);
  }

  const name = file.name.replace(/\.\w+$/, "") + ".webp";
  return new File([blob], name, { type: mime });
}
