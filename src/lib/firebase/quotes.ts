import "server-only";

import { FieldValue, type Timestamp } from "firebase-admin/firestore";

import { getAdminFirestore } from "@/lib/firebase/admin";
import { awaitRequestIo } from "@/lib/firebase/request-io";
import type { QuoteCurrency, QuoteStatus } from "@/lib/validations/quote";

export type QuoteLineItem = {
  description: string;
  quantity: number;
  unitAmountCents: number;
  lineTotalCents: number;
};

export type QuoteRecord = {
  id: string;
  title: string;
  summary: string | null;
  projectId: string | null;
  projectTitle: string | null;
  clientUid: string;
  clientName: string;
  clientEmail: string | null;
  currency: QuoteCurrency;
  lineItems: QuoteLineItem[];
  totalCents: number;
  validUntil: string | null;
  notes: string | null;
  status: QuoteStatus;
  responseNote: string | null;
  createdByUid: string;
  sentAt: Timestamp | null;
  respondedAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

function mapLineItems(raw: unknown): QuoteLineItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    const row = (item ?? {}) as Record<string, unknown>;
    const quantity = Number(row.quantity ?? 0);
    const unitAmountCents = Number(row.unitAmountCents ?? 0);
    return {
      description: String(row.description ?? ""),
      quantity,
      unitAmountCents,
      lineTotalCents: Number(
        row.lineTotalCents ?? Math.round(quantity * unitAmountCents),
      ),
    };
  });
}

function mapQuote(
  id: string,
  data: FirebaseFirestore.DocumentData,
): QuoteRecord {
  return {
    id,
    title: String(data.title ?? ""),
    summary: typeof data.summary === "string" ? data.summary : null,
    projectId: typeof data.projectId === "string" ? data.projectId : null,
    projectTitle:
      typeof data.projectTitle === "string" ? data.projectTitle : null,
    clientUid: String(data.clientUid ?? ""),
    clientName: String(data.clientName ?? ""),
    clientEmail: typeof data.clientEmail === "string" ? data.clientEmail : null,
    currency: (data.currency ?? "USD") as QuoteCurrency,
    lineItems: mapLineItems(data.lineItems),
    totalCents: Number(data.totalCents ?? 0),
    validUntil: typeof data.validUntil === "string" ? data.validUntil : null,
    notes: typeof data.notes === "string" ? data.notes : null,
    status: (data.status ?? "draft") as QuoteStatus,
    responseNote:
      typeof data.responseNote === "string" ? data.responseNote : null,
    createdByUid: String(data.createdByUid ?? ""),
    sentAt: (data.sentAt as Timestamp | null | undefined) ?? null,
    respondedAt: (data.respondedAt as Timestamp | null | undefined) ?? null,
    createdAt: (data.createdAt as Timestamp | null | undefined) ?? null,
    updatedAt: (data.updatedAt as Timestamp | null | undefined) ?? null,
  };
}

export async function createQuote(input: {
  title: string;
  summary: string | null;
  projectId: string | null;
  projectTitle: string | null;
  clientUid: string;
  clientName: string;
  clientEmail: string | null;
  currency: QuoteCurrency;
  lineItems: QuoteLineItem[];
  totalCents: number;
  validUntil: string | null;
  notes: string | null;
  status: Extract<QuoteStatus, "draft" | "sent">;
  createdByUid: string;
}) {
  const db = getAdminFirestore();
  const payload: Record<string, unknown> = {
    title: input.title,
    summary: input.summary,
    projectId: input.projectId,
    projectTitle: input.projectTitle,
    clientUid: input.clientUid,
    clientName: input.clientName,
    clientEmail: input.clientEmail,
    currency: input.currency,
    lineItems: input.lineItems,
    totalCents: input.totalCents,
    validUntil: input.validUntil,
    notes: input.notes,
    status: input.status,
    responseNote: null,
    createdByUid: input.createdByUid,
    respondedAt: null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  if (input.status === "sent") {
    payload.sentAt = FieldValue.serverTimestamp();
  } else {
    payload.sentAt = null;
  }

  const ref = await db.collection("quotes").add(payload);
  return { id: ref.id };
}

export async function getQuoteById(id: string) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const doc = await db.collection("quotes").doc(id).get();
  if (!doc.exists) return null;
  return mapQuote(doc.id, doc.data()!);
}

export async function listQuotes(options?: { limit?: number }) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const snap = await db
    .collection("quotes")
    .orderBy("createdAt", "desc")
    .limit(options?.limit ?? 100)
    .get();
  return snap.docs.map((doc) => mapQuote(doc.id, doc.data()));
}

export async function listQuotesByClientUid(
  clientUid: string,
  options?: { limit?: number; includeDrafts?: boolean },
) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const snap = await db
    .collection("quotes")
    .where("clientUid", "==", clientUid)
    .limit(options?.limit ?? 100)
    .get();

  return snap.docs
    .map((doc) => mapQuote(doc.id, doc.data()))
    .filter((quote) => options?.includeDrafts || quote.status !== "draft")
    .sort((a, b) => {
      const aMs = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
      const bMs = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
      return bMs - aMs;
    });
}

export async function listQuotesByProjectId(
  projectId: string,
  options?: { limit?: number },
) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const snap = await db
    .collection("quotes")
    .where("projectId", "==", projectId)
    .limit(options?.limit ?? 50)
    .get();

  return snap.docs
    .map((doc) => mapQuote(doc.id, doc.data()))
    .sort((a, b) => {
      const aMs = a.createdAt?.toMillis?.() ?? 0;
      const bMs = b.createdAt?.toMillis?.() ?? 0;
      return bMs - aMs;
    });
}

export async function sendQuote(quoteId: string) {
  const db = getAdminFirestore();
  await db.collection("quotes").doc(quoteId).set(
    {
      status: "sent",
      sentAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
}

export async function withdrawQuote(quoteId: string) {
  const db = getAdminFirestore();
  await db.collection("quotes").doc(quoteId).set(
    {
      status: "withdrawn",
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
}

export async function respondToQuote(input: {
  quoteId: string;
  decision: Extract<QuoteStatus, "accepted" | "declined">;
  note: string | null;
}) {
  const db = getAdminFirestore();
  await db.collection("quotes").doc(input.quoteId).set(
    {
      status: input.decision,
      responseNote: input.note,
      respondedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
}
