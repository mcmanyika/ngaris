import type { ProjectRecord } from "@/lib/firebase/projects";
import type { SessionContext } from "@/lib/firebase/session-context";

export type ProjectDocumentRole = "staff" | "client" | "contractor";

export function canAccessProjectDocuments(
  session: SessionContext,
  project: ProjectRecord,
): boolean {
  if (session.isStaff) return true;
  if (session.isClient && project.clientUid === session.user.uid) return true;
  if (
    session.isContractor &&
    project.contractorOwnerUid === session.user.uid
  ) {
    return true;
  }
  return false;
}

export function projectDocumentUploaderRole(
  session: SessionContext,
): ProjectDocumentRole {
  if (session.isStaff) return "staff";
  if (session.isClient) return "client";
  return "contractor";
}

export function canDeleteProjectDocument(input: {
  session: SessionContext;
  uploadedByUid: string;
}): boolean {
  if (input.session.isStaff) return true;
  return input.uploadedByUid === input.session.user.uid;
}
