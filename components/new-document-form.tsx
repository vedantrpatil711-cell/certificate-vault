"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  CATEGORY_DEFAULT_RARITY,
  DOC_TYPES,
  DOCUMENT_CATEGORIES,
  RARITIES,
  parseSkills,
  validateDocumentFile,
  type DocType,
  type DocumentCategory,
  type Rarity,
} from "@/lib/documents";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const selectClassName =
  "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

const textareaClassName =
  "flex min-h-[88px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function NewDocumentForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [docType, setDocType] = useState<DocType>("certificate");
  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("Course");
  const [rarity, setRarity] = useState<Rarity>(CATEGORY_DEFAULT_RARITY.Course);
  const [issuedOn, setIssuedOn] = useState("");
  const [expiresOn, setExpiresOn] = useState("");
  const [credentialId, setCredentialId] = useState("");
  const [credentialUrl, setCredentialUrl] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [notes, setNotes] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCategoryChange = (nextCategory: DocumentCategory) => {
    setCategory(nextCategory);
    setRarity(CATEGORY_DEFAULT_RARITY[nextCategory]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const selected = e.target.files?.[0] ?? null;

    if (!selected) {
      setFile(null);
      setFileError(null);
      return;
    }

    const validation = validateDocumentFile(selected);
    if (!validation.ok) {
      setFile(null);
      setFileError(validation.error);
      e.target.value = "";
      return;
    }

    setFile(selected);
    setFileError(null);
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!file) {
      setFileError("Please select a PDF, PNG, or JPG file.");
      return;
    }

    const fileCheck = validateDocumentFile(file);
    if (!fileCheck.ok) {
      setFileError(fileCheck.error);
      return;
    }

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Title is required.");
      return;
    }
    if (trimmedTitle.length > 120) {
      setError("Title must be 120 characters or fewer.");
      return;
    }

    const trimmedIssuer = issuer.trim();
    if (trimmedIssuer.length > 120) {
      setError("Issuer must be 120 characters or fewer.");
      return;
    }

    if (!issuedOn) {
      setError("Issued date is required.");
      return;
    }

    if (expiresOn && expiresOn < issuedOn) {
      setError("Expiry date cannot be before the issued date.");
      return;
    }

    const trimmedUrl = credentialUrl.trim();
    if (trimmedUrl) {
      try {
        const parsed = new URL(trimmedUrl);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          setError("Credential URL must start with https:// or http://.");
          return;
        }
      } catch {
        setError("Please enter a valid credential URL.");
        return;
      }
    }

    setIsSubmitting(true);
    const supabase = createClient();

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.push("/auth/login");
        return;
      }

      const filePath = `${user.id}/${crypto.randomUUID()}.${fileCheck.fileType}`;

      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, file, {
          contentType: fileCheck.mimeType,
          upsert: false,
        });

      if (uploadError) {
        setError(`Upload failed: ${uploadError.message}`);
        return;
      }

      const { error: insertError } = await supabase.from("documents").insert({
        user_id: user.id,
        type: docType,
        title: trimmedTitle,
        issuer: trimmedIssuer || null,
        category,
        rarity,
        issued_on: issuedOn,
        expires_on: expiresOn || null,
        credential_id: credentialId.trim() || null,
        credential_url: trimmedUrl || null,
        skills: parseSkills(skillsInput),
        notes: notes.trim() || null,
        file_path: filePath,
        file_type: fileCheck.fileType,
      });

      if (insertError) {
        const { error: removeError } = await supabase.storage
          .from("documents")
          .remove([filePath]);

        if (removeError) {
          setError(
            `Could not save document: ${insertError.message}. Uploaded file cleanup also failed: ${removeError.message}`,
          );
        } else {
          setError(`Could not save document: ${insertError.message}`);
        }
        return;
      }

      router.push("/library");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="text-2xl">Add a document</CardTitle>
        <CardDescription>
          Upload a certificate, marksheet, resume, card, or other credential to
          your private vault.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid gap-2">
            <p className="rounded-md border border-border bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
              Do not upload government ID scans such as Aadhaar, PAN or passport.
            </p>
            <Label htmlFor="file">File (PDF, PNG or JPG, max 10 MB) *</Label>
            <Input
              ref={fileInputRef}
              id="file"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
              onChange={handleFileChange}
              required
            />
            {file && !fileError && (
              <p className="text-xs text-muted-foreground">
                Selected: {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
              </p>
            )}
            {fileError && <p className="text-sm text-red-500">{fileError}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="doc-type">Document type *</Label>
              <select
                id="doc-type"
                value={docType}
                onChange={(e) => setDocType(e.target.value as DocType)}
                className={selectClassName}
                required
              >
                {DOC_TYPES.map((value) => (
                  <option key={value} value={value}>
                    {capitalize(value)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                value={category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as DocumentCategory)
                }
                className={selectClassName}
              >
                {DOCUMENT_CATEGORIES.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              type="text"
              placeholder="e.g. AWS Certified Cloud Practitioner"
              maxLength={120}
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="issuer">Issuer</Label>
              <Input
                id="issuer"
                type="text"
                placeholder="e.g. Amazon Web Services"
                maxLength={120}
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="rarity">Rarity</Label>
              <select
                id="rarity"
                value={rarity}
                onChange={(e) => setRarity(e.target.value as Rarity)}
                className={selectClassName}
              >
                {RARITIES.map((value) => (
                  <option key={value} value={value}>
                    {capitalize(value)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="issued-on">Issued date *</Label>
              <Input
                id="issued-on"
                type="date"
                required
                value={issuedOn}
                onChange={(e) => setIssuedOn(e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="expires-on">Expiry date (optional)</Label>
              <Input
                id="expires-on"
                type="date"
                value={expiresOn}
                onChange={(e) => setExpiresOn(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="credential-id">Credential ID</Label>
              <Input
                id="credential-id"
                type="text"
                placeholder="Optional ID"
                value={credentialId}
                onChange={(e) => setCredentialId(e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="credential-url">Credential URL</Label>
              <Input
                id="credential-url"
                type="url"
                placeholder="https://..."
                value={credentialUrl}
                onChange={(e) => setCredentialUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="skills">Skills (comma-separated)</Label>
            <Input
              id="skills"
              type="text"
              placeholder="e.g. TypeScript, Next.js, SQL"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Max 3 skills are shown on the card.
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">Notes (private)</Label>
            <textarea
              id="notes"
              placeholder="Optional personal notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={textareaClassName}
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button asChild type="button" variant="outline" disabled={isSubmitting}>
              <Link href="/library">Cancel</Link>
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Uploading..." : "Save document"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
