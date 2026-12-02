import {
  ResourcesAdminPanel,
  type ResourceListItem,
} from "@/components/documents/resources-admin-panel";
import { listResources } from "@/lib/firebase/resources";

export const instant = false;

export const metadata = {
  title: "Resources",
  description: "Manage guides and templates for client and contractor portals.",
};

function formatDate(millis: number | undefined) {
  if (!millis) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(millis));
}

export default async function AdminResourcesPage() {
  const resources = await listResources({ limit: 100 });

  const items: ResourceListItem[] = resources.map((resource) => ({
    id: resource.id,
    title: resource.title,
    summary: resource.summary,
    category: resource.category,
    fileName: resource.fileName,
    sizeBytes: resource.sizeBytes,
    published: resource.published,
    updatedLabel: formatDate(
      resource.updatedAt?.toMillis?.() ?? resource.createdAt?.toMillis?.(),
    ),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Resources
        </h1>
        <p className="mt-1 text-sm text-[#032842]/55">
          Guides, templates, and checklists for portal users.
        </p>
      </div>

      <ResourcesAdminPanel items={items} />
    </div>
  );
}
