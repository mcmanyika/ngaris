"use client";

import {
  QuoteCreateForm,
  type QuoteClientOption,
  type QuoteProjectOption,
} from "@/components/admin/quote-create-form";
import {
  formatMoney,
  quoteStatusLabels,
  type QuoteCurrency,
  type QuoteStatus,
} from "@/lib/validations/quote";

export type ProjectQuoteItem = {
  id: string;
  title: string;
  status: QuoteStatus;
  currency: QuoteCurrency;
  totalCents: number;
  createdLabel: string;
};

export function ProjectQuotesPanel({
  projectId,
  projectTitle,
  clientUid,
  client,
  quotes,
}: {
  projectId: string;
  projectTitle: string;
  clientUid: string | null;
  client: QuoteClientOption | null;
  quotes: ProjectQuoteItem[];
}) {
  if (!clientUid || !client) {
    return (
      <div className="rounded-2xl border border-[#032842]/8 bg-white p-5">
        <h2 className="text-base font-semibold text-[#032842]">Quotes</h2>
        <p className="mt-2 text-sm text-[#032842]/55">
          Link a client account first to send quotes to their dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#032842]/8 bg-white p-5">
      <h2 className="text-base font-semibold text-[#032842]">Quotes</h2>

      {quotes.length > 0 ? (
        <ul className="divide-y divide-[#032842]/8 overflow-hidden rounded-xl border border-[#032842]/8">
          {quotes.map((quote) => (
            <li
              key={quote.id}
              className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
            >
              <div>
                <p className="font-medium text-[#032842]">{quote.title}</p>
                <p className="text-xs text-[#032842]/45">
                  {formatMoney(quote.totalCents, quote.currency)} ·{" "}
                  {quote.createdLabel}
                </p>
              </div>
              <span className="rounded-md bg-[#032842]/6 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#032842] uppercase">
                {quoteStatusLabels[quote.status]}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[#032842]/55">No quotes for this project yet.</p>
      )}

      <QuoteCreateForm
        compact
        clients={[client]}
        projects={
          [
            {
              id: projectId,
              title: projectTitle,
              clientUid,
            },
          ] satisfies QuoteProjectOption[]
        }
        defaultClientUid={clientUid}
        defaultProjectId={projectId}
      />
    </div>
  );
}
