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
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="mt-1 text-sm text-[#032842]/55">
          Contact details on file with Ngaris.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <InfoCard
          label="Name"
          value={session.profile?.fullName?.trim() || "—"}
        />
        <InfoCard label="Email" value={session.user.email ?? "—"} />
      </div>

      <div className="rounded-2xl border border-[#032842]/8 bg-white p-5">
        <p className="text-sm text-[#032842]/55">
          To update your details, contact your Ngaris project manager.
        </p>
      </div>
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[#032842]/8 bg-white p-4">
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
        <div className="rounded-2xl border border-[#032842]/8 bg-white px-6 py-10 text-sm text-[#032842]/45">
          Loading…
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
