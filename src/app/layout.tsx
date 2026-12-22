import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono, Syne } from "next/font/google";
import { profile } from "@/data/portfolio";
import "./globals.css";

const syne = Syne({ subsets: ["latin"], variable: "--font-syne" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  title: `${profile.name}, ${profile.role}`,
  description: profile.statement,
};

export const viewport: Viewport = { themeColor: "#050505" };

// Applied before first paint so a saved light theme never flashes dark.
const themeScript = `try{if(localStorage.theme==="light")document.documentElement.dataset.theme="light"}catch{}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${syne.variable} ${geist.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
