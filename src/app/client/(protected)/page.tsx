import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { listProjectsByClientUid } from "@/lib/firebase/projects";
import { getSessionContext } from "@/lib/firebase/session-context";
import {
  projectStatusLabels,
  type ProjectStatus,
} from "@/lib/validations/project";

export const instant = false;

export const metadata = {
  title: "Client portal",
  description: "Oversee your Ngaris Construction projects.",
};

function formatDate(millis: number | undefined) {
  if (!millis) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(millis));
}

async function PortalContent() {
  const session = await getSessionContext();
  if (!session?.isClient) {
    redirect("/client/login");
  }

  const projects = await listProjectsByClientUid(session.user.uid, {
    limit: 50,
  });
  const active = projects.filter((p) => p.status === "active");
  const primary = active[0] ?? projects[0] ?? null;
  const displayName =
    session.profile?.fullName?.trim() ||
    session.user.email?.split("@")[0] ||
    "there";

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.18em] text-[#032842]/40 uppercase">
          Client portal
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Welcome, {displayName}
        </h1>
        <p className="mt-2 max-w-xl text-sm text-[#032842]/55">
          Track your build from anywhere. Ngaris manages the work — you stay
          informed.
        </p>
      </div>

      {primary ? (
        <section className="rounded-2xl border border-[#032842]/8 bg-white p-6 shadow-[0_12px_32px_rgba(3,40,66,0.04)]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wide text-[#032842]/40 uppercase">
                {active.length > 0 ? "Active project" : "Latest project"}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#032842]">
                {primary.title}
              </h2>
              <p className="mt-1 text-sm text-[#032842]/50">
                {primary.location}
                {primary.contractorName
                  ? ` · ${primary.contractorName}`
                  : ""}
              </p>
            </div>
            <span className="rounded-md bg-[#032842]/6 px-2.5 py-1 text-xs font-semibold tracking-wide text-[#032842] uppercase">
              {projectStatusLabels[primary.status as ProjectStatus] ??
                primary.status}
            </span>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={`/client/projects/${primary.id}`}
              className="inline-flex h-10 items-center rounded-lg bg-[#032842] px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              View project
            </Link>
            <Link
              href="/client/projects"
              className="inline-flex h-10 items-center rounded-lg border border-[#032842]/12 bg-white px-4 text-sm font-medium text-[#032842] transition-colors hover:bg-[#032842]/4"
            >
              All projects
            </Link>
          </div>
        </section>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#032842]/15 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#032842]">
            No projects linked yet
          </p>
          <p className="mt-1 text-sm text-[#032842]/50">
            When Ngaris assigns you to a project, it will appear here.
          </p>
        </div>
      )}

      {projects.length > 1 ? (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Your projects</h2>
          <ul className="overflow-hidden divide-y divide-[#032842]/6 rounded-2xl border border-[#032842]/8 bg-white">
            {projects.slice(0, 5).map((project) => (
              <li key={project.id}>
                <Link
                  href={`/client/projects/${project.id}`}
                  className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-[#F3F6F9]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#032842]">
                      {project.title}
                    </p>
                    <p className="truncate text-xs text-[#032842]/45">
                      {project.location} · Updated{" "}
                      {formatDate(
                        project.updatedAt?.toMillis?.() ??
                          project.createdAt?.toMillis?.(),
                      )}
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
        <div className="rounded-2xl border border-[#032842]/8 bg-white px-6 py-10 text-sm text-[#032842]/45">
          Loading…
        </div>
      }
    >
      <PortalContent />
    </Suspense>
  );
}
