import { Suspense } from "react";
import { InviteView } from "@/components/invite-view";
import { PageLoader } from "@/components/ui";

export const metadata = { title: "Family invite", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <InviteView />
    </Suspense>
  );
}
