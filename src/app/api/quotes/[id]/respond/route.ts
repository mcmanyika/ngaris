import { NextResponse } from "next/server";

import { getQuoteById, respondToQuote } from "@/lib/firebase/quotes";
import { getSessionContext } from "@/lib/firebase/session-context";
import { quoteRespondSchema } from "@/lib/validations/quote";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSessionContext();
  if (!session?.isClient) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const quote = await getQuoteById(id);
  if (!quote || quote.clientUid !== session.user.uid) {
    return NextResponse.json({ error: "Quote not found." }, { status: 404 });
  }

  if (quote.status !== "sent") {
    return NextResponse.json(
      { error: "This quote can no longer be answered." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = quoteRespondSchema.safeParse(body);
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
    await respondToQuote({
      quoteId: id,
      decision: parsed.data.decision,
      note: parsed.data.note.trim() || null,
    });
    return NextResponse.json({ ok: true, status: parsed.data.decision });
  } catch (error) {
    console.error("[api/quotes/id/respond] failed", error);
    return NextResponse.json(
      { error: "Unable to save your response." },
      { status: 502 },
    );
  }
}
