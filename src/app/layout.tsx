import type { Metadata } from "next";
import SiteNav from "@/app/_components/site-nav";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://dillonl.ai"),
  title: "Dillon Laird",
  description:
    "Dillon Laird, researcher at Anthropic working on vision and multimodal models.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon/favicon.svg" />
        <link rel="shortcut icon" href="/favicon/favicon.svg" />
        <meta name="theme-color" content="#ffffff" />
      </head>
      <body>
        <SiteNav />
        {children}
      </body>
    </html>
  );
}
