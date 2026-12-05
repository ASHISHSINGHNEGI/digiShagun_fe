import { Suspense } from "react";
import { SignupForm } from "@/components/auth-forms";
import { PageLoader } from "@/components/ui";

export const metadata = { title: "Create account" };

export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <SignupForm />
    </Suspense>
  );
}
