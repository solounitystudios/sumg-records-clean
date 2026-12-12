import type { Metadata } from "next";
import "./globals.css";
import { SITE_ORIGIN } from "@/lib/catalog/verified";
import { Providers } from "./providers";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    template: "%s — SUMG Records",
    default: "SUMG Records — Independent Music Label",
  },
  description:
    "SUMG Records is an independent music label. Explore its artist roster, released music, and creative projects.",
  openGraph: {
    siteName: "SUMG Records",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "SUMG Records — Sound. Vision. Culture.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.svg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-black text-white antialiased"><Providers>{children}</Providers></body>
    </html>
  );
}
