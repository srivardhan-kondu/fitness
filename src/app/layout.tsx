import type { Metadata, Viewport } from "next";
import { Anton, Poppins } from "next/font/google";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-anton",
});

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-poppins",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Fitness Charii — Online strength & lifestyle coach",
    template: "%s · Fitness Charii",
  },
  description:
    "Not just another trainer. Personalised strength, fat loss and nutrition coaching built around your body, your schedule and your history — not a template.",
  openGraph: {
    title: "Fitness Charii — Online strength & lifestyle coach",
    description:
      "Personalised strength, fat loss and nutrition coaching built around your body — not a template.",
    url: siteUrl,
    siteName: "Fitness Charii",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#070706",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${poppins.variable}`}>
      <body>{children}</body>
    </html>
  );
}
