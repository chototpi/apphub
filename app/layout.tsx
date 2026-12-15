import type React from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import { AppWrapper } from "@/components/app-wrapper";
import { HubShell } from "@/components/hub/shell";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const _inter = Inter({ subsets: ["latin", "vietnamese"], display: "swap" });
const _sora = Sora({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Pi App Hub",
  description:
    "Discover, rate and review apps and DApps built for the Pi Network ecosystem. Submit your own app and grow with the community.",
    generator: 'v0.app'
};

export const viewport: Viewport = {
  themeColor: "#f5f6f9",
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
    <html lang="en" className="bg-background">
      <body>
        <AppWrapper>
          <HubShell>{children}</HubShell>
        </AppWrapper>
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
