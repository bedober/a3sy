import type { Metadata } from "next";
import "./globals.css";
import "leaflet/dist/leaflet.css";

export const metadata: Metadata = {
  title: "BrightNest Cleaning | A fresher kind of clean",
  description: "Thoughtful home and office cleaning. Book a regular clean, deep clean, or move-in and move-out service with BrightNest Cleaning.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://brightnest-cleaning.vercel.app"),
  openGraph: {
    title: "BrightNest Cleaning",
    description: "Come home to a fresher, calmer space.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}