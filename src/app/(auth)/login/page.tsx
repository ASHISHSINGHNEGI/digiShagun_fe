import { Suspense } from "react";
import { LoginForm } from "@/components/auth-forms";
import { PageLoader } from "@/components/ui";

export const metadata = { title: "Sign in" };

export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <LoginForm />
    </Suspense>
  );
}
