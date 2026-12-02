import { redirect } from "next/navigation";

import {
  DocumentsHub,
  type DocumentsHubItem,
} from "@/components/documents/documents-hub";
import { listProjectDocumentsByProjectIds } from "@/lib/firebase/project-documents";
import { listProjectsByContractorOwnerUid } from "@/lib/firebase/projects";
import { getSessionContext } from "@/lib/firebase/session-context";

export const instant = false;

export const metadata = {
  title: "Documents",
  description: "Documents for your assigned Ngaris Construction projects.",
};

function formatDate(millis: number | undefined) {
  if (!millis) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(millis));
}

export default async function ContractorDocumentsPage() {
  const session = await getSessionContext();
  if (!session?.isContractor) {
    redirect("/contractor/login");
  }

  const projects = await listProjectsByContractorOwnerUid(session.user.uid, {
    limit: 50,
  });
  const documents = await listProjectDocumentsByProjectIds(
    projects.map((p) => p.id),
    { limit: 200 },
  );

  const projectMap = new Map(projects.map((p) => [p.id, p.title]));

  const items: DocumentsHubItem[] = documents.map((doc) => ({
    id: doc.id,
    projectId: doc.projectId,
    projectTitle: projectMap.get(doc.projectId) ?? "Project",
    title: doc.title,
    category: doc.category,
    fileName: doc.fileName,
    uploadedByName: doc.uploadedByName,
    createdLabel: formatDate(doc.createdAt?.toMillis?.()),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Documents
        </h1>
        <p className="mt-1 text-sm text-[#032842]/55">
          Files for your assigned projects.
        </p>
      </div>

      <DocumentsHub
        items={items}
        projects={projects.map((p) => ({ id: p.id, title: p.title }))}
      />
    </div>
  );
}
