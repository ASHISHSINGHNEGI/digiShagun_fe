import { Logo } from "@/components/logo";
import { Diya } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-5 text-center">
      <Diya className="size-14 text-gold-500" />
      <h1 className="font-display text-4xl font-bold text-maroon-700">This wedding page isn&apos;t available</h1>
      <p className="max-w-md text-lg text-muted">
        The link may be mistyped, or the family hasn&apos;t published their page yet. Please check the link they sent you.
      </p>
      <div className="mt-4"><Logo /></div>
    </div>
  );
}
