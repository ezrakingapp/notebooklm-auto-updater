import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Providers } from "@/components/Providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "NotebookLM Auto-Updater",
  description: "Automate your research sources",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${outfit.variable} font-sans bg-gray-950 text-gray-100 min-h-screen selection:bg-indigo-500/30`}>
        <Providers>
          <div className="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none z-50"></div>
          <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none"></div>

          <nav className="border-b border-white/5 backdrop-blur-md sticky top-0 z-40 bg-gray-950/50">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
              <Link href="/" className="text-xl font-bold font-heading bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                AutoNote
              </Link>
              <div className="flex gap-6 text-sm font-medium text-gray-400">
                <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
                <Link href="/settings" className="hover:text-white transition-colors">Settings</Link>
              </div>
            </div>
          </nav>

          <main className="max-w-7xl mx-auto px-6 py-8 relative z-10">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
