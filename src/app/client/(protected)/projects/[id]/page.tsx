import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { getClientProject } from "@/lib/firebase/projects";
import { getSessionContext } from "@/lib/firebase/session-context";
import {
  projectStatusLabels,
  type ProjectStatus,
} from "@/lib/validations/project";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

function formatDate(millis: number | undefined) {
  if (!millis) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(millis));
}

async function ProjectContent({ id }: { id: string }) {
  const session = await getSessionContext();
  if (!session?.isClient) {
    redirect("/client/login");
  }

  const project = await getClientProject(id, session.user.uid);
  if (!project) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/client/projects"
          className="text-sm text-[#032842]/50 transition-colors hover:text-[#032842]"
        >
          ← Projects
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {project.title}
            </h1>
            <p className="mt-1 text-sm text-[#032842]/55">{project.location}</p>
          </div>
          <span className="rounded-md bg-[#032842]/6 px-2.5 py-1 text-xs font-semibold tracking-wide text-[#032842] uppercase">
            {projectStatusLabels[project.status as ProjectStatus] ??
              project.status}
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <InfoCard
          label="Contractor"
          value={project.contractorName ?? "Assigned by Ngaris"}
        />
        <InfoCard
          label="Last update"
          value={formatDate(
            project.updatedAt?.toMillis?.() ?? project.createdAt?.toMillis?.(),
          )}
        />
      </div>

      <section className="rounded-2xl border border-[#032842]/8 bg-white p-6">
        <h2 className="text-base font-semibold text-[#032842]">Oversight</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#032842]/55">
          Site reports, approvals, and spend summaries will appear here as
          Ngaris publishes them. For now, your project status and contractor
          assignment are visible above.
        </p>
      </section>
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[#032842]/8 bg-white p-4">
      <p className="text-[11px] font-semibold tracking-wide text-[#032842]/40 uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-[#032842]">{value}</p>
    </div>
  );
}

export default async function ClientProjectPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-[#032842]/8 bg-white px-6 py-10 text-sm text-[#032842]/45">
          Loading…
        </div>
      }
    >
      <ProjectContent id={id} />
    </Suspense>
  );
}
