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
  title: "Projects",
  description: "Your Ngaris Construction projects.",
};

function formatDate(millis: number | undefined) {
  if (!millis) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(millis));
}

async function ProjectsContent() {
  const session = await getSessionContext();
  if (!session?.isClient) {
    redirect("/client/login");
  }

  const projects = await listProjectsByClientUid(session.user.uid, {
    limit: 50,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
        <p className="mt-1 text-sm text-[#032842]/55">
          Builds linked to your account.
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#032842]/15 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#032842]">No projects yet</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                href={`/client/projects/${project.id}`}
                className="flex h-full flex-col rounded-2xl border border-[#032842]/8 bg-white p-5 shadow-[0_12px_32px_rgba(3,40,66,0.04)] transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold text-[#032842]">
                    {project.title}
                  </h2>
                  <span className="shrink-0 rounded-md bg-[#032842]/6 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#032842] uppercase">
                    {projectStatusLabels[project.status as ProjectStatus] ??
                      project.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#032842]/50">
                  {project.location}
                </p>
                <p className="mt-auto pt-4 text-xs text-[#032842]/40">
                  {project.contractorName
                    ? `Contractor · ${project.contractorName}`
                    : "Contractor assigned by Ngaris"}
                  {" · "}
                  Updated{" "}
                  {formatDate(
                    project.updatedAt?.toMillis?.() ??
                      project.createdAt?.toMillis?.(),
                  )}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ClientProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-[#032842]/8 bg-white px-6 py-10 text-sm text-[#032842]/45">
          Loading…
        </div>
      }
    >
      <ProjectsContent />
    </Suspense>
  );
}
