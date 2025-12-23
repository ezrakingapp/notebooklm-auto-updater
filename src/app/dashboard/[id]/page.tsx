"use client";

import { SourceManager } from "@/components/SourceManager";
import { ArrowLeft, Play, Settings } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function NotebookDetailPage() {
    const params = useParams();
    const id = params.id as string;

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <Link href="/dashboard" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                    <ArrowLeft size={20} />
                </Link>
                <div className="flex-1">
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-bold text-white font-heading">Research Assistant</h1>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium">Active</span>
                    </div>
                    <p className="text-gray-400 mt-1">Updates hourly • Last checked 2 mins ago</p>
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium flex items-center gap-2 transition-colors">
                        <Settings size={18} />
                        Settings
                    </button>
                    <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium flex items-center gap-2 transition-shadow shadow-lg shadow-indigo-500/20">
                        <Play size={18} />
                        Run Now
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <section>
                        <SourceManager />
                    </section>

                    <section className="bg-gray-900/40 border border-white/5 rounded-xl p-6 backdrop-blur-sm">
                        <h3 className="text-lg font-semibold text-white mb-4">Update Logs</h3>
                        <div className="space-y-2">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex items-center justify-between text-sm p-2 rounded hover:bg-white/5 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${i === 1 ? 'bg-emerald-500' : 'bg-gray-500'}`}></div>
                                        <span className="text-gray-300">Successfully updated 5 sources</span>
                                    </div>
                                    <span className="text-gray-500">2 mins ago</span>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 border border-indigo-500/20 rounded-xl p-6">
                        <h3 className="font-semibold text-indigo-400 mb-2">Notebook Stats</h3>
                        <div className="space-y-4">
                            <div>
                                <div className="text-3xl font-bold text-white">45</div>
                                <div className="text-xs text-indigo-300/60 uppercase tracking-wider font-medium">Total Updates</div>
                            </div>
                            <div>
                                <div className="text-3xl font-bold text-white">12.5MB</div>
                                <div className="text-xs text-indigo-300/60 uppercase tracking-wider font-medium">Data Processed</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
