import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Logo } from "@/components/logo";
import { PageLoader } from "@/components/ui";

export const metadata = { title: "Dashboard", robots: { index: false } };

function ShellFallback() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-paper/95">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-3"><Logo href="/dashboard" /></div>
      </header>
      <PageLoader />
    </div>
  );
}

export default function Layout({ children }: LayoutProps<"/dashboard">) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
