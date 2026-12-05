import type { Metadata } from "next";
import {
  Instrument_Sans,
  Spline_Sans_Mono,
  Wix_Madefor_Display,
} from "next/font/google";
import "./globals.css";

const wixDisplay = Wix_Madefor_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-wix-display",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const splineMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-spline-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "lucky99 Admin | Operations Suite",
  description:
    "lucky99 Operations Suite — Admin portal for lucky draw schedules, prize pools, and payout audits.",
  openGraph: {
    title: "lucky99 Admin | Operations Suite",
    description:
      "lucky99 Operations Suite — Admin portal for lucky draw schedules, prize pools, and payout audits.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${wixDisplay.variable} ${instrumentSans.variable} ${splineMono.variable}`}
    >
      <body className="bg-surface text-on-surface font-body antialiased relative overflow-x-hidden min-h-screen">
        {children}
      </body>
    </html>
  );
}
