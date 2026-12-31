import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FATEFRAME — Your 2027 Is Waiting",
  description:
    "Face the camera. Meet your 2027. Discover your archetype, your lucky signs, and the year written for you. A cinematic entertainment experience.",
  applicationName: "FATEFRAME",
  keywords: [
    "2027",
    "new year",
    "prediction",
    "fateframe",
    "future",
    "horoscope",
    "year reveal",
  ],
  openGraph: {
    title: "FATEFRAME — Your 2027 Is Waiting",
    description: "Reveal your 2027 in 20 seconds. Share it with everyone.",
    type: "website",
    siteName: "FATEFRAME",
  },
  twitter: {
    card: "summary_large_image",
    title: "FATEFRAME — Your 2027 Is Waiting",
    description: "Reveal your 2027 in 20 seconds.",
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#05030d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap"
        />
      </head>
      <body className="grain cosmic-bg min-h-screen antialiased">
        <div className="stars" aria-hidden />
        {children}
      </body>
    </html>
  );
}
