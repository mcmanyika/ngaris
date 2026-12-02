import {
  QuoteCreateForm,
  type QuoteClientOption,
  type QuoteProjectOption,
} from "@/components/admin/quote-create-form";
import {
  QuotesList,
  type AdminQuoteListItem,
} from "@/components/admin/quotes-list";
import {
  isClientProfile,
  listProfiles,
} from "@/lib/firebase/profiles";
import { listProjects } from "@/lib/firebase/projects";
import { listQuotes } from "@/lib/firebase/quotes";

export const instant = false;

export const metadata = {
  title: "Quotes",
  description: "Create and send quotes to client dashboards.",
};

function formatDate(millis: number | undefined) {
  if (!millis) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(millis));
}

export default async function AdminQuotesPage() {
  const [quotes, profiles, projects] = await Promise.all([
    listQuotes({ limit: 100 }),
    listProfiles({ limit: 200 }),
    listProjects({ limit: 100 }),
  ]);

  const clients: QuoteClientOption[] = profiles
    .filter((profile) => isClientProfile(profile) && profile.status === "active")
    .map((profile) => ({
      uid: profile.uid,
      fullName: profile.fullName,
      email: profile.email,
    }));

  const projectOptions: QuoteProjectOption[] = projects.map((project) => ({
    id: project.id,
    title: project.title,
    clientUid: project.clientUid,
  }));

  const items: AdminQuoteListItem[] = quotes.map((quote) => ({
    id: quote.id,
    title: quote.title,
    clientName: quote.clientName,
    clientEmail: quote.clientEmail,
    projectTitle: quote.projectTitle,
    status: quote.status,
    currency: quote.currency,
    totalCents: quote.totalCents,
    createdLabel: formatDate(quote.createdAt?.toMillis?.()),
    lineItems: quote.lineItems,
    summary: quote.summary,
    validUntil: quote.validUntil,
    responseNote: quote.responseNote,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Quotes</h1>
        <p className="mt-1 text-sm text-[#032842]/55">
          Send pricing proposals straight to a client&apos;s portal.
        </p>
      </div>

      <QuoteCreateForm clients={clients} projects={projectOptions} />
      <QuotesList items={items} />
    </div>
  );
}
