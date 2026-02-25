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
  title: "Flappy Meme — Customizable Flappy Bird Clone",
  description:
    "A customizable Flappy Bird clone template. Fork, swap the character to any meme, and deploy your own version in minutes!",
  keywords: ["flappy bird", "meme game", "browser game", "next.js game"],
  openGraph: {
    title: "Flappy Meme",
    description: "Can you beat my score? Play Flappy Meme!",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}