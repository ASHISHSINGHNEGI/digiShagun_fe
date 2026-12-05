"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { useMe } from "@/lib/hooks";
import { Alert, Button, Card, Field, Input, Modal, useToast } from "@/components/ui";

export default function Account() {
  const { user, mutate } = useMe();
  const toast = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  const [deleting, setDeleting] = useState(false);
  const [delError, setDelError] = useState<string | null>(null);

  if (!user) return null;

  async function run(key: string, fn: () => Promise<void>) {
    setBusy(key); setErr({});
    try { await fn(); }
    catch (e) {
      if (e instanceof ApiError) { setErr({ ...e.fields, _: e.message }); if (!Object.keys(e.fields).length) toast(e.message, "error"); }
    } finally { setBusy(null); }
  }

  const saveProfile = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run("profile", async () => {
      await api("/auth/me", { method: "PATCH", body: { fullName: f.get("fullName"), phone: f.get("phone") || null } });
      await mutate();
      toast("Profile saved");
    });
  };

  const changePassword = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    run("password", async () => {
      await api("/auth/change-password", { body: { currentPassword: f.get("currentPassword"), newPassword: f.get("newPassword") } });
      form.reset();
      toast("Password changed. Other devices have been signed out.");
    });
  };

  const deleteAccount = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setDelError(null);
    try {
      await api("/auth/me", { method: "DELETE", body: { password: f.get("password"), confirm: f.get("confirm") } });
      router.replace("/");
    } catch (e) {
      setDelError(e instanceof ApiError ? e.message : "Couldn't delete the account");
    }
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-4xl font-bold text-maroon-700">Account &amp; privacy</h1>

      <Card>
        <h2 className="mb-4 text-2xl font-semibold">Your details</h2>
        <form onSubmit={saveProfile} className="flex flex-col gap-4">
          <Field label="Name" error={err.fullName}>{(p) => <Input {...p} name="fullName" defaultValue={user.fullName} required />}</Field>
          <Field label="Phone" optional hint="Only visible to your wedding's family members" error={err.phone}>
            {(p) => <Input {...p} name="phone" type="tel" defaultValue={user.phone ?? ""} inputMode="tel" />}
          </Field>
          <p className="text-muted">Email: <b>{user.email}</b></p>
          <Button type="submit" loading={busy === "profile"} className="self-start">Save</Button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-4 text-2xl font-semibold">Change password</h2>
        <form onSubmit={changePassword} className="flex flex-col gap-4">
          <Field label="Current password" error={err.currentPassword}>{(p) => <Input {...p} name="currentPassword" type="password" autoComplete="current-password" required />}</Field>
          <Field label="New password" hint="At least 8 characters" error={err.newPassword}>{(p) => <Input {...p} name="newPassword" type="password" autoComplete="new-password" required />}</Field>
          <Button type="submit" loading={busy === "password"} className="self-start">Change password</Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-2xl font-semibold">Signed in on other devices?</h2>
        <p className="mt-1 text-muted">Sign out of DigiShagun everywhere, including this device.</p>
        <Button
          variant="secondary" className="mt-4" loading={busy === "everywhere"}
          onClick={() => run("everywhere", async () => { await api("/auth/logout-everywhere", { method: "POST" }); router.replace("/login"); })}
        >
          Sign out everywhere
        </Button>
      </Card>

      <Card className="border-bad/30">
        <h2 className="text-2xl font-semibold text-bad">Delete my account</h2>
        <p className="mt-1 text-muted">
          Permanently deletes your account. Weddings you own alone — with their gift ledger, guests and photos — are deleted too.
          Weddings shared with family are handed over to the next family member.
        </p>
        <Button variant="danger" className="mt-4" onClick={() => setDeleting(true)}>Delete my account…</Button>
      </Card>

      <Modal open={deleting} onClose={() => setDeleting(false)} title="Delete your account?">
        <form onSubmit={deleteAccount} className="flex flex-col gap-4">
          <Alert tone="warn">This can&apos;t be undone. Export your gift ledger first if you want to keep a copy.</Alert>
          {delError && <Alert tone="error">{delError}</Alert>}
          <Field label="Your password">{(p) => <Input {...p} name="password" type="password" required />}</Field>
          <Field label='Type "DELETE" to confirm'>{(p) => <Input {...p} name="confirm" required autoComplete="off" />}</Field>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setDeleting(false)}>Cancel</Button>
            <Button type="submit" variant="danger">Delete forever</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
