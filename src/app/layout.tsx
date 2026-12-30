import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Syne } from "next/font/google";
import { ClientShell } from "@/components/ui/ClientShell";
import { getSiteUrl } from "@/lib/siteUrl";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const siteTitle = "Hayican — Fullstack Web & Mobile · Frontend Specialist";
const siteDescription =
  "Portfolio of Hayican, a software developer delivering fullstack web and mobile products with a frontend specialty. Selected work, capabilities, and contact.";
const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "%s · Hayican",
  },
  description: siteDescription,
  authors: [{ name: "Hayican" }],
  creator: "Hayican",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Hayican",
    title: siteTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#F7FAFC",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[var(--bg-base)] font-sans text-[var(--text-primary)] antialiased">
        <ClientShell />
        {children}
      </body>
    </html>
  );
}
