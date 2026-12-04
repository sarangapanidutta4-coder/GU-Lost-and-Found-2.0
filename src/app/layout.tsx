import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { SITE } from "@/lib/constants";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap", weight: ["600", "700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "GU Lost & Found 2.0 | Gauhati University", template: "%s | GU Lost & Found 2.0" },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: ["Gauhati University", "lost and found", "GU", "Guwahati", "campus", "lost items", "found items"],
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: "GU Lost & Found 2.0 | Gauhati University",
    description: SITE.description,
    locale: "en_IN",
    images: ["/gu-lost-found-logo.png"],
  },
  twitter: { card: "summary_large_image", title: "GU Lost & Found 2.0 | Gauhati University", description: SITE.description, images: ["/gu-lost-found-logo.png"] },
  icons: { icon: "/gu-lost-found-logo.png", apple: "/gu-lost-found-logo.png" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0f2744", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <a href="#main" className="sr-only z-[200] rounded-lg bg-white px-4 py-2 font-semibold text-navy-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
