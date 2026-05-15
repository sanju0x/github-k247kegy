import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "ShopNest — Your Premium Marketplace",
  description: "Discover quality products across all categories. Premium shopping experience with fast delivery and excellent customer service.",
  keywords: ["ecommerce", "shopping", "marketplace", "online store"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAFAFA",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} bg-background`}>
      <body className="min-h-screen bg-background text-foreground antialiased font-sans">{children}</body>
    </html>
  );
}
