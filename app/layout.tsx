import type React from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "vietnamese"], display: "swap" });
const sora = Sora({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Pi App Hub",
  description:
    "Explore a collection of apps and experiences created for the Pi Network community.",
  applicationName: "Pi App Hub",
};

export const viewport: Viewport = {
  themeColor: "#f6f7fb",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={sora.variable}>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
