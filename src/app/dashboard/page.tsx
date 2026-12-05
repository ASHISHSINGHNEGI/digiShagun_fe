"use client";

import Link from "next/link";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { coupleNames, dateLong } from "@/lib/format";
import { useMe } from "@/lib/hooks";
import type { Wedding } from "@/lib/types";
import { Alert, Badge, ButtonLink, EmptyState, PageLoader } from "@/components/ui";

export default function DashboardHome() {
  const { user } = useMe();
  const { data, error } = useSWR<{ weddings: Wedding[] }>("/weddings", fetcher);
  if (error) return <Alert tone="error">{error.message}</Alert>;
  if (!data) return <PageLoader />;
  const first = user?.fullName.split(" ")[0];
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted">Namaste{first ? `, ${first}` : ""} 🙏</p>
          <h1 className="text-4xl font-bold text-maroon-700 sm:text-5xl">My weddings</h1>
        </div>
        {data.weddings.length > 0 && <ButtonLink href="/dashboard/new">+ New wedding</ButtonLink>}
      </div>

      {data.weddings.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Let's set up your wedding"
            action={<ButtonLink href="/dashboard/new" size="lg" className="mt-2">Create wedding page</ButtonLink>}
          >
            It takes about five minutes. If a family member already set it up, ask them for an invite link instead.
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {data.weddings.map((w) => (
            <li key={w.id}>
              <Link
                href={`/dashboard/w/${w.id}`}
                className="ornate block rounded-[var(--radius-card)] p-6 transition-shadow hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-3xl font-bold text-maroon-700">{coupleNames(w)}</h2>
                  {w.isLive ? <Badge className="bg-ok-bg text-ok">● Live</Badge> : <Badge className="bg-wait-bg text-wait">Draft</Badge>}
                </div>
                <p className="mt-1 text-muted">{w.weddingDate ? dateLong(w.weddingDate) : "Date not set"}{w.city ? ` · ${w.city}` : ""}</p>
                <p className="mt-4 text-[0.95rem] text-muted">
                  {w.myRole === "owner" ? "You own this wedding" : "Family member"}
                  {w.planName ? ` · ${w.planName} plan` : " · No plan yet"}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
