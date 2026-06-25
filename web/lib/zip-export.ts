import JSZip from "jszip";
import type { FileItem } from "./types";

export async function createZip(files: FileItem[]): Promise<Blob> {
  const zip = new JSZip();
  const included = files.filter((f) => f.include);

  for (const file of included) {
    zip.file(file.newName, file.originalBlob);
  }

  return zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } });
}

export function validateForExport(files: FileItem[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const included = files.filter((f) => f.include);

  if (!included.length) {
    errors.push("No files selected for export");
    return { valid: false, errors };
  }

  const names = included.map((f) => f.newName.toLowerCase());
  const seen = new Set<string>();
  for (const name of names) {
    if (seen.has(name)) errors.push(`Duplicate filename: ${name}`);
    seen.add(name);
  }

  const empty = included.filter((f) => !f.newName.trim());
  if (empty.length) errors.push(`Empty filenames for: ${empty.map((f) => f.originalName).join(", ")}`);

  return { valid: errors.length === 0, errors };
}

export function createCsvMapping(files: FileItem[]): string {
  const rows = files
    .filter((f) => f.include)
    .map((f) => ({
      "Original Filename": f.originalName,
      "New Filename": f.newName,
      Confidence: f.confidence.toFixed(2),
      Tags: f.tags.join(", "),
      Reasons: f.reasons,
    }));

  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => `"${String(row[h as keyof typeof row]).replace(/"/g, '""')}"`).join(","));
  }
  return lines.join("\n");
}
