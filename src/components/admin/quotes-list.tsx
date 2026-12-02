"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { FullscreenDetailDialog } from "@/components/admin/fullscreen-detail-dialog";
import {
  formatMoney,
  quoteStatusLabels,
  type QuoteCurrency,
  type QuoteStatus,
} from "@/lib/validations/quote";

export type AdminQuoteListItem = {
  id: string;
  title: string;
  clientName: string;
  clientEmail: string | null;
  projectTitle: string | null;
  status: QuoteStatus;
  currency: QuoteCurrency;
  totalCents: number;
  createdLabel: string;
  lineItems: {
    description: string;
    quantity: number;
    unitAmountCents: number;
    lineTotalCents: number;
  }[];
  summary: string | null;
  validUntil: string | null;
  responseNote: string | null;
};

export function QuotesList({ items }: { items: AdminQuoteListItem[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [
        item.title,
        item.clientName,
        item.clientEmail ?? "",
        item.projectTitle ?? "",
        item.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [items, query]);

  const selected = filtered.find((item) => item.id === selectedId) ?? null;

  async function onSend(id: string) {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/quotes/${id}/send`, { method: "POST" });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to send quote.");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send quote.");
    } finally {
      setPending(false);
    }
  }

  async function onWithdraw(id: string) {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/quotes/${id}/withdraw`, {
        method: "POST",
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to withdraw quote.");
      }
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to withdraw quote.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search quotes…"
        className="h-10 w-full rounded-lg border border-[#032842]/12 bg-white px-3 text-sm"
      />

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#032842]/15 bg-white px-4 py-8 text-center text-sm text-[#032842]/45">
          No quotes
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#032842]/8 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#032842]/8 bg-[#F4F7FA] text-[11px] font-semibold tracking-wide text-[#032842]/45 uppercase">
              <tr>
                <th className="px-4 py-3">Quote</th>
                <th className="hidden px-4 py-3 sm:table-cell">Client</th>
                <th className="hidden px-4 py-3 md:table-cell">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="cursor-pointer border-b border-[#032842]/6 last:border-0 hover:bg-[#F3F6F9]"
                  onClick={() => setSelectedId(item.id)}
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#032842]">{item.title}</p>
                    <p className="text-xs text-[#032842]/45">
                      {item.projectTitle ?? "No project"} · {item.createdLabel}
                    </p>
                  </td>
                  <td className="hidden px-4 py-3 text-[#032842]/65 sm:table-cell">
                    {item.clientName}
                  </td>
                  <td className="hidden px-4 py-3 text-[#032842]/65 md:table-cell">
                    {formatMoney(item.totalCents, item.currency)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-[#032842]/6 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#032842] uppercase">
                      {quoteStatusLabels[item.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
            ? `${selected.clientName} · ${formatMoney(selected.totalCents, selected.currency)}`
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

            {selected.validUntil ? (
              <p className="text-sm text-[#032842]/55">
                Valid until {selected.validUntil}
              </p>
            ) : null}

            {selected.responseNote ? (
              <p className="rounded-xl border border-[#032842]/8 bg-[#F4F7FA] px-3 py-2 text-sm text-[#032842]/70">
                Client note: {selected.responseNote}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-2">
              {(selected.status === "draft" ||
                selected.status === "withdrawn") && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => void onSend(selected.id)}
                  className="h-9 rounded-lg bg-[#032842] px-3.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  Send to client
                </button>
              )}
              {selected.status === "sent" ? (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => void onWithdraw(selected.id)}
                  className="h-9 rounded-lg border border-[#032842]/15 px-3.5 text-sm font-medium text-[#032842] disabled:opacity-50"
                >
                  Withdraw
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </FullscreenDetailDialog>
    </div>
  );
}
