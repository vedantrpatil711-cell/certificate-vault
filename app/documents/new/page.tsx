import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VaultNav } from "@/components/vault-nav";
import { NewDocumentForm } from "@/components/new-document-form";

async function ProtectedNewDocumentContent() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/auth/login");
  }

  return <NewDocumentForm />;
}

export default function NewDocumentPage() {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <VaultNav />
      <div className="w-full max-w-5xl flex-1 p-5 py-10 flex justify-center">
        <Suspense
          fallback={
            <p className="text-sm text-muted-foreground">Loading form...</p>
          }
        >
          <ProtectedNewDocumentContent />
        </Suspense>
      </div>
    </main>
  );
}
