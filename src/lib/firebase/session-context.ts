import "server-only";

import {
  getUserProfile,
  isAdminProfile,
  isClientProfile,
  isContractorProfile,
  isPendingAccess,
  isStaffProfile,
  type UserProfile,
} from "@/lib/firebase/profiles";
import { getVerifiedSession, type SessionUser } from "@/lib/firebase/session";

export type SessionContext = {
  user: SessionUser;
  profile: UserProfile | null;
  isStaff: boolean;
  isAdmin: boolean;
  isContractor: boolean;
  isClient: boolean;
  isPending: boolean;
};

export async function getSessionContext(): Promise<SessionContext | null> {
  const user = await getVerifiedSession();
  if (!user) return null;

  const profile = await getUserProfile(user.uid);
  return {
    user,
    profile,
    isStaff: isStaffProfile(profile),
    isAdmin: isAdminProfile(profile),
    isContractor: isContractorProfile(profile),
    isClient: isClientProfile(profile),
    isPending: isPendingAccess(profile),
  };
}

export function destinationForSession(ctx: SessionContext) {
  if (ctx.isStaff) return "/admin";
  // Contractor docs gate is enforced in login + portal layout.
  if (ctx.isContractor) return "/contractor";
  if (ctx.isClient) return "/client";
  if (ctx.isPending) return "/admin/pending";
  return "/";
}
