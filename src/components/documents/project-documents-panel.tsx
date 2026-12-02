"use client";

import { Download, Trash2, Upload } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  documentCategories,
  documentCategoryLabels,
  type DocumentCategory,
} from "@/lib/validations/document";

type DocumentItem = {
  id: string;
  projectId: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  uploadedByUid: string;
  uploadedByRole: string;
  uploadedByName: string;
  createdAt: number | null;
  canDelete: boolean;
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(ms: number | null) {
  if (!ms) return "—";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(ms));
}

export function ProjectDocumentsPanel({
  projectId,
  compact = false,
}: {
  projectId: string;
  compact?: boolean;
}) {
  const [items, setItems] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("other");
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/documents`);
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        documents?: DocumentItem[];
      } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to load documents.");
      }
      setItems(payload?.documents ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load documents.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    if (categoryFilter === "all") return items;
    return items.filter((item) => item.category === categoryFilter);
  }, [items, categoryFilter]);

  async function onUpload(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      setError("Choose a file.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const body = new FormData();
      body.set("title", title.trim() || file.name);
      body.set("category", category);
      body.set("file", file);
      const response = await fetch(`/api/projects/${projectId}/documents`, {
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
      setCategory("other");
      setFile(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setPending(false);
    }
  }

  async function onDownload(doc: DocumentItem) {
    setActionId(doc.id);
    setError(null);
    try {
      const response = await fetch(
        `/api/projects/${projectId}/documents/${doc.id}`,
      );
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

  async function onDelete(doc: DocumentItem) {
    if (!window.confirm(`Delete “${doc.title}”?`)) return;
    setActionId(doc.id);
    setError(null);
    try {
      const response = await fetch(
        `/api/projects/${projectId}/documents/${doc.id}`,
        { method: "DELETE" },
      );
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? "Delete failed.");
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setActionId(null);
    }
  }

  return (
    <div
      className={
        compact
          ? "space-y-4"
          : "space-y-4 rounded-2xl border border-[#032842]/8 bg-white p-5"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[#032842]">Documents</h2>
        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          className="h-9 rounded-lg border border-[#032842]/15 bg-white px-2 text-xs text-[#032842]"
        >
          <option value="all">All types</option>
          {documentCategories.map((value) => (
            <option key={value} value={value}>
              {documentCategoryLabels[value]}
            </option>
          ))}
        </select>
      </div>

      <form
        onSubmit={onUpload}
        className="grid gap-3 rounded-xl border border-dashed border-[#032842]/20 bg-[#F4F7FA] p-3 sm:grid-cols-[1fr_auto_auto_auto]"
      >
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Title (optional)"
          className="h-10 rounded-lg border border-[#032842]/12 bg-white px-3 text-sm"
        />
        <select
          value={category}
          onChange={(event) =>
            setCategory(event.target.value as DocumentCategory)
          }
          className="h-10 rounded-lg border border-[#032842]/12 bg-white px-2 text-sm"
        >
          {documentCategories.map((value) => (
            <option key={value} value={value}>
              {documentCategoryLabels[value]}
            </option>
          ))}
        </select>
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#032842]/12 bg-white px-3 text-sm text-[#032842]/70">
          <Upload className="h-3.5 w-3.5" />
          <span className="max-w-[9rem] truncate">
            {file ? file.name : "Choose file"}
          </span>
          <input
            type="file"
            className="sr-only"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </label>
        <button
          type="submit"
          disabled={pending || !file}
          className="h-10 rounded-lg bg-[#032842] px-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Uploading…" : "Upload"}
        </button>
      </form>

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="text-sm text-[#032842]/55">Loading documents…</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-[#032842]/55">No documents yet.</p>
      ) : (
        <ul className="divide-y divide-[#032842]/8 overflow-hidden rounded-xl border border-[#032842]/8">
          {filtered.map((doc) => (
            <li
              key={doc.id}
              className="flex flex-wrap items-center justify-between gap-3 px-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#032842]">
                  {doc.title}
                </p>
                <p className="mt-0.5 text-xs text-[#032842]/55">
                  {documentCategoryLabels[doc.category]} · {doc.fileName} ·{" "}
                  {formatBytes(doc.sizeBytes)} · {doc.uploadedByName} ·{" "}
                  {formatDate(doc.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void onDownload(doc)}
                  disabled={actionId === doc.id}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[#032842]/15 px-2.5 text-xs font-medium text-[#032842] hover:bg-[#032842]/4 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                {doc.canDelete ? (
                  <button
                    type="button"
                    onClick={() => void onDelete(doc)}
                    disabled={actionId === doc.id}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-red-200 px-2.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
