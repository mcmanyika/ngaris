import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminAuthShell } from "@/components/admin/auth-shell";
import { ClientLoginForm } from "@/components/client/login-form";
import { noIndexRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Client sign in",
  description: "Sign in to your Ngaris Construction client portal.",
  robots: noIndexRobots,
};

export default function ClientLoginPage() {
  return (
    <AdminAuthShell
      title="Client sign in"
      footer={
        <p>
          Access is invite-only. Contact Ngaris if you need an account.
        </p>
      }
    >
      <Suspense fallback={<p className="text-sm text-white/60">Loading…</p>}>
        <ClientLoginForm />
      </Suspense>
    </AdminAuthShell>
  );
}
