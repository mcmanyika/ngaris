import { redirect } from "next/navigation";
import { Suspense } from "react";

import { InviteUserForm } from "@/components/admin/invite-user-form";
import { UsersList, type UserListItem } from "@/components/admin/users-list";
import { listProfiles } from "@/lib/firebase/profiles";
import { getSessionContext } from "@/lib/firebase/session-context";

export const instant = false;

export const metadata = {
  title: "Users",
  description: "Invite users and manage access.",
};

function formatDate(millis: number | undefined) {
  if (!millis) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(millis));
}

async function UsersContent() {
  const session = await getSessionContext();
  if (!session?.isStaff) {
    redirect("/admin");
  }

  const profiles = await listProfiles({ limit: 200 });
  const items: UserListItem[] = profiles.map((profile) => ({
    id: profile.uid,
    fullName: profile.fullName,
    email: profile.email,
    status: profile.status,
    roles: profile.roles,
    createdLabel: formatDate(profile.createdAt?.toMillis?.()),
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Users</h1>

      <InviteUserForm />

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#032842]/15 bg-white px-4 py-8 text-center text-sm text-[#032842]/45">
          No users
        </div>
      ) : (
        <UsersList items={items} canManageAccess={session.isAdmin} />
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-[#032842]/8 bg-white px-6 py-10 text-sm text-[#032842]/45">
          Loading…
        </div>
      }
    >
      <UsersContent />
    </Suspense>
  );
}
