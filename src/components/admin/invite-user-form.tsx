"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  inviteRoleLabels,
  inviteRoles,
  type InviteRole,
} from "@/lib/validations/invite";

export function InviteUserForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InviteRole>("client");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{
    email: string;
    role: InviteRole;
    emailDelivered: boolean;
    inviteLink?: string;
    created: boolean;
  } | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setResult(null);
    setPending(true);

    try {
      const response = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, role }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        email?: string;
        role?: InviteRole;
        emailDelivered?: boolean;
        inviteLink?: string;
        created?: boolean;
      } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Invite failed.");
      }

      setResult({
        email: payload?.email ?? email,
        role: payload?.role ?? role,
        emailDelivered: Boolean(payload?.emailDelivered),
        inviteLink: payload?.inviteLink,
        created: Boolean(payload?.created),
      });
      setFullName("");
      setEmail("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invite failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-xl border border-[#032842]/8 bg-white p-5"
    >
      <h2 className="text-base font-semibold text-[#032842]">Send invite</h2>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="inviteFullName" className="text-sm font-medium">
            Name
          </label>
          <input
            id="inviteFullName"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="h-10 w-full rounded-lg border border-[#032842]/15 bg-white px-3 text-sm outline-none focus:border-[#EDB254] focus:ring-2 focus:ring-[#EDB254]/25"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="inviteEmail" className="text-sm font-medium">
            Email
          </label>
          <input
            id="inviteEmail"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-10 w-full rounded-lg border border-[#032842]/15 bg-white px-3 text-sm outline-none focus:border-[#EDB254] focus:ring-2 focus:ring-[#EDB254]/25"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="inviteRole" className="text-sm font-medium">
            Role
          </label>
          <select
            id="inviteRole"
            value={role}
            onChange={(event) => setRole(event.target.value as InviteRole)}
            className="h-10 w-full rounded-lg border border-[#032842]/15 bg-white px-3 text-sm outline-none focus:border-[#EDB254] focus:ring-2 focus:ring-[#EDB254]/25"
          >
            {inviteRoles.map((value) => (
              <option key={value} value={value}>
                {inviteRoleLabels[value]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      {result ? (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-50 px-3 py-3 text-sm text-emerald-900">
          <p>
            Invited {result.email} as {inviteRoleLabels[result.role]}
            {result.emailDelivered ? " · email sent" : " · email not configured"}
          </p>
          {result.inviteLink ? (
            <p className="mt-2 break-all font-mono text-xs text-[#032842]/70">
              {result.inviteLink}
            </p>
          ) : null}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-10 items-center rounded-lg bg-[#032842] px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Sending…" : "Send invite"}
      </button>
    </form>
  );
}
