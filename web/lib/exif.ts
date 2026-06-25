import exifr from "exifr";

export async function extractExifDate(blob: Blob): Promise<string | null> {
  try {
    const data = await exifr.parse(blob, { pick: ["DateTimeOriginal", "DateTime", "DateTimeDigitized"] });
    if (!data) return null;

    const dateValue = data.DateTimeOriginal ?? data.DateTime ?? data.DateTimeDigitized;
    if (!dateValue) return null;

    const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
    if (isNaN(date.getTime())) return null;

    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}${m}${d}`;
  } catch {
    return null;
  }
}
