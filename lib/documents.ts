export const DOC_TYPES = [
  "certificate",
  "marksheet",
  "resume",
  "card",
  "other",
] as const;

export type DocType = (typeof DOC_TYPES)[number];

export const DOCUMENT_CATEGORIES = [
  "Course",
  "Internship",
  "Hackathon",
  "Competition",
  "Certification",
  "Award",
  "Other",
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const RARITIES = [
  "common",
  "uncommon",
  "rare",
  "epic",
  "legendary",
] as const;

export type Rarity = (typeof RARITIES)[number];

export type DocumentFileType = "pdf" | "png" | "jpg";

export const CATEGORY_DEFAULT_RARITY: Record<DocumentCategory, Rarity> = {
  Course: "common",
  Certification: "uncommon",
  Internship: "uncommon",
  Hackathon: "rare",
  Competition: "epic",
  Award: "epic",
  Other: "common",
};

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const MIME_TO_FILE_TYPE: Record<string, { fileType: DocumentFileType; mimeType: string }> = {
  "application/pdf": { fileType: "pdf", mimeType: "application/pdf" },
  "image/png": { fileType: "png", mimeType: "image/png" },
  "image/jpeg": { fileType: "jpg", mimeType: "image/jpeg" },
};

const EXT_TO_FILE_TYPE: Record<string, { fileType: DocumentFileType; mimeType: string }> = {
  pdf: { fileType: "pdf", mimeType: "application/pdf" },
  png: { fileType: "png", mimeType: "image/png" },
  jpg: { fileType: "jpg", mimeType: "image/jpeg" },
  jpeg: { fileType: "jpg", mimeType: "image/jpeg" },
};

export function validateDocumentFile(
  file: File,
):
  | { ok: true; fileType: DocumentFileType; mimeType: string }
  | { ok: false; error: string } {
  if (file.size === 0) {
    return { ok: false, error: "Selected file is empty." };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { ok: false, error: "File must be 10 MB or smaller." };
  }

  const normalizedMime = file.type.toLowerCase();
  const fromMime = MIME_TO_FILE_TYPE[normalizedMime];
  if (fromMime) {
    return { ok: true, ...fromMime };
  }

  // Fallback to extension only if the browser did not provide a MIME type.
  if (!normalizedMime) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const fromExt = EXT_TO_FILE_TYPE[ext];
    if (fromExt) {
      return { ok: true, ...fromExt };
    }
  }

  return {
    ok: false,
    error: "Only PDF, PNG, or JPG files are allowed.",
  };
}

export function parseSkills(raw: string): string[] {
  return raw
    .split(",")
    .map((skill) => skill.trim())
    .filter((skill) => skill.length > 0);
}

export interface DocumentRow {
  id: string;
  user_id: string;
  type: DocType;
  title: string;
  issuer: string | null;
  category: string | null;
  rarity: Rarity;
  issued_on: string | null;
  expires_on: string | null;
  credential_id: string | null;
  credential_url: string | null;
  skills: string[];
  notes: string | null;
  file_path: string;
  file_type: DocumentFileType;
  created_at: string;
}
