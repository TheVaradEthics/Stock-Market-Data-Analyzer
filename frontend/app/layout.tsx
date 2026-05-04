import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stock Market Data Analyzer",
  description: "Professional stock market analysis dashboard"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}