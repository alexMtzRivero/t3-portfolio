import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "../styles/globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.alex-mtz.dev"),
  title: "Alejandro Martínez · Senior Software Engineer",
  description:
    "Senior Software Engineer at Platzi building agentic systems. Former CTO & co-founder of Tavaro.",
  keywords: ["portfolio", "software engineer", "agentic systems", "AI", "full-stack", "Platzi", "Tavaro"],
  authors: [{ name: "Alejandro Martínez" }],
  creator: "Alejandro Martínez",
  alternates: { types: { "text/plain": "/llms.txt" } },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.alex-mtz.dev",
    title: "Alejandro Martínez · Senior Software Engineer",
    description:
      "Senior Software Engineer at Platzi building agentic systems. Former CTO & co-founder of Tavaro.",
    siteName: "alex-mtz.dev",
  },
  twitter: {
    card: "summary_large_image",
    title: "Alejandro Martínez · Senior Software Engineer",
    description:
      "Senior Software Engineer at Platzi building agentic systems. Former CTO & co-founder of Tavaro.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className={`${inter.variable} font-sans`}>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Fonts for the v2 home page: each job section uses its company's typeface. */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Manrope:wght@300;400;700&family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Ubuntu:wght@300;400;500;700&family=JetBrains+Mono:wght@400;500;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&display=swap"
        />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}