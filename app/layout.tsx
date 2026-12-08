import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sacrament-meetings-orpin-nine.vercel.app"),
  title: {
    default: "Sacrament Meeting Planner",
    template: "%s | Sacrament Meeting Planner",
  },
  description:
    "Plan ward sacrament meeting agendas, manage speakers and musical numbers, and view or print weekly Sunday programs.",
  openGraph: {
    title: "Sacrament Meeting Planner",
    description:
      "Plan ward sacrament meeting agendas, manage speakers and musical numbers, and view or print weekly Sunday programs.",
    url: "https://sacrament-meetings-orpin-nine.vercel.app",
    siteName: "Sacrament Meeting Planner",
    type: "website",
    // Uncomment once you add public/og-image.png (1200x630):
    // images: [
    //   {
    //     url: "/og-image.png",
    //     width: 1200,
    //     height: 630,
    //     alt: "Sacrament Meeting Planner",
    //   },
    // ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}