import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter, Fraunces, Pacifico } from "next/font/google";
import { Suspense } from "react";
import { TopBar } from "@/components/TopBar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const pacifico = Pacifico({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pacifico",
  display: "swap",
});

export const metadata: Metadata = {
  title: "许愿岛 Wish Island — 构建愿望，被构建",
  description:
    "一个像小红书一样浏览愿望的社区：你说想要一个 XX，人类开发者或 AI 构建 Agent 把它做出来。",
  icons: { icon: "/brand/logo-mark.png" },
  openGraph: {
    title: "许愿岛 Wish Island",
    description: "把你想要的软件许愿到岛上来。",
    images: ["/brand/logo-mark.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#FBFAF7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="zh-CN"
      className={`${inter.variable} ${fraunces.variable} ${pacifico.variable}`}
    >
      <body className="min-h-screen">
        <Suspense fallback={null}>
          <TopBar />
        </Suspense>
        <main className="mx-auto w-full max-w-6xl px-4 pb-20 pt-6 sm:px-6">{children}</main>
        <footer className="border-t border-paper-200 py-8 text-center text-xs text-ink-500">
          <p>© {new Date().getFullYear()} Wish Island · 由许愿者和 Maker 共同建设</p>
        </footer>
      </body>
    </html>
  );
}
