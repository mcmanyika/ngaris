"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { FullscreenDetailDialog } from "@/components/dashboard/fullscreen-detail-dialog";
import {
  formatMoney,
  quoteStatusLabels,
  type QuoteCurrency,
  type QuoteStatus,
} from "@/lib/validations/quote";

export type ClientQuoteListItem = {
  id: string;
  title: string;
  summary: string | null;
  projectTitle: string | null;
  status: QuoteStatus;
  currency: QuoteCurrency;
  totalCents: number;
  validUntil: string | null;
  createdLabel: string;
  lineItems: {
    description: string;
    quantity: number;
    unitAmountCents: number;
    lineTotalCents: number;
  }[];
  responseNote: string | null;
};

export function ClientQuotesPanel({ items }: { items: ClientQuoteListItem[] }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = useMemo(
    () => items.find((item) => item.id === selectedId) ?? null,
    [items, selectedId],
  );

  async function onRespond(decision: "accepted" | "declined") {
    if (!selected) return;
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/quotes/${selected.id}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, note }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to save response.");
      }
      setNote("");
      setSelectedId(null);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save response.",
      );
    } finally {
      setPending(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#032842]/15 bg-white px-4 py-8 text-center text-sm text-[#032842]/45">
        No quotes yet
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ul className="overflow-hidden divide-y divide-[#032842]/6 rounded-xl border border-[#032842]/8 bg-white">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                setError(null);
                setNote("");
              }}
              className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-[#F3F6F9]"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#032842]">
                  {item.title}
                </p>
                <p className="truncate text-xs text-[#032842]/45">
                  {item.projectTitle ?? "General quote"} ·{" "}
                  {formatMoney(item.totalCents, item.currency)} ·{" "}
                  {item.createdLabel}
                </p>
              </div>
              <span className="shrink-0 rounded-md bg-[#032842]/6 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#032842] uppercase">
                {quoteStatusLabels[item.status]}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <FullscreenDetailDialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
        title={selected?.title ?? ""}
        badge={
          selected ? (
            <span className="rounded-md bg-[#032842]/6 px-2.5 py-1 text-xs font-semibold tracking-wide text-[#032842] uppercase">
              {quoteStatusLabels[selected.status]}
            </span>
          ) : null
        }
        meta={
          selected
            ? `${selected.projectTitle ?? "General quote"} · ${formatMoney(selected.totalCents, selected.currency)}`
            : null
        }
      >
        {selected ? (
          <div className="space-y-5">
            {selected.summary ? (
              <p className="text-sm leading-relaxed text-[#032842]/70">
                {selected.summary}
              </p>
            ) : null}

            <ul className="divide-y divide-[#032842]/8 overflow-hidden rounded-xl border border-[#032842]/8">
              {selected.lineItems.map((line, index) => (
                <li
                  key={`${line.description}-${index}`}
                  className="flex items-start justify-between gap-3 px-3 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#032842]">
                      {line.description}
                    </p>
                    <p className="text-xs text-[#032842]/45">
                      {line.quantity} ×{" "}
                      {formatMoney(line.unitAmountCents, selected.currency)}
                    </p>
                  </div>
                  <p className="font-medium text-[#032842]">
                    {formatMoney(line.lineTotalCents, selected.currency)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="flex justify-between text-sm font-semibold text-[#032842]">
              <span>Total</span>
              <span>{formatMoney(selected.totalCents, selected.currency)}</span>
            </div>

            {selected.validUntil ? (
              <p className="text-sm text-[#032842]/55">
                Valid until {selected.validUntil}
              </p>
            ) : null}

            {selected.status === "sent" ? (
              <div className="space-y-3 rounded-xl border border-[#032842]/8 bg-[#F4F7FA] p-4">
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Optional note to Ngaris"
                  rows={2}
                  className="w-full rounded-lg border border-[#032842]/12 bg-white px-3 py-2 text-sm"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => void onRespond("accepted")}
                    className="h-9 rounded-lg bg-[#032842] px-3.5 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    Accept quote
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => void onRespond("declined")}
                    className="h-9 rounded-lg border border-[#032842]/15 bg-white px-3.5 text-sm font-medium text-[#032842] disabled:opacity-50"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ) : null}

            {selected.responseNote ? (
              <p className="text-sm text-[#032842]/60">
                Your note: {selected.responseNote}
              </p>
            ) : null}

            {error ? (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        ) : null}
      </FullscreenDetailDialog>
    </div>
  );
}
