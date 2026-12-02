import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getSessionContext } from "@/lib/firebase/session-context";

export const instant = false;

export const metadata = {
  title: "Profile",
  description: "Your client profile.",
};

async function ProfileContent() {
  const session = await getSessionContext();
  if (!session?.isClient) {
    redirect("/client/login");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Profile</h1>

      <div className="grid gap-3 sm:grid-cols-2">
        <InfoCard
          label="Name"
          value={session.profile?.fullName?.trim() || "—"}
        />
        <InfoCard label="Email" value={session.user.email ?? "—"} />
      </div>
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#032842]/8 bg-white p-4">
      <p className="text-[11px] font-semibold tracking-wide text-[#032842]/40 uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-[#032842]">{value}</p>
    </div>
  );
}

export default function ClientProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-[#032842]/8 bg-white px-6 py-10 text-sm text-[#032842]/45">
          Loading…
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
