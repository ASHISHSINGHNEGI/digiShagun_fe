"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { APP_URL } from "@/lib/site";
import type { Wedding } from "@/lib/types";
import { Alert, Button, Card, Field, Input } from "@/components/ui";

const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50);

export default function NewWedding() {
  const router = useRouter();
  const [one, setOne] = useState("");
  const [two, setTwo] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [slugCheck, setSlugCheck] = useState<{ slug: string; available: boolean; suggestion: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const effectiveSlug = slugTouched ? slug : slugify(`${one} ${two}`);
  const slugState = slugCheck && slugCheck.slug === effectiveSlug ? slugCheck : null;

  useEffect(() => {
    if (effectiveSlug.length < 3) return;
    const ctl = new AbortController();
    const t = setTimeout(() => {
      api<{ slug: string; available: boolean; suggestion: string }>(`/weddings/slug-available?slug=${encodeURIComponent(effectiveSlug)}`, { signal: ctl.signal })
        .then(setSlugCheck)
        .catch(() => {});
    }, 350);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [effectiveSlug]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError(null); setFields({});
    try {
      const finalSlug = slugState && !slugState.available ? slugState.suggestion : effectiveSlug;
      const res = await api<{ wedding: Wedding }>("/weddings", {
        body: {
          partnerOne: one, partnerTwo: two,
          weddingDate: f.get("weddingDate") || null,
          city: f.get("city") || null,
          slug: finalSlug || undefined,
        },
      });
      router.replace(`/dashboard/w/${res.wedding.id}/page?welcome=1`);
    } catch (err) {
      if (err instanceof ApiError) { setError(err.message); setFields(err.fields); }
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl font-bold text-maroon-700 sm:text-5xl">Create your wedding page</h1>
      <p className="mt-2 text-lg text-muted">Just the basics for now — you can add events, photos and your UPI ID next.</p>
      <Card className="mt-6">
        <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
          {error && <Alert tone="error">{error}</Alert>}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Bride / Partner" error={fields.partnerOne}>
              {(p) => <Input {...p} value={one} onChange={(e) => setOne(e.target.value)} placeholder="Riya" maxLength={60} required />}
            </Field>
            <Field label="Groom / Partner" error={fields.partnerTwo}>
              {(p) => <Input {...p} value={two} onChange={(e) => setTwo(e.target.value)} placeholder="Aryan" maxLength={60} required />}
            </Field>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Wedding date" optional error={fields.weddingDate}>
              {(p) => <Input {...p} name="weddingDate" type="date" />}
            </Field>
            <Field label="City" optional error={fields.city}>
              {(p) => <Input {...p} name="city" placeholder="Jaipur" maxLength={80} />}
            </Field>
          </div>
          <Field
            label="Your page link"
            error={fields.slug}
            hint={
              slugState && !slugState.available
                ? <span className="text-wait">That link is taken — we&apos;ll use <b>{slugState.suggestion}</b> instead.</span>
                : <>Guests will open <b className="break-all">{APP_URL.replace(/^https?:\/\//, "")}/w/{effectiveSlug || "your-names"}</b></>
            }
          >
            {(p) => (
              <Input
                {...p}
                value={effectiveSlug}
                onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); }}
                placeholder="riya-aryan"
                maxLength={60}
              />
            )}
          </Field>
          <Button type="submit" size="lg" loading={busy} disabled={!one.trim() || !two.trim()}>Create wedding</Button>
        </form>
      </Card>
    </div>
  );
}
