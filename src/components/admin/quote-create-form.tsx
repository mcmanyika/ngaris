"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  quoteCurrencies,
  type QuoteCurrency,
} from "@/lib/validations/quote";

export type QuoteClientOption = {
  uid: string;
  fullName: string;
  email: string | null;
};

export type QuoteProjectOption = {
  id: string;
  title: string;
  clientUid: string | null;
};

type LineDraft = {
  description: string;
  quantity: string;
  unitAmount: string;
};

export function QuoteCreateForm({
  clients,
  projects,
  defaultClientUid = "",
  defaultProjectId = "",
  compact = false,
}: {
  clients: QuoteClientOption[];
  projects: QuoteProjectOption[];
  defaultClientUid?: string;
  defaultProjectId?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [clientUid, setClientUid] = useState(defaultClientUid);
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [currency, setCurrency] = useState<QuoteCurrency>("USD");
  const [validUntil, setValidUntil] = useState("");
  const [notes, setNotes] = useState("");
  const [sendNow, setSendNow] = useState(true);
  const [lines, setLines] = useState<LineDraft[]>([
    { description: "", quantity: "1", unitAmount: "" },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const projectOptions = useMemo(() => {
    if (!clientUid) return projects;
    return projects.filter(
      (project) => !project.clientUid || project.clientUid === clientUid,
    );
  }, [clientUid, projects]);

  function updateLine(index: number, patch: Partial<LineDraft>) {
    setLines((prev) =>
      prev.map((line, i) => (i === index ? { ...line, ...patch } : line)),
    );
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          summary,
          clientUid,
          projectId,
          currency,
          validUntil,
          notes,
          sendNow,
          lineItems: lines.map((line) => ({
            description: line.description,
            quantity: Number(line.quantity),
            unitAmount: Number(line.unitAmount),
          })),
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to create quote.");
      }
      setTitle("");
      setSummary("");
      setNotes("");
      setValidUntil("");
      setLines([{ description: "", quantity: "1", unitAmount: "" }]);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create quote.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className={
        compact
          ? "space-y-3"
          : "space-y-4 rounded-2xl border border-[#032842]/8 bg-white p-5"
      }
    >
      {!compact ? (
        <h2 className="text-base font-semibold text-[#032842]">
          Send a quote
        </h2>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Quote title"
          className="h-10 rounded-lg border border-[#032842]/12 px-3 text-sm"
        />
        <select
          required
          value={clientUid}
          onChange={(event) => {
            setClientUid(event.target.value);
            setProjectId("");
          }}
          className="h-10 rounded-lg border border-[#032842]/12 px-2 text-sm"
        >
          <option value="">Select client</option>
          {clients.map((client) => (
            <option key={client.uid} value={client.uid}>
              {client.fullName || client.email || client.uid}
              {client.email ? ` · ${client.email}` : ""}
            </option>
          ))}
        </select>
        <select
          value={projectId}
          onChange={(event) => setProjectId(event.target.value)}
          className="h-10 rounded-lg border border-[#032842]/12 px-2 text-sm"
        >
          <option value="">No project (optional)</option>
          {projectOptions.map((project) => (
            <option key={project.id} value={project.id}>
              {project.title}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-3">
          <select
            value={currency}
            onChange={(event) =>
              setCurrency(event.target.value as QuoteCurrency)
            }
            className="h-10 rounded-lg border border-[#032842]/12 px-2 text-sm"
          >
            {quoteCurrencies.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={validUntil}
            onChange={(event) => setValidUntil(event.target.value)}
            className="h-10 rounded-lg border border-[#032842]/12 px-3 text-sm"
          />
        </div>
      </div>

      <textarea
        value={summary}
        onChange={(event) => setSummary(event.target.value)}
        placeholder="Summary for the client"
        rows={2}
        className="w-full rounded-lg border border-[#032842]/12 px-3 py-2 text-sm"
      />

      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wide text-[#032842]/45 uppercase">
          Line items
        </p>
        {lines.map((line, index) => (
          <div
            key={index}
            className="grid gap-2 sm:grid-cols-[1fr_5rem_7rem_auto]"
          >
            <input
              required
              value={line.description}
              onChange={(event) =>
                updateLine(index, { description: event.target.value })
              }
              placeholder="Description"
              className="h-10 rounded-lg border border-[#032842]/12 px-3 text-sm"
            />
            <input
              required
              inputMode="decimal"
              value={line.quantity}
              onChange={(event) =>
                updateLine(index, { quantity: event.target.value })
              }
              placeholder="Qty"
              className="h-10 rounded-lg border border-[#032842]/12 px-3 text-sm"
            />
            <input
              required
              inputMode="decimal"
              value={line.unitAmount}
              onChange={(event) =>
                updateLine(index, { unitAmount: event.target.value })
              }
              placeholder="Unit amount"
              className="h-10 rounded-lg border border-[#032842]/12 px-3 text-sm"
            />
            <button
              type="button"
              onClick={() =>
                setLines((prev) =>
                  prev.length === 1 ? prev : prev.filter((_, i) => i !== index),
                )
              }
              className="h-10 rounded-lg border border-[#032842]/12 px-3 text-xs font-medium text-[#032842]/60"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            setLines((prev) => [
              ...prev,
              { description: "", quantity: "1", unitAmount: "" },
            ])
          }
          className="text-xs font-semibold text-[#032842] underline-offset-2 hover:underline"
        >
          Add line
        </button>
      </div>

      <textarea
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        placeholder="Internal notes (optional)"
        rows={2}
        className="w-full rounded-lg border border-[#032842]/12 px-3 py-2 text-sm"
      />

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 text-sm text-[#032842]/70">
          <input
            type="checkbox"
            checked={sendNow}
            onChange={(event) => setSendNow(event.target.checked)}
          />
          Send to client dashboard now
        </label>
        <button
          type="submit"
          disabled={pending || !clientUid}
          className="ml-auto h-10 rounded-lg bg-[#032842] px-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Saving…" : sendNow ? "Send quote" : "Save draft"}
        </button>
      </div>

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
