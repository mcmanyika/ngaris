import { NextResponse } from "next/server";

import { getQuoteById, sendQuote } from "@/lib/firebase/quotes";
import { getSessionContext } from "@/lib/firebase/session-context";
import { sendQuoteReadyEmail } from "@/lib/notifications/quote-email";
import { formatMoney } from "@/lib/validations/quote";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSessionContext();
  if (!session?.isStaff) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const quote = await getQuoteById(id);
  if (!quote) {
    return NextResponse.json({ error: "Quote not found." }, { status: 404 });
  }

  if (quote.status !== "draft" && quote.status !== "withdrawn") {
    return NextResponse.json(
      { error: "Only draft or withdrawn quotes can be sent." },
      { status: 400 },
    );
  }

  try {
    await sendQuote(id);

    let emailDelivered = false;
    if (quote.clientEmail) {
      const email = await sendQuoteReadyEmail({
        to: quote.clientEmail,
        clientName: quote.clientName || "there",
        quoteTitle: quote.title,
        totalLabel: formatMoney(quote.totalCents, quote.currency),
        projectTitle: quote.projectTitle,
      });
      emailDelivered = email.delivered;
    }

    return NextResponse.json({ ok: true, emailDelivered });
  } catch (error) {
    console.error("[api/quotes/id/send] failed", error);
    return NextResponse.json(
      { error: "Unable to send quote." },
      { status: 502 },
    );
  }
}
