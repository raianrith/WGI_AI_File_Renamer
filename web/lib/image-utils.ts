const MAX_DIMENSION = 1024;

function getExtension(filename: string): string {
  return filename.toLowerCase().split(".").pop() ?? "";
}

export function getOutputFormat(originalFormat: string): string {
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(originalFormat)) return originalFormat;
  if (["heic", "heif"].includes(originalFormat)) return "jpg";
  if (["svg", "pdf"].includes(originalFormat)) return "png";
  return "jpg";
}

async function blobToImageBitmap(blob: Blob): Promise<ImageBitmap> {
  return createImageBitmap(blob);
}

async function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality = 0.92): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Failed to create blob"))),
      type,
      quality
    );
  });
}

function resizeCanvas(source: HTMLCanvasElement, maxDim: number): HTMLCanvasElement {
  const { width, height } = source;
  if (Math.max(width, height) <= maxDim) return source;

  const ratio = maxDim / Math.max(width, height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function convertHeic(file: File): Promise<Blob> {
  const heic2any = (await import("heic2any")).default;
  const result = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
  return Array.isArray(result) ? result[0] : result;
}

async function convertPdf(file: File): Promise<Blob> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  const page = await pdf.getPage(1);
  const viewport = page.getViewport({ scale: 2.0 });

  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext("2d")!;
  await page.render({ canvasContext: ctx, viewport }).promise;

  return canvasToBlob(canvas, "image/png");
}

async function convertSvg(file: File): Promise<Blob> {
  const text = await file.text();
  const blob = new Blob([text], { type: "image/svg+xml" });
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(bitmap.width || 1024, 1024);
  canvas.height = Math.min(bitmap.height || 1024, 1024);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvasToBlob(canvas, "image/png");
}

export async function processFile(file: File): Promise<{
  processedBlob: Blob;
  thumbnailUrl: string;
  originalFormat: string;
  outputFormat: string;
  extension: string;
}> {
  const ext = getExtension(file.name);
  let imageBlob: Blob;

  if (ext === "heic" || ext === "heif") {
    imageBlob = await convertHeic(file);
  } else if (ext === "pdf") {
    imageBlob = await convertPdf(file);
  } else if (ext === "svg") {
    imageBlob = await convertSvg(file);
  } else {
    imageBlob = file;
  }

  const bitmap = await blobToImageBitmap(imageBlob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  const resized = resizeCanvas(canvas, MAX_DIMENSION);
  const outputFormat = getOutputFormat(ext);
  const mimeType = outputFormat === "png" ? "image/png" : outputFormat === "webp" ? "image/webp" : "image/jpeg";
  const processedBlob = await canvasToBlob(resized, mimeType);

  const thumbCanvas = document.createElement("canvas");
  const thumbSize = 200;
  const ratio = thumbSize / Math.max(resized.width, resized.height);
  thumbCanvas.width = Math.round(resized.width * ratio);
  thumbCanvas.height = Math.round(resized.height * ratio);
  const thumbCtx = thumbCanvas.getContext("2d")!;
  thumbCtx.drawImage(resized, 0, 0, thumbCanvas.width, thumbCanvas.height);
  const thumbBlob = await canvasToBlob(thumbCanvas, "image/jpeg", 0.8);
  const thumbnailUrl = URL.createObjectURL(thumbBlob);

  const extension = `.${outputFormat === "jpeg" ? "jpg" : outputFormat}`;

  return { processedBlob, thumbnailUrl, originalFormat: ext, outputFormat, extension };
}

export async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}
