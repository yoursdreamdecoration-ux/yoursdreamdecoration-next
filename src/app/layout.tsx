import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://yoursdreamdecoration-next.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "YoursDreamDecoration | Balloon Decoration in Delhi NCR",
    template: "%s | YoursDreamDecoration",
  },
  description:
    "Premium balloon decoration service for birthdays, anniversaries, baby showers, romantic proposals, cabana tents & weddings across Delhi, Noida, Gurgaon, Ghaziabad & Faridabad. Same-day setup available! Call +91-9654861504.",
  keywords: [
    "balloon decoration Delhi NCR",
    "birthday decoration Delhi",
    "anniversary decoration Noida",
    "baby shower decoration Gurgaon",
    "romantic room decoration",
    "cabana canopy setup",
    "proposal decoration",
    "same day balloon decoration",
    "YoursDreamDecoration",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "YoursDreamDecoration",
    title: "YoursDreamDecoration | Make Every Moment Magical",
    description:
      "250+ curated balloon decoration packages across Delhi NCR. Book same-day setups for birthdays, anniversaries, baby showers & proposals.",
    images: [{ url: "/uploads/banners/hero_banner.png", width: 1200, height: 630, alt: "YoursDreamDecoration" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "YoursDreamDecoration | Balloon Decoration Delhi NCR",
    description:
      "Premium balloon & surprise decoration setups across Delhi, Noida, Gurgaon, Ghaziabad & Faridabad. Call +91-9654861504.",
    images: ["/uploads/banners/hero_banner.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#business`,
      name: "YoursDreamDecoration",
      url: SITE_URL,
      image: `${SITE_URL}/uploads/banners/hero_banner.png`,
      telephone: "+91-9654861504",
      priceRange: "₹1,000 - ₹15,000",
      areaServed: ["Delhi", "Noida", "Greater Noida", "Gurgaon", "Gurugram", "Ghaziabad", "Faridabad"],
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.9",
        reviewCount: "250",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Do you provide same-day balloon decoration in Delhi NCR?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes, YoursDreamDecoration provides express same-day balloon decoration within 2 to 3 hours across Delhi, Noida, Gurgaon, Ghaziabad, and Faridabad.",
          },
        },
        {
          "@type": "Question",
          name: "How much advance payment is required to book a decoration?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Only a nominal token advance of ₹300 to ₹500 is required to confirm your slot. The remaining balance is payable after setup completion.",
          },
        },
        {
          "@type": "Question",
          name: "Can I reschedule my booking or customize balloon colors?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes! Free rescheduling is available up to 24 hours before your event slot, and you can choose pastel, metallic, chrome, or matte balloon colors at no extra cost.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-[#fdf8ff] text-slate-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        {children}
      </body>
    </html>
  );
}
