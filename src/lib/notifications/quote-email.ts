import "server-only";

import { absoluteUrl } from "@/lib/seo";

export async function sendQuoteReadyEmail(input: {
  to: string;
  clientName: string;
  quoteTitle: string;
  totalLabel: string;
  projectTitle?: string | null;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const portalUrl = absoluteUrl("/client/quotes");

  const subject = `New quote from Ngaris Construction: ${input.quoteTitle}`;
  const text = [
    `Hi ${input.clientName},`,
    "",
    "Ngaris Construction has sent you a quote in your client portal.",
    "",
    `Quote: ${input.quoteTitle}`,
    input.projectTitle ? `Project: ${input.projectTitle}` : null,
    `Total: ${input.totalLabel}`,
    "",
    "Review and respond here:",
    portalUrl,
    "",
    "— Ngaris Construction",
  ]
    .filter(Boolean)
    .join("\n");

  if (!apiKey || !from) {
    console.info("[quote-email] Quote ready (email not configured)", {
      to: input.to,
      quoteTitle: input.quoteTitle,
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
    console.error("[quote-email] Resend delivery failed", detail);
    return { delivered: false as const, reason: "delivery_failed" as const };
  }

  return { delivered: true as const };
}
