import "server-only";

import type { InviteRole } from "@/lib/validations/invite";

export async function sendPlatformInviteEmail(input: {
  to: string;
  fullName: string;
  role: InviteRole;
  inviteLink: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  const portal =
    input.role === "client" ? "client portal" : "contractor portal";
  const subject = `You're invited to Ngaris Construction (${portal})`;
  const text = [
    `Hi ${input.fullName},`,
    "",
    `You've been invited to the Ngaris Construction ${portal}.`,
    "",
    "Set your password and sign in using this link:",
    input.inviteLink,
    "",
    "If you did not expect this email, you can ignore it.",
    "",
    "— Ngaris Construction",
  ].join("\n");

  if (!apiKey || !from) {
    console.info("[invite-email] Invite ready (email not configured)", {
      to: input.to,
      role: input.role,
    });
    return { delivered: false as const, reason: "email_not_configured" as const };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject,
      text,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error("[invite-email] Resend delivery failed", detail);
    return { delivered: false as const, reason: "delivery_failed" as const };
  }

  return { delivered: true as const };
}
