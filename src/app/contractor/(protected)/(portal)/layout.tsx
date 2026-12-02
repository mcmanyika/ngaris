import { redirect } from "next/navigation";

import { getContractorDocumentGate } from "@/lib/documents/provider-requirements";
import { getSessionContext } from "@/lib/firebase/session-context";

export const instant = false;

export default async function ContractorPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionContext();
  if (!session?.isContractor) {
    redirect("/contractor/login");
  }

  const gate = await getContractorDocumentGate(session.user.uid);
  if (!gate.provider) {
    redirect("/contractor/apply");
  }

  if (!gate.complete) {
    redirect("/contractor/profile?docs=required");
  }

  return children;
}
