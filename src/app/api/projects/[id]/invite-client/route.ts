import { NextResponse } from "next/server";

import { getAdminAuth } from "@/lib/firebase/admin";
import {
  ensureUserProfile,
  getUserProfile,
} from "@/lib/firebase/profiles";
import {
  getProjectById,
  linkProjectClient,
} from "@/lib/firebase/projects";
import { getSessionContext } from "@/lib/firebase/session-context";
import { projectInviteClientSchema } from "@/lib/validations/project";
import type { ProfileRole } from "@/lib/validations/user-access";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function randomPassword() {
  const alphabet =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$";
  let out = "";
  for (let i = 0; i < 12; i += 1) {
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

export async function POST(request: Request, context: RouteContext) {
  const session = await getSessionContext();
  if (!session?.isStaff) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id: projectId } = await context.params;
  const project = await getProjectById(projectId);
  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = projectInviteClientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const fullName = parsed.data.fullName.trim();
  const phone = parsed.data.phone?.trim() || project.clientPhone;
  const auth = getAdminAuth();

  try {
    let uid: string;
    let temporaryPassword: string | null = null;
    let created = false;

    try {
      const existing = await auth.getUserByEmail(email);
      uid = existing.uid;
      const profile = await getUserProfile(uid);
      const roles = new Set<ProfileRole>(profile?.roles ?? []);
      roles.add("client");
      await ensureUserProfile({
        uid,
        email,
        fullName: fullName || profile?.fullName || project.clientName,
        roles: [...roles],
        status:
          profile?.status === "disabled"
            ? "active"
            : (profile?.status ?? "active"),
      });
    } catch (error) {
      if (!isUserNotFound(error)) throw error;

      temporaryPassword = parsed.data.password?.trim() || randomPassword();
      const user = await auth.createUser({
        email,
        password: temporaryPassword,
        displayName: fullName,
        emailVerified: true,
      });
      uid = user.uid;
      created = true;
      await ensureUserProfile({
        uid,
        email,
        fullName,
        roles: ["client"],
        status: "active",
      });
    }

    await linkProjectClient({
      projectId,
      clientUid: uid,
      clientName: fullName,
      clientEmail: email,
      clientPhone: phone ?? null,
    });

    return NextResponse.json({
      ok: true,
      clientUid: uid,
      email,
      created,
      temporaryPassword,
      loginPath: "/client/login",
    });
  } catch (error) {
    console.error("[api/projects/invite-client] failed", error);
    return NextResponse.json(
      { error: "Unable to invite client." },
      { status: 502 },
    );
  }
}
