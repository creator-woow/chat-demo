import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Spoke workshop inbox",
  description:
    "A responsive customer chat for a bike workshop. Frontend demo built with Next.js, React and TypeScript.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#131d19" },
  ],
};

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="en" className={`${hanken.variable} antialiased`}>
    <body>{children}</body>
  </html>
);

export default RootLayout;
