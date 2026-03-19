import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GitPortfolio — Explore Any GitHub Profile with AI",
  description:
    "Discover developers' GitHub profiles with live stats, AI-powered repo summaries, tech-tag filtering, and conversational AI chat. Like GitMCP.io but richer.",
  keywords: [
    "GitHub portfolio",
    "developer profile explorer",
    "AI GitHub",
    "GitHub stats",
    "repo summarizer",
  ],
  openGraph: {
    title: "GitPortfolio — Explore Any GitHub Profile with AI",
    description:
      "Live GitHub stats + AI repo summaries + conversational profile chat",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
