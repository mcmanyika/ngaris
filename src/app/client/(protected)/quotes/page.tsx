import { redirect } from "next/navigation";

import {
  ClientQuotesPanel,
  type ClientQuoteListItem,
} from "@/components/client/quotes-panel";
import { listQuotesByClientUid } from "@/lib/firebase/quotes";
import { getSessionContext } from "@/lib/firebase/session-context";

export const instant = false;

export const metadata = {
  title: "Quotes",
  description: "Review quotes from Ngaris Construction.",
};

function formatDate(millis: number | undefined) {
  if (!millis) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(millis));
}

export default async function ClientQuotesPage() {
  const session = await getSessionContext();
  if (!session?.isClient) {
    redirect("/client/login");
  }

  const quotes = await listQuotesByClientUid(session.user.uid, { limit: 100 });
  const items: ClientQuoteListItem[] = quotes.map((quote) => ({
    id: quote.id,
    title: quote.title,
    summary: quote.summary,
    projectTitle: quote.projectTitle,
    status: quote.status,
    currency: quote.currency,
    totalCents: quote.totalCents,
    validUntil: quote.validUntil,
    createdLabel: formatDate(
      quote.sentAt?.toMillis?.() ?? quote.createdAt?.toMillis?.(),
    ),
    lineItems: quote.lineItems,
    responseNote: quote.responseNote,
  }));

  const awaiting = items.filter((item) => item.status === "sent").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Quotes</h1>
        <p className="mt-1 text-sm text-[#032842]/55">
          {awaiting > 0
            ? `${awaiting} quote${awaiting === 1 ? "" : "s"} awaiting your response.`
            : "Quotes sent to you by Ngaris."}
        </p>
      </div>

      <ClientQuotesPanel items={items} />
    </div>
  );
}
