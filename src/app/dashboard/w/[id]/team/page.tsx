"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import useSWR from "swr";
import { Alert, Badge, Button, Card, Field, Input, PageLoader, copyText, useToast } from "@/components/ui";
import { useWedding } from "@/components/wedding-context";
import { api, ApiError, fetcher } from "@/lib/api";
import { coupleNames, dateShort } from "@/lib/format";
import { APP_URL } from "@/lib/site";
import type { Invite, Member } from "@/lib/types";

interface Team { seats: number; members: Member[]; invites: Invite[] }

export default function TeamPage() {
  const { id, wedding, isOwner } = useWedding();
  const toast = useToast();
  const router = useRouter();
  const { data, error, mutate } = useSWR<Team>(`/weddings/${id}/team`, fetcher);
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);

  if (error) return <Alert tone="error">{error.message}</Alert>;
  if (!data) return <PageLoader />;

  const free = data.seats - data.members.length;
  const link = (t: string) => `${APP_URL}/invite/${t}`;
  const waText = (t: string) =>
    encodeURIComponent(`Please join me in managing ${coupleNames(wedding)}'s wedding on DigiShagun — you'll see the Shagun ledger and can help mark gifts received:\n${link(t)}`);

  async function createInvite() {
    setBusy("invite");
    try {
      const r = await api<{ invite: Invite }>(`/weddings/${id}/invites`, { body: { label: label || null } });
      setFresh(r.invite.token);
      setLabel("");
      await mutate();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Couldn't create invite", "error");
    } finally { setBusy(null); }
  }
  async function revoke(inv: Invite) {
    await api(`/weddings/${id}/invites/${inv.id}`, { method: "DELETE" });
    if (fresh === inv.token) setFresh(null);
    await mutate();
  }
  async function removeMember(m: Member) {
    if (!confirm(m.isMe ? "Leave this wedding? You'll lose access to its ledger." : `Remove ${m.fullName}? They'll lose access immediately.`)) return;
    setBusy(m.userId);
    try {
      await api(`/weddings/${id}/members/${m.userId}`, { method: "DELETE" });
      if (m.isMe) router.replace("/dashboard");
      else { await mutate(); toast("Removed"); }
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Couldn't remove", "error");
    } finally { setBusy(null); }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-3xl font-bold">Family</h2>
        <p className="text-muted">One plan covers both families. {data.members.length} of {data.seats} seats used.</p>
      </div>

      <Card className="p-0">
        <ul className="divide-y divide-line">
          {data.members.map((m) => (
            <li key={m.userId} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div>
                <p className="font-semibold">{m.fullName} {m.isMe && <span className="font-normal text-muted">(you)</span>}</p>
                <p className="text-[0.95rem] text-muted">{m.email} · joined {dateShort(m.joinedAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={m.role === "owner" ? "bg-maroon-700 text-white" : "bg-gold-100 text-gold-700"}>{m.role === "owner" ? "Owner" : "Family member"}</Badge>
                {m.role !== "owner" && (isOwner || m.isMe) && (
                  <Button size="sm" variant="ghost" className="text-bad" loading={busy === m.userId} onClick={() => removeMember(m)}>
                    {m.isMe ? "Leave" : "Remove"}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {isOwner ? (
        <Card>
          <h3 className="text-2xl font-semibold">Invite a family member</h3>
          <p className="mb-4 text-muted">
            Parents, siblings or your wedding planner can see the ledger, mark gifts received and send thank-yous. Each link works once and expires in 7 days.
          </p>
          {free <= 0 ? (
            <Alert tone="info">All family seats on your plan are in use. Upgrade your plan for more seats.</Alert>
          ) : (
            <div className="flex flex-wrap items-end gap-3">
              <Field label="Who is it for?" optional className="min-w-60 flex-1">
                {(p) => <Input {...p} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Groom's father" maxLength={80} />}
              </Field>
              <Button loading={busy === "invite"} onClick={createInvite}>Create invite link</Button>
            </div>
          )}

          {data.invites.length > 0 && (
            <ul className="mt-6 flex flex-col gap-3">
              {data.invites.map((inv) => (
                <li key={inv.id} className={`rounded-2xl border p-4 ${fresh === inv.token ? "border-maroon-700 bg-maroon-50" : "border-line"}`}>
                  <p className="font-semibold">{inv.label ?? "Invite link"} <span className="font-normal text-muted">· expires {dateShort(inv.expiresAt)}</span></p>
                  <code className="mt-1 block break-all text-[0.92rem] text-muted">{link(inv.token)}</code>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a href={`https://wa.me/?text=${waText(inv.token)}`} target="_blank" rel="noopener" className="inline-flex min-h-10 items-center rounded-xl bg-[#1f8a4c] px-3.5 font-semibold text-white">Send on WhatsApp</a>
                    <Button size="sm" variant="secondary" onClick={async () => toast((await copyText(link(inv.token))) ? "Link copied" : "Couldn't copy")}>Copy link</Button>
                    <Button size="sm" variant="ghost" className="text-bad" onClick={() => revoke(inv)}>Revoke</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ) : (
        <Alert tone="info">Only the wedding owner can invite or remove family members.</Alert>
      )}
    </div>
  );
}
