"use client";

import { useMemo, useState } from "react";

import { ProjectDocumentsPanel } from "@/components/documents/project-documents-panel";
import {
  documentCategoryLabels,
  type DocumentCategory,
} from "@/lib/validations/document";

export type DocumentsHubItem = {
  id: string;
  projectId: string;
  projectTitle: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  uploadedByName: string;
  createdLabel: string;
};

export function DocumentsHub({
  items,
  projects,
}: {
  items: DocumentsHubItem[];
  projects: { id: string; title: string }[];
}) {
  const [query, setQuery] = useState("");
  const [projectId, setProjectId] = useState<string>("all");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null,
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (projectId !== "all" && item.projectId !== projectId) return false;
      if (!q) return true;
      return [
        item.title,
        item.projectTitle,
        item.fileName,
        item.uploadedByName,
        documentCategoryLabels[item.category],
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [items, projectId, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search documents…"
          className="h-10 min-w-[12rem] flex-1 rounded-lg border border-[#032842]/12 bg-white px-3 text-sm"
        />
        <select
          value={projectId}
          onChange={(event) => setProjectId(event.target.value)}
          className="h-10 rounded-lg border border-[#032842]/12 bg-white px-2 text-sm"
        >
          <option value="all">All projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.title}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#032842]/15 bg-white px-4 py-8 text-center text-sm text-[#032842]/45">
          No documents
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#032842]/8 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#032842]/8 bg-[#F4F7FA] text-[11px] font-semibold tracking-wide text-[#032842]/45 uppercase">
              <tr>
                <th className="px-4 py-3">Document</th>
                <th className="hidden px-4 py-3 sm:table-cell">Project</th>
                <th className="hidden px-4 py-3 md:table-cell">Type</th>
                <th className="hidden px-4 py-3 lg:table-cell">Uploaded</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-[#032842]/6 last:border-0"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#032842]">{item.title}</p>
                    <p className="text-xs text-[#032842]/50">{item.fileName}</p>
                  </td>
                  <td className="hidden px-4 py-3 text-[#032842]/65 sm:table-cell">
                    {item.projectTitle}
                  </td>
                  <td className="hidden px-4 py-3 text-[#032842]/65 md:table-cell">
                    {documentCategoryLabels[item.category]}
                  </td>
                  <td className="hidden px-4 py-3 text-[#032842]/65 lg:table-cell">
                    {item.uploadedByName} · {item.createdLabel}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(item.projectId)}
                      className="text-xs font-semibold text-[#032842] underline-offset-2 hover:underline"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedProjectId ? (
        <div className="rounded-2xl border border-[#032842]/8 bg-white p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#032842]">
              {projects.find((p) => p.id === selectedProjectId)?.title ??
                "Project documents"}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedProjectId(null)}
              className="text-xs font-medium text-[#032842]/55 hover:text-[#032842]"
            >
              Close
            </button>
          </div>
          <ProjectDocumentsPanel
            projectId={selectedProjectId}
            compact
          />
        </div>
      ) : null}
    </div>
  );
}
