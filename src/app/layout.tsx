import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "YoursDreamDecoration | Make Every Moment Magical",
  description:
    "Premium balloon decoration service for birthdays, anniversaries, baby showers, proposals & more in Delhi NCR. Book your dream decoration today!",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-[#fdf8ff] text-slate-900">
        {children}
      </body>
    </html>
  );
}
