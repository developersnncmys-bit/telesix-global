import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Telesix Global — AI-first customer support",
  description:
    "Telesix Global runs customer support for brands worldwide, around the clock, with AI and trained people working as one team.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
