"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/lib/hooks";
import { Logo } from "./logo";
import { PageLoader } from "./ui";

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, signedOut } = useMe();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (signedOut) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [signedOut, router, pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="no-print sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Logo href="/dashboard" />
          {user && <UserMenu name={user.fullName} />}
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        {signedOut ? <PageLoader label="Signing you in…" /> : children}
      </main>
    </div>
  );
}

function UserMenu({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  async function signOut() {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/login");
    router.refresh();
  }
  const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 hover:bg-maroon-50"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-maroon-700 font-semibold text-white">{initials || "?"}</span>
        <span className="hidden max-w-40 truncate font-semibold sm:block">{name}</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-paper shadow-xl">
          <Link role="menuitem" href="/dashboard" className="block px-4 py-3 hover:bg-maroon-50" onClick={() => setOpen(false)}>My weddings</Link>
          <Link role="menuitem" href="/dashboard/account" className="block px-4 py-3 hover:bg-maroon-50" onClick={() => setOpen(false)}>Account &amp; privacy</Link>
          <button role="menuitem" onClick={signOut} className="block w-full px-4 py-3 text-left text-bad hover:bg-bad-bg">Sign out</button>
        </div>
      )}
    </div>
  );
}
