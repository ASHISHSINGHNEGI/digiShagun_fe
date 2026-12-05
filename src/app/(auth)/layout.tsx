import { Logo } from "@/components/logo";
import { Diya } from "@/components/ui";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col items-center px-4 py-10">
      <Logo />
      <main className="mt-8 w-full max-w-md">
        <div className="ornate rounded-[1.75rem] p-6 shadow-lg sm:p-8">{children}</div>
        <div className="mt-6 flex items-center justify-center gap-2 text-muted">
          <Diya className="size-5 text-gold-500" /> Shagun goes straight to your bank. We never hold money.
        </div>
      </main>
    </div>
  );
}
