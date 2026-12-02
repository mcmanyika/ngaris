import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { getAdminAuth, getAdminFirestore } from "@/lib/firebase/admin";
import { ensureUserProfile, getUserProfile } from "@/lib/firebase/profiles";
import { sendPlatformInviteEmail } from "@/lib/notifications/invite-email";
import type { InviteRole } from "@/lib/validations/invite";
import type { ProfileRole } from "@/lib/validations/user-access";

function appUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

function randomPassword() {
  const alphabet =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$";
  let out = "";
  for (let i = 0; i < 14; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

function isUserNotFound(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "auth/user-not-found"
  );
}

async function ensureContractorProviderStub(input: {
  ownerUid: string;
  email: string;
  fullName: string;
}) {
  const db = getAdminFirestore();
  const existing = await db
    .collection("providers")
    .where("ownerUid", "==", input.ownerUid)
    .limit(1)
    .get();

  if (!existing.empty) {
    return existing.docs[0].id;
  }

  const ref = await db.collection("providers").add({
    ownerUid: input.ownerUid,
    companyName: input.fullName,
    contactName: input.fullName,
    email: input.email,
    phone: "",
    city: "",
    trade: "other",
    yearsExperience: null,
    about: "Invited by Ngaris — complete your company profile.",
    verificationStatus: "submitted",
    reviewNote: "Invited by staff. Awaiting profile completion.",
    reviewedAt: null,
    reviewedByUid: null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  await ensureUserProfile({
    uid: input.ownerUid,
    email: input.email,
    fullName: input.fullName,
    roles: ["contractor"],
    status: "active",
    providerId: ref.id,
  });

  return ref.id;
}

export async function createPlatformInvite(input: {
  email: string;
  fullName: string;
  role: InviteRole;
  invitedByUid: string;
}) {
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();
  const auth = getAdminAuth();
  const db = getAdminFirestore();

  let uid: string;
  let created = false;

  try {
    const existing = await auth.getUserByEmail(email);
    uid = existing.uid;
    const profile = await getUserProfile(uid);
    const roles = new Set<ProfileRole>(profile?.roles ?? []);
    roles.add(input.role);
    await ensureUserProfile({
      uid,
      email,
      fullName: fullName || profile?.fullName || email,
      roles: [...roles],
      status:
        profile?.status === "disabled"
          ? "active"
          : (profile?.status ?? "active"),
    });
  } catch (error) {
    if (!isUserNotFound(error)) throw error;

    const user = await auth.createUser({
      email,
      password: randomPassword(),
      displayName: fullName,
      emailVerified: true,
    });
    uid = user.uid;
    created = true;
    await ensureUserProfile({
      uid,
      email,
      fullName,
      roles: [input.role],
      status: "active",
    });
  }

  if (input.role === "contractor") {
    await ensureContractorProviderStub({
      ownerUid: uid,
      email,
      fullName,
    });
  }

  const continuePath =
    input.role === "client" ? "/client/login" : "/contractor/login";
  const inviteLink = await auth.generatePasswordResetLink(email, {
    url: `${appUrl()}${continuePath}`,
    handleCodeInApp: false,
  });

  const emailResult = await sendPlatformInviteEmail({
    to: email,
    fullName,
    role: input.role,
    inviteLink,
  });

  await db.collection("invites").add({
    email,
    fullName,
    role: input.role,
    uid,
    invitedByUid: input.invitedByUid,
    created,
    emailDelivered: emailResult.delivered,
    emailReason:
      "reason" in emailResult ? emailResult.reason : null,
    createdAt: FieldValue.serverTimestamp(),
  });

  return {
    uid,
    email,
    role: input.role,
    created,
    inviteLink,
    emailDelivered: emailResult.delivered,
    emailReason:
      "reason" in emailResult ? emailResult.reason : null,
    loginPath: continuePath,
  };
}
