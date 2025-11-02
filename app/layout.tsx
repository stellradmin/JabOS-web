import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "JabOS – Boxing Gym CRM",
    template: "%s | JabOS",
  },
  description:
    "JabOS is the all-in-one CRM platform built for boxing gyms. Manage classes, members, workouts, payments, and growth in one place.",
  keywords: [
    "Boxing gym software",
    "Gym CRM",
    "Class scheduling",
    "Boxing workouts",
    "Stripe subscriptions",
  ],
  metadataBase: new URL("https://jabos.app"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-background text-foreground antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
