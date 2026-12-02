"use client";

import { Download, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import {
  resourceCategories,
  resourceCategoryLabels,
  type ResourceCategory,
} from "@/lib/validations/resource";

export type ResourceListItem = {
  id: string;
  title: string;
  summary: string;
  category: ResourceCategory;
  fileName: string;
  sizeBytes: number;
  published: boolean;
  updatedLabel: string;
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ResourcesAdminPanel({ items }: { items: ResourceListItem[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [category, setCategory] = useState<ResourceCategory>("guide");
  const [published, setPublished] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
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

  async function onCreate(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      setError("Choose a file.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const body = new FormData();
      body.set("title", title);
      body.set("summary", summary);
      body.set("category", category);
      body.set("published", published ? "true" : "false");
      body.set("file", file);
      const response = await fetch("/api/resources", {
        method: "POST",
        body,
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? "Upload failed.");
      }
      setTitle("");
      setSummary("");
      setCategory("guide");
      setPublished(true);
      setFile(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setPending(false);
    }
  }

  async function onTogglePublished(item: ResourceListItem) {
    setActionId(item.id);
    setError(null);
    try {
      const response = await fetch(`/api/resources/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !item.published }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? "Update failed.");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setActionId(null);
    }
  }

  async function onDownload(item: ResourceListItem) {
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

  async function onDelete(item: ResourceListItem) {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    setActionId(item.id);
    setError(null);
    try {
      const response = await fetch(`/api/resources/${item.id}`, {
        method: "DELETE",
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? "Delete failed.");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={onCreate}
        className="space-y-3 rounded-2xl border border-[#032842]/8 bg-white p-5"
      >
        <h2 className="text-base font-semibold text-[#032842]">
          Add resource
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Title"
            className="h-10 rounded-lg border border-[#032842]/12 px-3 text-sm"
          />
          <select
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as ResourceCategory)
            }
            className="h-10 rounded-lg border border-[#032842]/12 px-2 text-sm"
          >
            {resourceCategories.map((value) => (
              <option key={value} value={value}>
                {resourceCategoryLabels[value]}
              </option>
            ))}
          </select>
        </div>
        <textarea
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          placeholder="Short summary"
          rows={2}
          className="w-full rounded-lg border border-[#032842]/12 px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#032842]/12 px-3 text-sm text-[#032842]/70">
            <Upload className="h-3.5 w-3.5" />
            <span className="max-w-[12rem] truncate">
              {file ? file.name : "Choose file"}
            </span>
            <input
              type="file"
              className="sr-only"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-[#032842]/70">
            <input
              type="checkbox"
              checked={published}
              onChange={(event) => setPublished(event.target.checked)}
            />
            Publish to portals
          </label>
          <button
            type="submit"
            disabled={pending || !file}
            className="ml-auto h-10 rounded-lg bg-[#032842] px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            {pending ? "Uploading…" : "Upload"}
          </button>
        </div>
      </form>

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      <div className="space-y-3">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search resources…"
          className="h-10 w-full rounded-lg border border-[#032842]/12 bg-white px-3 text-sm"
        />

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#032842]/15 bg-white px-4 py-8 text-center text-sm text-[#032842]/45">
            No resources
          </div>
        ) : (
          <ul className="divide-y divide-[#032842]/8 overflow-hidden rounded-2xl border border-[#032842]/8 bg-white">
            {filtered.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-[#032842]">{item.title}</p>
                    <span
                      className={
                        item.published
                          ? "rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 uppercase"
                          : "rounded-md bg-[#032842]/8 px-2 py-0.5 text-[10px] font-semibold text-[#032842]/60 uppercase"
                      }
                    >
                      {item.published ? "Published" : "Draft"}
                    </span>
                  </div>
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
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void onTogglePublished(item)}
                    disabled={actionId === item.id}
                    className="h-8 rounded-md border border-[#032842]/15 px-2.5 text-xs font-medium text-[#032842] disabled:opacity-50"
                  >
                    {item.published ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDownload(item)}
                    disabled={actionId === item.id}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-[#032842]/15 px-2.5 text-xs font-medium text-[#032842] disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDelete(item)}
                    disabled={actionId === item.id}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-red-200 px-2.5 text-xs font-medium text-red-700 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
