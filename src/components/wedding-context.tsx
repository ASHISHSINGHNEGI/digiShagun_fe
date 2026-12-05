"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import useSWR, { type KeyedMutator } from "swr";
import { ApiError, fetcher } from "@/lib/api";
import { coupleNames, dateLong } from "@/lib/format";
import type { WeddingDetail } from "@/lib/types";
import { Badge, ButtonLink, EmptyState, PageLoader } from "./ui";

interface Ctx extends WeddingDetail {
  id: string;
  refresh: KeyedMutator<WeddingDetail>;
  isOwner: boolean;
}
const WeddingCtx = createContext<Ctx | null>(null);

export function useWedding(): Ctx {
  const c = useContext(WeddingCtx);
  if (!c) throw new Error("useWedding outside WeddingShell");
  return c;
}

const tabs = [
  ["", "Overview"],
  ["/ledger", "Gift ledger"],
  ["/page", "Page & events"],
  ["/share", "Share"],
  ["/thanks", "Thank-yous"],
  ["/guests", "Guests"],
  ["/team", "Family"],
  ["/plan", "Plan"],
  ["/activity", "Activity"],
] as const;

export function WeddingShell({ children }: { children: ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const pathname = usePathname();
  const { data, error, mutate } = useSWR<WeddingDetail>(`/weddings/${id}`, fetcher);

  if (error) {
    return (
      <EmptyState title={error instanceof ApiError && error.status === 404 ? "Wedding not found" : "Couldn't load this wedding"}>
        <p>{error.message}</p>
        <ButtonLink href="/dashboard" className="mt-3">Back to my weddings</ButtonLink>
      </EmptyState>
    );
  }
  if (!data) return <PageLoader />;

  const w = data.wedding;
  const base = `/dashboard/w/${id}`;
  const status = w.isLive
    ? <Badge className="bg-ok-bg text-ok">● Live</Badge>
    : w.planStatus === "expired"
      ? <Badge className="bg-bad-bg text-bad">Plan ended</Badge>
      : <Badge className="bg-wait-bg text-wait">Draft</Badge>;

  return (
    <WeddingCtx.Provider value={{ ...data, id, refresh: mutate, isOwner: w.myRole === "owner" }}>
      <div className="no-print mb-6">
        <Link href="/dashboard" className="text-[0.95rem] font-semibold text-muted hover:text-maroon-700">← My weddings</Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-4xl font-bold text-maroon-700 sm:text-5xl">{coupleNames(w)}</h1>
          {status}
        </div>
        {w.weddingDate && <p className="mt-1 text-muted">{dateLong(w.weddingDate)}{w.city ? ` · ${w.city}` : ""}</p>}
        <nav className="-mx-4 mt-5 overflow-x-auto px-4" aria-label="Wedding sections">
          <ul className="flex min-w-max gap-1 border-b border-line">
            {tabs.map(([href, label]) => {
              const full = base + href;
              const active = href === "" ? pathname === base : pathname.startsWith(full);
              return (
                <li key={href}>
                  <Link
                    href={full}
                    aria-current={active ? "page" : undefined}
                    className={`-mb-px block border-b-[3px] px-3.5 py-2.5 font-semibold transition-colors ${
                      active ? "border-maroon-700 text-maroon-700" : "border-transparent text-muted hover:text-ink"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      {children}
    </WeddingCtx.Provider>
  );
}
