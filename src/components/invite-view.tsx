"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import useSWR from "swr";
import { Logo } from "@/components/logo";
import { Alert, Button, ButtonLink, Diya, PageLoader } from "@/components/ui";
import { api, ApiError, fetcher } from "@/lib/api";
import { useMe } from "@/lib/hooks";

interface Peek {
  invite: { partnerOne: string; partnerTwo: string; label: string | null; expired: boolean; used: boolean; alreadyMember: boolean; weddingId: string };
}

export function InviteView() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const { user, signedOut } = useMe();
  const { data, error } = useSWR<Peek>(user ? `/invites/${encodeURIComponent(token)}` : null, fetcher);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function accept() {
    setBusy(true); setErr(null);
    try {
      const r = await api<{ weddingId: string }>(`/invites/${encodeURIComponent(token)}/accept`, { method: "POST" });
      router.replace(`/dashboard/w/${r.weddingId}`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Couldn't accept the invite");
      setBusy(false);
    }
  }

  const next = encodeURIComponent(`/invite/${token}`);
  let body;
  if (signedOut) {
    body = (
      <>
        <h1 className="text-4xl font-bold text-maroon-700">You&apos;re invited</h1>
        <p className="mt-2 text-lg">A family member has invited you to help manage their wedding Shagun on DigiShagun.</p>
        <div className="mt-6 flex flex-col gap-3">
          <ButtonLink href={`/signup?next=${next}`} size="lg">Create an account</ButtonLink>
          <ButtonLink href={`/login?next=${next}`} variant="secondary" size="lg">I already have an account</ButtonLink>
        </div>
      </>
    );
  } else if (error) {
    body = <Alert tone="error">{error.message}</Alert>;
  } else if (!data) {
    body = <PageLoader />;
  } else {
    const i = data.invite;
    body = (
      <>
        <Diya className="mx-auto size-12 text-gold-500" />
        <h1 className="mt-2 text-4xl font-bold text-maroon-700">{i.partnerOne} &amp; {i.partnerTwo}</h1>
        <p className="mt-2 text-lg">You&apos;ve been invited{i.label ? ` as ${i.label}` : ""} to see the Shagun ledger, mark gifts received and send thank-yous.</p>
        {err && <Alert tone="error" className="mt-4">{err}</Alert>}
        <div className="mt-6">
          {i.alreadyMember ? (
            <ButtonLink href={`/dashboard/w/${i.weddingId}`} size="lg">Open the wedding</ButtonLink>
          ) : i.used ? (
            <Alert tone="warn">This invite link has already been used. Ask for a new one.</Alert>
          ) : i.expired ? (
            <Alert tone="warn">This invite link has expired. Ask for a new one.</Alert>
          ) : (
            <Button size="lg" loading={busy} onClick={accept}>Join as {user?.fullName}</Button>
          )}
        </div>
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center px-4 py-10">
      <Logo />
      <main className="ornate mt-8 w-full max-w-md rounded-[1.75rem] p-8 text-center shadow-lg">{body}</main>
    </div>
  );
}
