"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ProjectInviteClient({
  projectId,
  clientName,
  clientEmail,
  clientUid,
}: {
  projectId: string;
  clientName: string;
  clientEmail: string | null;
  clientUid: string | null;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(clientName);
  const [email, setEmail] = useState(clientEmail ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    email: string;
    temporaryPassword: string | null;
    created: boolean;
  } | null>(null);
  const [pending, setPending] = useState(false);

  async function onInvite() {
    setError(null);
    setResult(null);
    setPending(true);
    try {
      const response = await fetch(
        `/api/projects/${projectId}/invite-client`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName,
            email,
            ...(password.trim() ? { password: password.trim() } : {}),
          }),
        },
      );
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        email?: string;
        temporaryPassword?: string | null;
        created?: boolean;
      } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? "Invite failed.");
      }
      setResult({
        email: payload?.email ?? email,
        temporaryPassword: payload?.temporaryPassword ?? null,
        created: Boolean(payload?.created),
      });
      setPassword("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invite failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#032842]/8 bg-white p-5">
      <div>
        <h2 className="text-base font-semibold text-[#032842]">Client portal</h2>
        <p className="mt-1 text-sm text-[#032842]/50">
          Invite or link a client account so they can oversee this project at{" "}
          <span className="font-medium text-[#032842]">/client/login</span>.
        </p>
      </div>

      {clientUid ? (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Linked to client account
          {clientEmail ? ` (${clientEmail})` : ""}.
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="inviteName" className="text-sm font-medium">
            Full name
          </label>
          <input
            id="inviteName"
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
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-10 w-full rounded-lg border border-[#032842]/15 bg-white px-3 text-sm outline-none focus:border-[#EDB254] focus:ring-2 focus:ring-[#EDB254]/25"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="invitePassword" className="text-sm font-medium">
          Temporary password (optional)
        </label>
        <input
          id="invitePassword"
          type="text"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Auto-generated if empty"
          className="h-10 w-full rounded-lg border border-[#032842]/15 bg-white px-3 text-sm outline-none focus:border-[#EDB254] focus:ring-2 focus:ring-[#EDB254]/25"
        />
      </div>

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      {result ? (
        <div className="rounded-lg border border-[#EDB254]/40 bg-[#EDB254]/10 px-3 py-3 text-sm text-[#032842]">
          <p className="font-medium">
            {result.created ? "Client account created." : "Client linked."}
          </p>
          <p className="mt-1">
            Sign in: <span className="font-medium">{result.email}</span>
          </p>
          {result.temporaryPassword ? (
            <p className="mt-1">
              Temporary password:{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[13px]">
                {result.temporaryPassword}
              </code>
            </p>
          ) : null}
          <p className="mt-1 text-[#032842]/55">
            Share these credentials securely. Shown once.
          </p>
        </div>
      ) : null}

      <button
        type="button"
        disabled={pending || !email.trim() || !fullName.trim()}
        onClick={onInvite}
        className="inline-flex h-10 items-center rounded-lg bg-[#032842] px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending
          ? "Saving…"
          : clientUid
            ? "Update client link"
            : "Invite client"}
      </button>
    </div>
  );
}
