import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HackMate - Find Your Perfect Hackathon Team",
  description:
    "Discover hackathons, connect with talented developers, and build amazing projects together. AI-powered teammate matching for hackathon success.",
  keywords: [
    "hackathon",
    "team matching",
    "developers",
    "AI matching",
    "coding events",
    "tech events",
  ],
  authors: [{ name: "HackMate Team" }],
  creator: "HackMate",
  publisher: "HackMate",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "HackMate - Find Your Perfect Hackathon Team",
    description:
      "AI-powered teammate matching for hackathons. Discover events, connect with developers, and build amazing projects.",
    siteName: "HackMate",
  },
  twitter: {
    card: "summary_large_image",
    title: "HackMate - Find Your Perfect Hackathon Team",
    description: "AI-powered teammate matching for hackathons",
    creator: "@hackmate",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        {children}
        <Analytics />
        <SpeedInsights />

        <script
          type="module"
          async
          src="https://static.rocket.new/rocket-web.js?_cfg=https%3A%2F%2Fhackmate1842back.builtwithrocket.new&_be=https%3A%2F%2Fappanalytics.rocket.new&_v=0.1.18"
        />
        <script type="module" defer src="https://static.rocket.new/rocket-shot.js?v=0.0.2" />
      </body>
    </html>
  );
}
