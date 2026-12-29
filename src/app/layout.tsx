import type { Metadata, Viewport } from "next";
import { Chivo } from "next/font/google";
import "./globals.css";

const chivo = Chivo({ variable: "--font-chivo", subsets: ["latin"], weight: ["400", "500"] });

const title = "Stay or Lease: Calgary short-term rental calculator";
const description =
  "See whether a short-term rental beats a long-term tenant for your Calgary property, after City licence fees, costs and local rules.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", locale: "en_CA" },
};
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0d14" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-CA" className={`${chivo.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
