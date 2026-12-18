import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { type DocumentRow } from "@/lib/documents";
import { VaultNav } from "@/components/vault-nav";
import { Button } from "@/components/ui/button";

async function LibraryContent() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/auth/login");
  }

  const { data, error } = await supabase
    .from("documents")
    .select("id, type, title, issuer, category, rarity, issued_on, file_type, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <p className="text-sm text-red-500">
        Failed to load documents: {error.message}
      </p>
    );
  }

  const documents = (data ?? []) as Pick<
    DocumentRow,
    | "id"
    | "type"
    | "title"
    | "issuer"
    | "category"
    | "rarity"
    | "issued_on"
    | "file_type"
    | "created_at"
  >[];

  if (documents.length === 0) {
    return (
      <div className="rounded-md border border-border p-8 text-center">
        <p className="text-sm text-muted-foreground mb-4">
          No documents in your vault yet.
        </p>
        <Button asChild size="sm">
          <Link href="/documents/new">Upload your first document</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full text-sm text-left">
        <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Title</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 font-medium">Category</th>
            <th className="px-4 py-3 font-medium">Issuer</th>
            <th className="px-4 py-3 font-medium">Rarity</th>
            <th className="px-4 py-3 font-medium">Issued</th>
            <th className="px-4 py-3 font-medium">File</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {documents.map((doc) => (
            <tr key={doc.id}>
              <td className="px-4 py-3 font-medium">{doc.title}</td>
              <td className="px-4 py-3 capitalize">{doc.type}</td>
              <td className="px-4 py-3">{doc.category ?? "—"}</td>
              <td className="px-4 py-3">{doc.issuer ?? "—"}</td>
              <td className="px-4 py-3 capitalize">{doc.rarity}</td>
              <td className="px-4 py-3">{doc.issued_on ?? "—"}</td>
              <td className="px-4 py-3 uppercase">{doc.file_type}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function LibraryPage() {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <VaultNav />
      <div className="w-full max-w-5xl flex-1 p-5 py-10 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Library</h1>
            <p className="text-sm text-muted-foreground">
              Your uploaded documents and credentials.
            </p>
          </div>
          <Button asChild size="sm">
            <Link href="/documents/new">Add document</Link>
          </Button>
        </div>

        <Suspense
          fallback={
            <p className="text-sm text-muted-foreground">Loading documents...</p>
          }
        >
          <LibraryContent />
        </Suspense>
      </div>
    </main>
  );
}
