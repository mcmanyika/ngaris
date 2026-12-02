import { NextResponse } from "next/server";

import { getUserProfile, isClientProfile } from "@/lib/firebase/profiles";
import { getProjectById } from "@/lib/firebase/projects";
import {
  createQuote,
  listQuotes,
  listQuotesByClientUid,
  type QuoteLineItem,
} from "@/lib/firebase/quotes";
import { getSessionContext } from "@/lib/firebase/session-context";
import { sendQuoteReadyEmail } from "@/lib/notifications/quote-email";
import {
  formatMoney,
  quoteCreateSchema,
  toCents,
} from "@/lib/validations/quote";

export async function GET() {
  const session = await getSessionContext();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.isStaff) {
    const quotes = await listQuotes({ limit: 100 });
    return NextResponse.json({ quotes });
  }

  if (session.isClient) {
    const quotes = await listQuotesByClientUid(session.user.uid, {
      limit: 100,
    });
    return NextResponse.json({ quotes });
  }

  return NextResponse.json({ error: "Forbidden." }, { status: 403 });
}

export async function POST(request: Request) {
  const session = await getSessionContext();
  if (!session?.isStaff) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = quoteCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const client = await getUserProfile(parsed.data.clientUid);
  if (!client || !isClientProfile(client) || client.status !== "active") {
    return NextResponse.json(
      { error: "Select an active client account." },
      { status: 400 },
    );
  }

  let projectId: string | null = null;
  let projectTitle: string | null = null;
  if (parsed.data.projectId) {
    const project = await getProjectById(parsed.data.projectId);
    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    if (project.clientUid && project.clientUid !== client.uid) {
      return NextResponse.json(
        { error: "That project is linked to a different client." },
        { status: 400 },
      );
    }
    projectId = project.id;
    projectTitle = project.title;
  }

  const lineItems: QuoteLineItem[] = parsed.data.lineItems.map((item) => {
    const unitAmountCents = toCents(item.unitAmount);
    return {
      description: item.description,
      quantity: item.quantity,
      unitAmountCents,
      lineTotalCents: Math.round(item.quantity * unitAmountCents),
    };
  });
  const totalCents = lineItems.reduce(
    (sum, item) => sum + item.lineTotalCents,
    0,
  );

  const status = parsed.data.sendNow ? "sent" : "draft";

  try {
    const created = await createQuote({
      title: parsed.data.title,
      summary: parsed.data.summary.trim() || null,
      projectId,
      projectTitle,
      clientUid: client.uid,
      clientName: client.fullName || client.email || "Client",
      clientEmail: client.email,
      currency: parsed.data.currency,
      lineItems,
      totalCents,
      validUntil: parsed.data.validUntil.trim() || null,
      notes: parsed.data.notes.trim() || null,
      status,
      createdByUid: session.user.uid,
    });

    let emailDelivered = false;
    if (status === "sent" && client.email) {
      const email = await sendQuoteReadyEmail({
        to: client.email,
        clientName: client.fullName || "there",
        quoteTitle: parsed.data.title,
        totalLabel: formatMoney(totalCents, parsed.data.currency),
        projectTitle,
      });
      emailDelivered = email.delivered;
    }

    return NextResponse.json({
      ok: true,
      id: created.id,
      status,
      emailDelivered,
    });
  } catch (error) {
    console.error("[api/quotes] create failed", error);
    return NextResponse.json(
      { error: "Unable to create quote." },
      { status: 502 },
    );
  }
}
