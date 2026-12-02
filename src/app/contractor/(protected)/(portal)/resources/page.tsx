import { redirect } from "next/navigation";

import {
  ResourcesPortalPanel,
  type PortalResourceItem,
} from "@/components/documents/resources-portal-panel";
import { listResources } from "@/lib/firebase/resources";
import { getSessionContext } from "@/lib/firebase/session-context";

export const instant = false;

export const metadata = {
  title: "Resources",
  description: "Guides and templates from Ngaris Construction.",
};

function formatDate(millis: number | undefined) {
  if (!millis) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(millis));
}

export default async function ContractorResourcesPage() {
  const session = await getSessionContext();
  if (!session?.isContractor) {
    redirect("/contractor/login");
  }

  const resources = await listResources({ publishedOnly: true, limit: 100 });
  const items: PortalResourceItem[] = resources.map((resource) => ({
    id: resource.id,
    title: resource.title,
    summary: resource.summary,
    category: resource.category,
    fileName: resource.fileName,
    sizeBytes: resource.sizeBytes,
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
          Guides and templates from Ngaris.
        </p>
      </div>

      <ResourcesPortalPanel items={items} />
    </div>
  );
}
