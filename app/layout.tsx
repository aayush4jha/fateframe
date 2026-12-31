import type { Metadata, Viewport } from "next";
import "./globals.css";
import { siteUrl } from "@/lib/site";

const SITE = siteUrl();
const TITLE = "FATEFRAME — Your 2027 Is Waiting";
const DESCRIPTION =
  "Face the camera. Meet your 2027. Discover your archetype in 20 seconds and share your reveal everywhere. No sign-up, no wait.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: TITLE,
    template: "%s · FATEFRAME",
  },
  description: DESCRIPTION,
  applicationName: "FATEFRAME",
  generator: "FATEFRAME",
  keywords: [
    "FATEFRAME",
    "2027",
    "new year 2027",
    "year prediction",
    "personality archetype",
    "viral",
    "selfie",
    "horoscope 2027",
    "future reveal",
    "destiny",
    "share poster",
    "Instagram story",
  ],
  authors: [{ name: "FATEFRAME" }],
  creator: "FATEFRAME",
  publisher: "FATEFRAME",
  category: "entertainment",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "FATEFRAME",
    title: TITLE,
    description: DESCRIPTION,
    url: SITE,
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "FATEFRAME — Your 2027 Is Waiting",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/opengraph-image"],
    site: "@fateframe",
    creator: "@fateframe",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  // icon.tsx / apple-icon.tsx / manifest.ts in app/ are auto-detected by
  // Next.js and injected into <head> — no manual icons/manifest entries needed.
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#05030d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

// Structured data: no ratings / reviews unless they are real. Google flags
// fabricated aggregateRating as spam and can drop the whole result.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "FATEFRAME",
  description: DESCRIPTION,
  url: SITE,
  applicationCategory: "EntertainmentApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript. Requires HTML5.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  isAccessibleForFree: true,
  inLanguage: "en",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://ipapi.co" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="grain cosmic-bg min-h-screen antialiased">
        <div className="stars" aria-hidden />
        {children}
      </body>
    </html>
  );
}
