
import type { Metadata } from "next";
import { Geist, Marcellus, Pinyon_Script } from "next/font/google";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Brand fonts, chosen to match the business card.
const marcellus = Marcellus({
  variable: "--font-marcellus",
  weight: "400",
  subsets: ["latin"],
});

const pinyonScript = Pinyon_Script({
  variable: "--font-pinyon",
  weight: "400",
  subsets: ["latin"],
});

const title = "Evelyn Rush Solutions | Professional Cleaning Services";
const description =
  "Residential cleaning, organization, laundry and ironing, and packing and unpacking from Evelyn Rush Solutions in the Minneapolis–St. Paul area. Request information online.";

// Search results and link previews (FR-06, #104). metadataBase turns the
// relative addresses below into full ones on the site's official address.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title,
  description,
  openGraph: {
    type: "website",
    siteName: "Evelyn Rush Solutions",
    title,
    description,
    url: "/",
    locale: "en_US",
    images: [
      {
        url: "/hero-background.webp",
        width: 1774,
        height: 887,
        alt: "Evelyn Rush Solutions cleaning services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/hero-background.webp"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${marcellus.variable} ${pinyonScript.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
