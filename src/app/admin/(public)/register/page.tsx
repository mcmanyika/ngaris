import type { Metadata } from "next";
import Link from "next/link";

import { AdminAuthShell } from "@/components/admin/auth-shell";
import { AdminRegisterForm } from "@/components/admin/register-form";
import { noIndexRobots } from "@/lib/seo";

export const instant = false;

export const metadata: Metadata = {
  title: "Create account",
  description: "Register a Ngaris Construction staff account.",
  robots: noIndexRobots,
};

export default function AdminRegisterPage() {
  return (
    <AdminAuthShell
      title="Create account"
      footer={
        <p>
          Already registered?{" "}
          <Link
            href="/admin/login"
            className="font-medium text-[#EDB254] underline-offset-2 hover:underline"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <AdminRegisterForm />
    </AdminAuthShell>
  );
}
