import { redirect } from "next/navigation";
import { Suspense } from "react";

import {
  ClientProjectsPanel,
  type ClientProjectListItem,
} from "@/components/client/projects-panel";
import { listProjectsByClientUid } from "@/lib/firebase/projects";
import { getSessionContext } from "@/lib/firebase/session-context";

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

  const items: ClientProjectListItem[] = projects.map((project) => ({
    id: project.id,
    title: project.title,
    location: project.location,
    contractorName: project.contractorName,
    status: project.status,
    updatedLabel: formatDate(
      project.updatedAt?.toMillis?.() ?? project.createdAt?.toMillis?.(),
    ),
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Projects</h1>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#032842]/15 bg-white px-4 py-8 text-center text-sm text-[#032842]/45">
          No projects
        </div>
      ) : (
        <ClientProjectsPanel items={items} />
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
