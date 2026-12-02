import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import {
  ContractorProjectsPanel,
  type ContractorProjectListItem,
} from "@/components/contractor/projects-panel";
import { listProjectsByContractorOwnerUid } from "@/lib/firebase/projects";
import { getProviderByOwnerUid } from "@/lib/firebase/providers";
import { getSessionContext } from "@/lib/firebase/session-context";

export const instant = false;

export const metadata = {
  title: "Projects",
  description: "Your assigned Ngaris Construction projects.",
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
  if (!session?.isContractor) {
    redirect("/contractor/login");
  }

  const provider = await getProviderByOwnerUid(session.user.uid);
  const verified = provider?.verificationStatus === "verified";

  if (!verified) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Projects
        </h1>
        <div className="rounded-xl border border-dashed border-[#032842]/15 bg-white px-4 py-8 text-center text-sm text-[#032842]/45">
          Available after verification ·{" "}
          <Link href="/contractor/profile" className="font-medium text-[#032842]">
            Profile
          </Link>
        </div>
      </div>
    );
  }

  const projects = await listProjectsByContractorOwnerUid(session.user.uid, {
    limit: 50,
  });

  const items: ContractorProjectListItem[] = projects.map((project) => ({
    id: project.id,
    title: project.title,
    location: project.location,
    clientName: project.clientName,
    status: project.status,
    notes: project.notes,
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
        <ContractorProjectsPanel items={items} />
      )}
    </div>
  );
}

export default function ContractorProjectsPage() {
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
