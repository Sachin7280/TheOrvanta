import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://orvanta.in"
  ),
  title: {
    default: "Orvanta — Full-Stack Agency & Digital Products",
    template: "%s | Orvanta",
  },
  description:
    "Web & App Development, AI Automation, Social Media Management, Video Editing, plus curated courses, e-books, and source code.",
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    title: "Orvanta — Full-Stack Agency & Digital Products",
    description:
      "Web & App Development, AI Automation, Social Media Management, Video Editing, plus curated courses, e-books, and source code.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Orvanta",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://orvanta.in",
    description:
      "Full-stack agency and digital products platform for Web & App Development, AI Automation, Social Media Management, and Video Editing.",
  };

  return (
    <html
      lang="en"
      className={`${sora.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FFFFFF] text-[#1A0B12]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
