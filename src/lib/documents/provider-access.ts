import type { ProviderRecord } from "@/lib/firebase/providers";
import type { SessionContext } from "@/lib/firebase/session-context";

export function canAccessProviderDocuments(
  session: SessionContext,
  provider: ProviderRecord,
): boolean {
  if (session.isStaff) return true;
  if (session.isContractor && provider.ownerUid === session.user.uid) {
    return true;
  }
  return false;
}

export function canUploadProviderDocuments(
  session: SessionContext,
  provider: ProviderRecord,
): boolean {
  if (session.isStaff) return true;
  if (!session.isContractor || provider.ownerUid !== session.user.uid) {
    return false;
  }
  return (
    provider.verificationStatus !== "rejected" &&
    provider.verificationStatus !== "suspended"
  );
}

export function canDeleteProviderDocument(input: {
  session: SessionContext;
  uploadedByUid: string;
}): boolean {
  if (input.session.isStaff) return true;
  return input.uploadedByUid === input.session.user.uid;
}
