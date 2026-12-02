import { NextResponse } from "next/server";

import { createPlatformInvite } from "@/lib/firebase/invites";
import { getSessionContext } from "@/lib/firebase/session-context";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { platformInviteSchema } from "@/lib/validations/invite";

export async function POST(request: Request) {
  const session = await getSessionContext();
  if (!session?.isStaff) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const ip = getClientIp(request);
  const limited = rateLimit(`platform-invite:${ip}`, 20, 15 * 60 * 1000);
  if (!limited.success) {
    return NextResponse.json(
      { error: "Too many invites. Try again shortly." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = platformInviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const result = await createPlatformInvite({
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      role: parsed.data.role,
      invitedByUid: session.user.uid,
    });

    return NextResponse.json({
      ok: true,
      ...result,
      // Only return the link when email was not delivered, so staff can copy it.
      inviteLink: result.emailDelivered ? undefined : result.inviteLink,
    });
  } catch (error) {
    console.error("[api/invites] failed", error);
    return NextResponse.json(
      { error: "Unable to send invite." },
      { status: 502 },
    );
  }
}
