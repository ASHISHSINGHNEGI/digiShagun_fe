import { Suspense } from "react";
import { PageLoader } from "@/components/ui";
import { WeddingShell } from "@/components/wedding-context";

export default function Layout({ children }: LayoutProps<"/dashboard/w/[id]">) {
  return (
    <Suspense fallback={<PageLoader />}>
      <WeddingShell>{children}</WeddingShell>
    </Suspense>
  );
}
