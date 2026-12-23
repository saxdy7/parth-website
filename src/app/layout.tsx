import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { site, theme } from "@/content";
import { validateContent } from "@/content/validate";
import "./globals.css";

const mona = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mona", display: "swap" });

validateContent();

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, ${site.role.toLowerCase()}`, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.name, url: "/", images: [{ url: site.ogImage, width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", images: [site.ogImage] },
};

export const viewport: Viewport = { themeColor: theme.colors.background, colorScheme: "dark" };

const { colors, radius } = theme;
const variables = {
  "--bg": colors.background,
  "--surface": colors.surface,
  "--text": colors.text,
  "--muted": colors.muted,
  "--accent": colors.accent,
  "--on-accent": colors.onAccent,
  "--paper": colors.paper,
  "--radius": `${radius}px`,
} as CSSProperties;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={mona.variable} style={variables}>
      <body>{children}</body>
    </html>
  );
}
