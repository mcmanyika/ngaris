import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ id: string }>;
};

/** Deep links open the projects workspace modal instead of a separate page. */
export default async function ClientProjectRedirectPage({ params }: PageProps) {
  const { id } = await params;
  redirect(`/client/projects?id=${encodeURIComponent(id)}`);
}
