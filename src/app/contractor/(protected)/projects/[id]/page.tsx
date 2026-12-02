import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ id: string }>;
};

/** Deep links open the projects workspace modal instead of a separate page. */
export default async function ContractorProjectRedirectPage({
  params,
}: PageProps) {
  const { id } = await params;
  redirect(`/contractor/projects?id=${encodeURIComponent(id)}`);
}
