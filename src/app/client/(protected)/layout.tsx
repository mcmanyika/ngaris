import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ClientShell } from "@/components/client/sidebar";
import { getSessionContext } from "@/lib/firebase/session-context";
import { noIndexRobots } from "@/lib/seo";

export const instant = false;

export const metadata: Metadata = {
  robots: noIndexRobots,
};

export default async function ClientProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionContext();
  if (!session) {
    redirect("/api/auth/logout?next=/client/login");
  }

  if (session.isStaff && !session.isClient) {
    redirect("/admin");
  }

  if (session.isContractor && !session.isClient) {
    redirect("/contractor");
  }

  if (!session.isClient) {
    redirect("/client/login");
  }

  return <ClientShell email={session.user.email}>{children}</ClientShell>;
}
