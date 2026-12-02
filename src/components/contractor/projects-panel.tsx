"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { DetailField } from "@/components/admin/detail-field";
import {
  ListPagination,
  paginateItems,
} from "@/components/admin/list-pagination";
import { ListToolbar } from "@/components/admin/list-toolbar";
import { FullscreenDetailDialog } from "@/components/dashboard/fullscreen-detail-dialog";
import { ProjectDocumentsPanel } from "@/components/documents/project-documents-panel";
import {
  projectStatusLabels,
  type ProjectStatus,
} from "@/lib/validations/project";

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "title-asc", label: "Name A–Z" },
  { value: "status", label: "Status" },
];

export type ContractorProjectListItem = {
  id: string;
  title: string;
  location: string;
  clientName: string;
  status: ProjectStatus;
  notes: string | null;
  updatedLabel: string;
};

export function ContractorProjectsPanel({
  items,
  basePath = "/contractor/projects",
}: {
  items: ContractorProjectListItem[];
  basePath?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const selectedId = searchParams.get("id");
  const [localId, setLocalId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let next = items;
    if (q) {
      next = items.filter((item) =>
        [item.title, item.location, item.clientName, item.status]
          .join(" ")
          .toLowerCase()
          .includes(q),
      );
    }
    const sorted = [...next];
    sorted.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.updatedLabel.localeCompare(b.updatedLabel);
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "status":
          return (
            a.status.localeCompare(b.status) || a.title.localeCompare(b.title)
          );
        case "newest":
        default:
          return b.updatedLabel.localeCompare(a.updatedLabel);
      }
    });
    return sorted;
  }, [items, query, sort]);

  const { pageItems, currentPage, totalPages, total, start, end } =
    paginateItems(filtered, page);

  const activeId = localId ?? selectedId;
  const selected = useMemo(
    () => items.find((item) => item.id === activeId) ?? null,
    [items, activeId],
  );

  function openItem(id: string) {
    setLocalId(id);
    const params = new URLSearchParams(searchParams.toString());
    params.set("id", id);
    startTransition(() => {
      router.replace(`${basePath}?${params.toString()}`, { scroll: false });
    });
  }

  function close() {
    setLocalId(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("id");
    const queryString = params.toString();
    startTransition(() => {
      router.replace(queryString ? `${basePath}?${queryString}` : basePath, {
        scroll: false,
      });
    });
  }

  return (
    <div className="space-y-4">
      <ListToolbar
        query={query}
        onQueryChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
        sort={sort}
        onSortChange={(value) => {
          setSort(value);
          setPage(1);
        }}
        sortOptions={sortOptions}
        placeholder="Search projects…"
        resultCount={filtered.length}
      />

      <div className="overflow-hidden rounded-2xl border border-[#032842]/8 bg-white">
        {pageItems.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-[#032842]/45">
            No matches
          </p>
        ) : (
          <ul className="divide-y divide-[#032842]/6">
            {pageItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => openItem(item.id)}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-[#F3F6F9]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#032842]">
                      {item.title}
                    </p>
                    <p className="truncate text-xs text-[#032842]/45">
                      {item.clientName} · {item.location} · {item.updatedLabel}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-[#032842]/6 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#032842] uppercase">
                    {projectStatusLabels[item.status]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ListPagination
        page={currentPage}
        totalPages={totalPages}
        total={total}
        start={start}
        end={end}
        onPageChange={setPage}
      />

      <FullscreenDetailDialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) close();
        }}
        title={selected?.title ?? ""}
        badge={
          selected ? (
            <span className="rounded-md bg-[#032842]/6 px-2.5 py-1 text-xs font-semibold tracking-wide text-[#032842] uppercase">
              {projectStatusLabels[selected.status]}
            </span>
          ) : null
        }
        meta={
          selected
            ? `${selected.clientName} · ${selected.location} · Updated ${selected.updatedLabel}`
            : null
        }
      >
        {selected ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <DetailField label="Client" value={selected.clientName} />
              <DetailField label="Location" value={selected.location} />
              <DetailField label="Updated" value={selected.updatedLabel} />
            </div>

            {selected.notes ? (
              <div className="rounded-xl border border-[#032842]/8 bg-white p-4">
                <p className="text-[11px] font-semibold tracking-wide text-[#032842]/40 uppercase">
                  Notes
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#032842]/75">
                  {selected.notes}
                </p>
              </div>
            ) : null}

            <ProjectDocumentsPanel projectId={selected.id} />
          </div>
        ) : null}
      </FullscreenDetailDialog>
    </div>
  );
}
