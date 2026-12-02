import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { listProjectsByContractorOwnerUid } from "@/lib/firebase/projects";
import { getProviderByOwnerUid } from "@/lib/firebase/providers";
import { getSessionContext } from "@/lib/firebase/session-context";
import {
  providerTradeLabels,
  providerVerificationLabels,
  type providerTrades,
  type ProviderVerificationStatus,
} from "@/lib/validations/provider";
import {
  projectStatusLabels,
  type ProjectStatus,
} from "@/lib/validations/project";

export const instant = false;

export const metadata = {
  title: "Contractor portal",
  description: "Your Ngaris Construction contractor dashboard.",
};

function statusBadgeClass(status: ProviderVerificationStatus) {
  switch (status) {
    case "verified":
      return "bg-emerald-100 text-emerald-800";
    case "needs_info":
      return "bg-amber-100 text-amber-900";
    case "rejected":
    case "suspended":
      return "bg-red-100 text-red-800";
    case "in_review":
      return "bg-sky-100 text-sky-900";
    default:
      return "bg-[#032842]/6 text-[#032842]";
  }
}

async function PortalContent() {
  const session = await getSessionContext();
  if (!session?.isContractor) {
    redirect("/contractor/login");
  }

  const provider = await getProviderByOwnerUid(session.user.uid);

  if (!provider) {
    return (
      <div className="rounded-2xl border border-[#032842]/8 bg-white p-6">
        <h1 className="text-2xl font-bold tracking-tight">No application yet</h1>
        <Link
          href="/contractor/apply"
          className="mt-5 inline-flex h-10 items-center rounded-lg bg-[#EDB254] px-4 text-sm font-semibold text-[#032842]"
        >
          Apply now
        </Link>
      </div>
    );
  }

  const verified = provider.verificationStatus === "verified";
  const needsInfo = provider.verificationStatus === "needs_info";

  const tradeLabel =
    providerTradeLabels[provider.trade as (typeof providerTrades)[number]] ??
    provider.trade;

  const statusLabel =
    providerVerificationLabels[provider.verificationStatus] ??
    provider.verificationStatus;

  const projects = verified
    ? await listProjectsByContractorOwnerUid(session.user.uid, { limit: 50 })
    : [];

  const activeCount = projects.filter((p) => p.status === "active").length;
  const onHoldCount = projects.filter((p) => p.status === "on_hold").length;
  const openActions = needsInfo ? 1 : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {provider.companyName}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <span
              className={`rounded-md px-2.5 py-1 text-xs font-semibold tracking-wide uppercase ${statusBadgeClass(provider.verificationStatus)}`}
            >
              {statusLabel}
            </span>
            <span className="text-sm text-[#032842]/50">
              {tradeLabel} · {provider.city}
            </span>
          </div>
        </div>
        <Link
          href="/contractor/profile"
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-[#032842]/12 bg-white px-3.5 text-sm font-medium text-[#032842] transition-colors hover:bg-[#032842]/4"
        >
          Profile
        </Link>
      </div>

      {needsInfo ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-50 px-4 py-3">
          <p className="text-sm text-amber-900">
            {provider.reviewNote || "Profile update required"}
          </p>
          <Link
            href="/contractor/profile"
            className="inline-flex h-8 items-center rounded-lg bg-[#032842] px-3 text-xs font-semibold text-white"
          >
            Update
          </Link>
        </div>
      ) : null}

      {provider.reviewNote && !needsInfo ? (
        <div className="rounded-xl border border-[#032842]/8 bg-white px-4 py-3">
          <p className="text-sm text-[#032842]/75">{provider.reviewNote}</p>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active" value={String(activeCount)} />
        <StatCard label="On hold" value={String(onHoldCount)} />
        <StatCard label="Assigned" value={String(projects.length)} />
        <StatCard
          label="Actions"
          value={String(openActions)}
          accent={openActions > 0}
        />
      </div>

      {verified ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold">Projects</h2>
            <Link
              href="/contractor/projects"
              className="text-sm font-medium text-[#032842]/50 transition-colors hover:text-[#032842]"
            >
              View all
            </Link>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#032842]/15 bg-white px-4 py-8 text-center text-sm text-[#032842]/45">
              No projects
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-[#032842]/8 bg-white">
              <ul className="divide-y divide-[#032842]/6">
                {projects.slice(0, 5).map((project) => (
                  <li key={project.id}>
                    <Link
                      href={`/contractor/projects?id=${encodeURIComponent(project.id)}`}
                      className="flex items-center justify-between gap-4 px-4 py-2.5 transition-colors hover:bg-[#F3F6F9]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#032842]">
                          {project.title}
                        </p>
                        <p className="truncate text-xs text-[#032842]/45">
                          {project.clientName} · {project.location}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-[#032842]/6 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#032842] uppercase">
                        {projectStatusLabels[project.status as ProjectStatus] ??
                          project.status}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      ) : (
        <div className="rounded-xl border border-dashed border-[#032842]/15 bg-white px-4 py-8 text-center text-sm text-[#032842]/45">
          Projects available after verification
        </div>
      )}
    </div>
  );
}

export default function ContractorPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-[#032842]/8 bg-white px-6 py-10 text-sm text-[#032842]/45">
          Loading…
        </div>
      }
    >
      <PortalContent />
    </Suspense>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-[#032842]/8 bg-white p-3.5">
      <p className="text-[11px] font-semibold tracking-wide text-[#032842]/40 uppercase">
        {label}
      </p>
      <p
        className={`mt-0.5 text-xl font-bold tracking-tight ${
          accent ? "text-amber-700" : "text-[#032842]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

