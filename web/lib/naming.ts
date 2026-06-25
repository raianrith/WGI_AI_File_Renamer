import type { CasingStyle } from "./types";

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function sanitizeFilename(name: string, maxLength = 60): string {
  const base = name.includes(".") ? name.split(".").slice(0, -1).join(".") : name;
  let sanitized = slugify(base);
  if (!sanitized) sanitized = "unnamed";
  if (sanitized.length > maxLength) sanitized = sanitized.slice(0, maxLength);
  return sanitized.replace(/[-_]+$/, "");
}

export function applyCasing(name: string, casing: CasingStyle): string {
  switch (casing) {
    case "kebab":
      return name
        .replace(/_/g, "-")
        .replace(/\s+/g, "-")
        .replace(/([A-Z])/g, "-$1")
        .toLowerCase()
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
    case "snake":
      return name
        .replace(/-/g, "_")
        .replace(/\s+/g, "_")
        .replace(/([A-Z])/g, "_$1")
        .toLowerCase()
        .replace(/_+/g, "_")
        .replace(/^_|_$/g, "");
    case "camel": {
      const parts = name.split(/[-_\s]+/).filter(Boolean);
      if (!parts.length) return name;
      return parts[0].toLowerCase() + parts.slice(1).map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()).join("");
    }
    case "title":
      return name
        .replace(/[-_]/g, " ")
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(" ");
    default:
      return name;
  }
}

export function ensureUniqueness(names: string[], extensions: string[]): string[] {
  const seen = new Map<string, number>();
  const result: string[] = [];

  for (let i = 0; i < names.length; i++) {
    let name = names[i] || "unnamed";
    const ext = extensions[i];
    let fullName = `${name}${ext}`;
    const key = fullName.toLowerCase();

    if (!seen.has(key)) {
      seen.set(key, 1);
      result.push(fullName);
    } else {
      let counter = seen.get(key) ?? 1;
      while (true) {
        const candidate = `${name}-${counter}${ext}`;
        if (!seen.has(candidate.toLowerCase())) {
          seen.set(candidate.toLowerCase(), 1);
          result.push(candidate);
          break;
        }
        counter++;
      }
      seen.set(key, counter + 1);
    }
  }

  return result;
}

export function validateFilename(name: string, maxLength = 60): { valid: boolean; error: string } {
  if (!name.trim()) return { valid: false, error: "Filename cannot be empty" };
  if (name.length > maxLength) return { valid: false, error: `Exceeds max length of ${maxLength}` };
  if (/[<>:"/\\|?*\x00-\x1f]/.test(name)) return { valid: false, error: "Contains illegal characters" };
  if (name.startsWith(".") || name.endsWith(".")) return { valid: false, error: "Cannot start or end with a dot" };
  return { valid: true, error: "" };
}

export function addExifPrefix(name: string, exifDate: string | null): string {
  if (exifDate && exifDate.length === 8 && /^\d+$/.test(exifDate)) {
    return `${exifDate}_${name}`;
  }
  return name;
}

export function findAndReplace(
  filenames: string[],
  find: string,
  replace: string,
  useRegex = false
): string[] {
  return filenames.map((name) => {
    if (useRegex) {
      try {
        return name.replace(new RegExp(find, "g"), replace);
      } catch {
        return name;
      }
    }
    return name.replaceAll(find, replace);
  });
}
