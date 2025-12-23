"use client";

import { Save, Shield, Key, ChevronRight, HelpCircle } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export default function SettingsPage() {
    const [showTutorial, setShowTutorial] = useState(false);

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
            <div>
                <h1 className="text-3xl font-bold text-white font-heading">Settings</h1>
                <p className="text-gray-400 mt-1">Manage your automation connections</p>
            </div>

            <div className="space-y-6">
                {/* NotebookLM Session */}
                <section className="bg-gray-900/40 border border-white/5 rounded-xl p-6 backdrop-blur-sm">
                    <div className="flex items-start justify-between mb-6">
                        <div>
                            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                                <Key size={20} className="text-indigo-400" />
                                NotebookLM Connection
                            </h3>
                            <p className="text-gray-400 text-sm mt-1 max-w-2xl">
                                To allow the browser agent to access your Notebooks securely, we need your session cookie.
                                This allows us to automate updates without needing your Google Password or 2FA.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {/* Tutorial Toggle */}
                        <button
                            onClick={() => setShowTutorial(!showTutorial)}
                            className="w-full text-left bg-indigo-500/10 border border-indigo-500/20 rounded-lg p-4 flex items-center gap-4 hover:bg-indigo-500/20 transition-colors group"
                        >
                            <div className="bg-indigo-500/20 p-2 rounded-full text-indigo-400 group-hover:scale-110 transition-transform">
                                <HelpCircle size={20} />
                            </div>
                            <div className="flex-1">
                                <h4 className="text-indigo-300 font-medium">How to find your cookie</h4>
                                <p className="text-indigo-300/60 text-xs">Click to show step-by-step instructions with images</p>
                            </div>
                            <ChevronRight size={20} className={`text-indigo-400 transition-transform ${showTutorial ? 'rotate-90' : ''}`} />
                        </button>

                        {showTutorial && (
                            <div className="bg-black/40 rounded-lg border border-white/5 p-6 space-y-4 animate-in fade-in slide-in-from-top-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                                    <div className="space-y-4 text-sm text-gray-300">
                                        <div className="flex gap-3">
                                            <span className="flex-none w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">1</span>
                                            <p>Open <a href="https://notebooklm.google.com" target="_blank" className="text-blue-400 hover:underline">notebooklm.google.com</a> and sign in.</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="flex-none w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">2</span>
                                            <p>Right-click anywhere and select <strong>Inspect</strong> (or press F12).</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="flex-none w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">3</span>
                                            <p>Go to the <strong>Application</strong> tab (you might need to click the <code>&gt;&gt;</code> icon).</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="flex-none w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">4</span>
                                            <p>Expand <strong>Cookies</strong> in the sidebar and click the NotebookLM domain.</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="flex-none w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">5</span>
                                            <p>Find <code>__Secure-1PSID</code>, copy its <strong>Value</strong>, and paste it below.</p>
                                        </div>
                                    </div>
                                    <div className="relative aspect-video bg-gray-900 rounded-lg border border-white/10 overflow-hidden shadow-2xl">
                                        <Image
                                            src="/cookie-tutorial.png"
                                            alt="Tutorial showing DevTools"
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                __Secure-1PSID Cookie Value
                            </label>
                            <div className="relative">
                                <input
                                    type="password"
                                    placeholder="Paste the long string here..."
                                    className="w-full bg-gray-950 border border-white/10 rounded-lg py-3 px-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                                />
                                <div className="absolute inset-y-0 right-3 flex items-center">
                                    <span className="text-xs text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded hidden">Valid</span>
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                                <Shield size={12} /> Encrypted at rest. Never shared.
                            </p>
                        </div>
                        <button className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors border border-white/5">
                            <Save size={18} />
                            Save Cookie
                        </button>
                    </div>
                </section>

                {/* Security & Plan */}
                <section className="bg-gray-900/40 border border-white/5 rounded-xl p-6 backdrop-blur-sm">
                    <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                        <Shield size={20} className="text-emerald-400" />
                        Security & Plan
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-lg bg-white/5 border border-white/5">
                            <span className="text-gray-400 text-sm">Target Account</span>
                            <div className="text-white font-medium">user@example.com</div>
                            <div className="mt-2 text-xs text-emerald-400 bg-emerald-500/10 inline-block px-2 py-0.5 rounded border border-emerald-500/20">
                                Connected via Google OAuth
                            </div>
                        </div>
                        <div className="p-4 rounded-lg bg-white/5 border border-white/5 flex flex-col justify-between">
                            <div>
                                <span className="text-gray-400 text-sm">Current Plan</span>
                                <div className="text-white font-medium">Free Tier</div>
                            </div>
                            <button className="text-indigo-400 text-sm font-medium hover:text-indigo-300 text-left mt-2">
                                Upgrade for more notebooks &rarr;
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
