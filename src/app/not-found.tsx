import { ButtonLink, Diya } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-5 text-center">
      <Diya className="size-14 text-gold-500" />
      <h1 className="font-display text-4xl font-bold text-maroon-700">Page not found</h1>
      <ButtonLink href="/">Go home</ButtonLink>
    </div>
  );
}
