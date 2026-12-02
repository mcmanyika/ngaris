import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ContractorShell } from "@/components/contractor/sidebar";
import { getContractorDocumentGate } from "@/lib/documents/provider-requirements";
import { getSessionContext } from "@/lib/firebase/session-context";
import { noIndexRobots } from "@/lib/seo";

export const instant = false;

export const metadata: Metadata = {
  robots: noIndexRobots,
};

export default async function ContractorProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionContext();
  if (!session) {
    redirect("/api/auth/logout?next=/contractor/login");
  }

  if (session.isStaff && !session.isContractor) {
    redirect("/admin");
  }

  if (!session.isContractor) {
    redirect("/contractor/apply");
  }

  const gate = await getContractorDocumentGate(session.user.uid);

  return (
    <ContractorShell
      email={session.user.email}
      documentsComplete={gate.complete}
    >
      {children}
    </ContractorShell>
  );
}
