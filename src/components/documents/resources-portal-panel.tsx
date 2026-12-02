"use client";

import { Download } from "lucide-react";
import { useMemo, useState } from "react";

import {
  resourceCategoryLabels,
  type ResourceCategory,
} from "@/lib/validations/resource";

export type PortalResourceItem = {
  id: string;
  title: string;
  summary: string;
  category: ResourceCategory;
  fileName: string;
  sizeBytes: number;
  updatedLabel: string;
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ResourcesPortalPanel({
  items,
}: {
  items: PortalResourceItem[];
}) {
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [item.title, item.summary, item.fileName, resourceCategoryLabels[item.category]]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [items, query]);

  async function onDownload(item: PortalResourceItem) {
    setActionId(item.id);
    setError(null);
    try {
      const response = await fetch(`/api/resources/${item.id}/download`);
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        url?: string;
      } | null;
      if (!response.ok || !payload?.url) {
        throw new Error(payload?.error ?? "Download failed.");
      }
      window.open(payload.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search resources…"
        className="h-10 w-full rounded-lg border border-[#032842]/12 bg-white px-3 text-sm"
      />

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#032842]/15 bg-white px-4 py-8 text-center text-sm text-[#032842]/45">
          No resources yet
        </div>
      ) : (
        <ul className="divide-y divide-[#032842]/8 overflow-hidden rounded-2xl border border-[#032842]/8 bg-white">
          {filtered.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-start justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="font-medium text-[#032842]">{item.title}</p>
                {item.summary ? (
                  <p className="mt-1 text-sm text-[#032842]/60">
                    {item.summary}
                  </p>
                ) : null}
                <p className="mt-1 text-xs text-[#032842]/45">
                  {resourceCategoryLabels[item.category]} · {item.fileName} ·{" "}
                  {formatBytes(item.sizeBytes)} · {item.updatedLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onDownload(item)}
                disabled={actionId === item.id}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-[#032842]/15 px-2.5 text-xs font-medium text-[#032842] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
