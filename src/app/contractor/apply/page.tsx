import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AdminAuthShell } from "@/components/admin/auth-shell";
import { ContractorApplyForm } from "@/components/contractor/apply-form";
import { siteConfig } from "@/lib/seo";

const applyDescription =
  "Apply to join the Ngaris Construction verified contractor network in Zimbabwe.";

export const metadata: Metadata = {
  title: "Apply as a contractor",
  description: applyDescription,
  alternates: {
    canonical: "/contractor/apply",
  },
  openGraph: {
    title: `Apply as a contractor · ${siteConfig.name}`,
    description: applyDescription,
    url: "/contractor/apply",
  },
  twitter: {
    title: `Apply as a contractor · ${siteConfig.name}`,
    description: applyDescription,
  },
};

export default function ContractorApplyPage() {
  return (
    <AdminAuthShell
      wide
      title="Apply"
      footer={
        <p>
          Already applied?{" "}
          <Link
            href="/contractor/login"
            className="text-[#EDB254] underline-offset-2 hover:underline"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <Suspense fallback={<p className="text-sm text-white/60">Loading…</p>}>
        <ContractorApplyForm />
      </Suspense>
    </AdminAuthShell>
  );
}
