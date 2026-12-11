import type { Metadata, Viewport } from "next";
import { Playfair, Poppins, Red_Hat_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui";
import { ServiceWorker } from "@/components/service-worker";
import { APP_URL } from "@/lib/site";
import "./globals.css";

const playfair = Playfair({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const redHatMono = Red_Hat_Mono({
  variable: "--font-red-hat-mono",
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "DigiShagun — Digital Shagun & Cash Ledger for Indian Weddings",
    template: "%s · DigiShagun",
  },
  description:
    "A wedding page your guests will love, direct UPI Shagun straight to your bank, and one private family ledger for both digital blessings and cash envelopes.",
  applicationName: "DigiShagun",
  appleWebApp: { capable: true, title: "DigiShagun", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#5B0211",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${playfair.variable} ${poppins.variable} ${redHatMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-parchment text-light-on-surface font-body antialiased">
        <ToastProvider>{children}</ToastProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
