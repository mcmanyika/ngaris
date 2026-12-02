import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { listProjectsByClientUid } from "@/lib/firebase/projects";
import { listQuotesByClientUid } from "@/lib/firebase/quotes";
import { getSessionContext } from "@/lib/firebase/session-context";
import {
  projectStatusLabels,
  type ProjectStatus,
} from "@/lib/validations/project";
import { formatMoney } from "@/lib/validations/quote";

export const instant = false;

export const metadata = {
  title: "Client portal",
  description: "Oversee your Ngaris Construction projects.",
};

async function PortalContent() {
  const session = await getSessionContext();
  if (!session?.isClient) {
    redirect("/client/login");
  }

  const [projects, quotes] = await Promise.all([
    listProjectsByClientUid(session.user.uid, { limit: 50 }),
    listQuotesByClientUid(session.user.uid, { limit: 50 }),
  ]);
  const active = projects.filter((p) => p.status === "active");
  const primary = active[0] ?? projects[0] ?? null;
  const pendingQuotes = quotes.filter((quote) => quote.status === "sent");
  const displayName =
    session.profile?.fullName?.trim() ||
    session.user.email?.split("@")[0] ||
    "there";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        {displayName}
      </h1>

      {pendingQuotes.length > 0 ? (
        <section className="rounded-xl border border-[#EDB254]/40 bg-[#FFF8EC] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#032842]">
                Quotes to review
              </h2>
              <p className="mt-0.5 text-sm text-[#032842]/55">
                {pendingQuotes.length} quote
                {pendingQuotes.length === 1 ? "" : "s"} awaiting your response.
              </p>
            </div>
            <Link
              href="/client/quotes"
              className="inline-flex h-9 items-center rounded-lg bg-[#032842] px-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Open quotes
            </Link>
          </div>
          <ul className="mt-4 space-y-2">
            {pendingQuotes.slice(0, 3).map((quote) => (
              <li
                key={quote.id}
                className="flex items-center justify-between gap-3 rounded-lg bg-white/80 px-3 py-2 text-sm"
              >
                <span className="truncate font-medium text-[#032842]">
                  {quote.title}
                </span>
                <span className="shrink-0 text-[#032842]/65">
                  {formatMoney(quote.totalCents, quote.currency)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {primary ? (
        <section className="rounded-xl border border-[#032842]/8 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-[#032842]">
                {primary.title}
              </h2>
              <p className="mt-0.5 text-sm text-[#032842]/50">
                {primary.location}
                {primary.contractorName ? ` · ${primary.contractorName}` : ""}
              </p>
            </div>
            <span className="rounded-md bg-[#032842]/6 px-2.5 py-1 text-xs font-semibold tracking-wide text-[#032842] uppercase">
              {projectStatusLabels[primary.status as ProjectStatus] ??
                primary.status}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href={`/client/projects?id=${encodeURIComponent(primary.id)}`}
              className="inline-flex h-9 items-center rounded-lg bg-[#032842] px-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Open
            </Link>
            <Link
              href="/client/projects"
              className="inline-flex h-9 items-center rounded-lg border border-[#032842]/12 bg-white px-3.5 text-sm font-medium text-[#032842] transition-colors hover:bg-[#032842]/4"
            >
              All projects
            </Link>
          </div>
        </section>
      ) : (
        <div className="rounded-xl border border-dashed border-[#032842]/15 bg-white px-4 py-8 text-center text-sm text-[#032842]/45">
          No projects
        </div>
      )}

      {projects.length > 1 ? (
        <section className="space-y-3">
          <h2 className="text-base font-semibold">Projects</h2>
          <ul className="overflow-hidden divide-y divide-[#032842]/6 rounded-xl border border-[#032842]/8 bg-white">
            {projects.slice(0, 5).map((project) => (
              <li key={project.id}>
                <Link
                  href={`/client/projects?id=${encodeURIComponent(project.id)}`}
                  className="flex items-center justify-between gap-4 px-4 py-2.5 transition-colors hover:bg-[#F3F6F9]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#032842]">
                      {project.title}
                    </p>
                    <p className="truncate text-xs text-[#032842]/45">
                      {project.location}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-[#032842]/6 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#032842] uppercase">
                    {projectStatusLabels[project.status as ProjectStatus] ??
                      project.status}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

export default function ClientPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-[#032842]/8 bg-white px-6 py-10 text-sm text-[#032842]/45">
          Loading…
        </div>
      }
    >
      <PortalContent />
    </Suspense>
  );
}
