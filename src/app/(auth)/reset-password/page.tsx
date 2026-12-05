import { Suspense } from "react";
import { ResetForm } from "@/components/auth-forms";
import { PageLoader } from "@/components/ui";

export const metadata = { title: "Reset password" };

export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ResetForm />
    </Suspense>
  );
}
