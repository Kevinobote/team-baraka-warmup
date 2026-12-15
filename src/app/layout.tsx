import type { Metadata } from "next";
import { Hanken_Grotesk, Ojuju } from "next/font/google";

import { OfflineBanner } from "@/components/OfflineBanner";
import "./globals.css";

const body = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });
const display = Ojuju({ variable: "--font-ojuju", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Baraka To-Do",
  description: "Team Baraka warmup: a to-do list app with accounts.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <OfflineBanner />
      </body>
    </html>
  );
}
