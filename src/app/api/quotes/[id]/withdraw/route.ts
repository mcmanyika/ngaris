import { NextResponse } from "next/server";

import { getQuoteById, withdrawQuote } from "@/lib/firebase/quotes";
import { getSessionContext } from "@/lib/firebase/session-context";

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

  if (quote.status !== "sent") {
    return NextResponse.json(
      { error: "Only sent quotes can be withdrawn." },
      { status: 400 },
    );
  }

  try {
    await withdrawQuote(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/quotes/id/withdraw] failed", error);
    return NextResponse.json(
      { error: "Unable to withdraw quote." },
      { status: 502 },
    );
  }
}
