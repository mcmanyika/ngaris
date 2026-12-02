import {
  DocumentsHub,
  type DocumentsHubItem,
} from "@/components/documents/documents-hub";
import { listRecentProjectDocuments } from "@/lib/firebase/project-documents";
import { listProjects } from "@/lib/firebase/projects";

export const instant = false;

export const metadata = {
  title: "Documents",
  description: "Project documents across Ngaris Construction jobs.",
};

function formatDate(millis: number | undefined) {
  if (!millis) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(millis));
}

export default async function AdminDocumentsPage() {
  const [projects, documents] = await Promise.all([
    listProjects({ limit: 100 }),
    listRecentProjectDocuments({ limit: 100 }),
  ]);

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
          Files shared on projects by staff, clients, and contractors.
        </p>
      </div>

      <DocumentsHub
        items={items}
        projects={projects.map((p) => ({ id: p.id, title: p.title }))}
      />
    </div>
  );
}
