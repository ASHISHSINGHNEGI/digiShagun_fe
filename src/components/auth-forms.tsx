"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { safeNext } from "@/lib/hooks";
import { Alert, Button, Field, Input } from "./ui";

function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    setFields({});
    try {
      await fn();
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
        setFields(e.fields);
      } else setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, fields, run };
}

export function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const { busy, error, fields, run } = useSubmit();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run(async () => {
      await api("/auth/login", { body: { email: f.get("email"), password: f.get("password") } });
      router.replace(next);
      router.refresh();
    });
  };
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <h1 className="text-4xl font-bold text-maroon-700">Welcome back</h1>
      {error && <Alert tone="error">{error}</Alert>}
      <Field label="Email" error={fields.email}>
        {(p) => <Input {...p} name="email" type="email" autoComplete="email" required inputMode="email" />}
      </Field>
      <Field label="Password" error={fields.password}>
        {(p) => <Input {...p} name="password" type="password" autoComplete="current-password" required />}
      </Field>
      <Button type="submit" size="lg" loading={busy}>Sign in</Button>
      <div className="flex flex-wrap justify-between gap-2 text-[0.98rem]">
        <Link href="/forgot-password" className="font-semibold text-maroon-700 underline-offset-4 hover:underline">Forgot password?</Link>
        <Link href={`/signup${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-maroon-700 underline-offset-4 hover:underline">
          Create an account
        </Link>
      </div>
    </form>
  );
}

export function SignupForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"), "/dashboard/new");
  const { busy, error, fields, run } = useSubmit();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run(async () => {
      if (!f.get("consent")) throw new ApiError(400, "consent", "Please agree to the privacy notice to continue.");
      await api("/auth/signup", {
        body: { fullName: f.get("fullName"), email: f.get("email"), password: f.get("password") },
      });
      router.replace(next);
      router.refresh();
    });
  };
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <div>
        <h1 className="text-4xl font-bold text-maroon-700">Create your account</h1>
        <p className="mt-1 text-muted">For the couple or family members managing the wedding. Guests don&apos;t need an account.</p>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <Field label="Your name" error={fields.fullName}>
        {(p) => <Input {...p} name="fullName" autoComplete="name" required />}
      </Field>
      <Field label="Email" error={fields.email}>
        {(p) => <Input {...p} name="email" type="email" autoComplete="email" inputMode="email" required />}
      </Field>
      <Field label="Password" hint="At least 8 characters" error={fields.password}>
        {(p) => <Input {...p} name="password" type="password" autoComplete="new-password" minLength={8} required />}
      </Field>
      <label className="flex gap-3 text-[0.98rem]">
        <input type="checkbox" name="consent" value="yes" className="mt-1 size-5 accent-maroon-700" required />
        <span>
          I agree to the <Link href="/privacy" className="font-semibold text-maroon-700 underline" target="_blank">privacy notice</Link> and{" "}
          <Link href="/terms" className="font-semibold text-maroon-700 underline" target="_blank">terms</Link>. My data is used only to run my wedding page and ledger.
        </span>
      </label>
      <Button type="submit" size="lg" loading={busy}>Create account</Button>
      <p className="text-center text-[0.98rem]">
        Already have an account?{" "}
        <Link href={`/login${next !== "/dashboard/new" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-maroon-700 underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  const { busy, error, fields, run } = useSubmit();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run(async () => {
      await api("/auth/forgot-password", { body: { email: f.get("email") } });
      setSent(true);
    });
  };
  if (sent) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-4xl font-bold text-maroon-700">Check your email</h1>
        <p>If an account exists for that email, we&apos;ve sent a link to reset your password. It works for 1 hour.</p>
        <Link href="/login" className="font-semibold text-maroon-700 underline">Back to sign in</Link>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <h1 className="text-4xl font-bold text-maroon-700">Forgot password</h1>
      <p className="text-muted">Enter your email and we&apos;ll send you a link to set a new password.</p>
      {error && <Alert tone="error">{error}</Alert>}
      <Field label="Email" error={fields.email}>
        {(p) => <Input {...p} name="email" type="email" autoComplete="email" required />}
      </Field>
      <Button type="submit" size="lg" loading={busy}>Send reset link</Button>
      <Link href="/login" className="text-center font-semibold text-maroon-700 underline-offset-4 hover:underline">Back to sign in</Link>
    </form>
  );
}

export function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const { busy, error, fields, run } = useSubmit();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run(async () => {
      if (f.get("password") !== f.get("confirm")) throw new ApiError(400, "mismatch", "The two passwords don't match.");
      await api("/auth/reset-password", { body: { token, password: f.get("password") } });
      router.replace("/dashboard");
    });
  };
  if (!token) return <Alert tone="error">This reset link is incomplete. Please open the link from your email again.</Alert>;
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <h1 className="text-4xl font-bold text-maroon-700">Set a new password</h1>
      {error && <Alert tone="error">{error}</Alert>}
      <Field label="New password" hint="At least 8 characters" error={fields.password}>
        {(p) => <Input {...p} name="password" type="password" autoComplete="new-password" minLength={8} required />}
      </Field>
      <Field label="Type it again">
        {(p) => <Input {...p} name="confirm" type="password" autoComplete="new-password" required />}
      </Field>
      <Button type="submit" size="lg" loading={busy}>Save and sign in</Button>
    </form>
  );
}
