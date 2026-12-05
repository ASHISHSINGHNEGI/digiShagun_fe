import { Suspense } from "react";
import { ForgotForm } from "@/components/auth-forms";
import { PageLoader } from "@/components/ui";

export const metadata = { title: "Forgot password" };

export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ForgotForm />
    </Suspense>
  );
}
