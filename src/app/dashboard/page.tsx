import { Plus } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
    // Mock data for now
    const notebooks = [
        { id: "1", name: "Research Assistant", lastUpdated: "2 mins ago", status: "Active" },
        { id: "2", name: "Q4 Financials", lastUpdated: "1 hour ago", status: "Active" },
        { id: "3", name: "Competitor Analysis", lastUpdated: "1 day ago", status: "Paused" },
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white font-heading">Your Notebooks</h1>
                    <p className="text-gray-400 mt-1">Manage your automated update schedules</p>
                </div>
                <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20">
                    <Plus size={18} />
                    Add Notebook
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {notebooks.map((nb) => (
                    <div key={nb.id} className="group relative bg-gray-900/40 border border-white/5 rounded-xl p-6 hover:border-indigo-500/50 transition-all hover:bg-gray-800/40 backdrop-blur-sm">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>

                        <div className="flex justify-between items-start mb-4 relative">
                            <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded-full border ${nb.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}`}>
                                {nb.status}
                            </span>
                        </div>

                        <h3 className="text-xl font-semibold text-white mb-2 relative">{nb.name}</h3>

                        <div className="space-y-2 text-sm text-gray-400 relative">
                            <div className="flex justify-between">
                                <span>Last Updated:</span>
                                <span className="text-gray-200">{nb.lastUpdated}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Sources:</span>
                                <span className="text-gray-200">4 Docs, 1 Sheet</span>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-white/5 flex gap-2 relative">
                            <Link href={`/dashboard/${nb.id}`} className="flex-1 bg-white/5 hover:bg-white/10 text-center py-2 rounded-lg text-sm font-medium transition-colors">
                                Manage
                            </Link>
                            <button className="px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path></svg>
                            </button>
                        </div>
                    </div>
                ))}

                {/* Empty State / Add New Placeholder */}
                <button className="group border border-dashed border-white/10 rounded-xl p-6 flex flex-col items-center justify-center gap-4 hover:bg-white/5 hover:border-white/20 transition-all text-gray-500 hover:text-gray-300">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Plus size={24} />
                    </div>
                    <span className="font-medium">Connect New Notebook</span>
                </button>
            </div>
        </div>
    );
}
