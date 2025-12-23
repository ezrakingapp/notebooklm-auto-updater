import Link from "next/link";
import { ArrowRight, Lock, RefreshCw, Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-12">
      <div className="space-y-6 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
          </span>
          Use NotebookLM with live data
        </div>
        <h1 className="text-5xl md:text-7xl font-bold font-heading tracking-tight text-white">
          Automate your <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400">NotebookLM Sources</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Connect your Google Sheets and Docs. We automatically convert and update them in your NotebookLM, so your AI always knows the latest facts.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Link href="/dashboard" className="px-8 py-4 bg-white text-gray-950 font-bold rounded-xl hover:bg-gray-100 transition-colors flex items-center justify-center gap-2">
            Get Started <ArrowRight size={20} />
          </Link>
          <Link href="#how-it-works" className="px-8 py-4 bg-white/5 border border-white/10 text-white font-medium rounded-xl hover:bg-white/10 transition-colors">
            How it works
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl text-left">
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
          <div className="w-12 h-12 bg-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-400 mb-4">
            <RefreshCw />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Auto-Sync</h3>
          <p className="text-gray-400">Set a schedule (e.g. hourly) and we'll fetch your latest Google Drive content and update NotebookLM.</p>
        </div>
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
          <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400 mb-4">
            <Zap />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Smart Conversion</h3>
          <p className="text-gray-400">We automatically convert Google Sheets and Docs into optimized PDFs that NotebookLM understands best.</p>
        </div>
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
          <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center text-cyan-400 mb-4">
            <Lock />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Secure & Private</h3>
          <p className="text-gray-400">Your data is processed securely and never stored longer than needed for the update. Private by design.</p>
        </div>
      </div>
    </div>
  );
}
