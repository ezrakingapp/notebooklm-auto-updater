"use client";

import { FileText, Link as LinkIcon, Plus, Trash2, FileSpreadsheet, File, Globe, Layers } from "lucide-react";
import { useState } from "react";
import { clsx } from "clsx";

type Source = {
    id: string;
    url: string; // Used as Name for external sources
    type: "DOC" | "SHEET" | "EXCEL" | "WORD" | "WEB" | "EXTERNAL";
    isExternal?: boolean;
};

type Provider = "ALL" | "GOOGLE" | "MICROSOFT" | "WEB";

export function SourceManager() {
    const [sources, setSources] = useState<Source[]>([
        { id: "1", url: "https://docs.google.com/document/d/123...", type: "DOC" },
        { id: "2", url: "https://docs.google.com/spreadsheets/d/abc...", type: "SHEET" },
        { id: "3", url: "Manual Upload.pdf", type: "EXTERNAL", isExternal: true }
    ]);
    const [newUrl, setNewUrl] = useState("");
    const [provider, setProvider] = useState<Provider>("ALL");

    const addSource = () => {
        if (!newUrl) return;
        let type: Source["type"] = "DOC";

        if (provider === "GOOGLE") {
            type = newUrl.includes("spreadsheets") ? "SHEET" : "DOC";
        } else if (provider === "MICROSOFT") {
            if (newUrl.includes("xlsx") || newUrl.includes("xls") || newUrl.includes("excel")) {
                type = "EXCEL";
            } else {
                type = "WORD";
            }
        } else if (provider === "WEB") {
            type = "WEB";
        } else {
            return;
        }

        setSources([...sources, { id: Math.random().toString(), url: newUrl, type }]);
        setNewUrl("");
    };

    const getIcon = (source: Source) => {
        if (source.isExternal) return <Layers size={18} className="text-gray-500 shrink-0" />;

        switch (source.type) {
            case "SHEET": return <FileSpreadsheet size={18} className="text-emerald-400 shrink-0" />;
            case "EXCEL": return <FileSpreadsheet size={18} className="text-green-500 shrink-0" />;
            case "DOC": return <FileText size={18} className="text-blue-400 shrink-0" />;
            case "WORD": return <FileText size={18} className="text-blue-600 shrink-0" />;
            case "WEB": return <Globe size={18} className="text-purple-400 shrink-0" />;
            case "EXTERNAL": return <Layers size={18} className="text-gray-500 shrink-0" />;
            default: return <File size={18} className="text-gray-400 shrink-0" />;
        }
    };

    // Filter Logic
    const filteredSources = sources.filter(s => {
        if (provider === "ALL") return true;
        if (provider === "GOOGLE") return s.type === "DOC" || s.type === "SHEET";
        if (provider === "MICROSOFT") return s.type === "EXCEL" || s.type === "WORD";
        if (provider === "WEB") return s.type === "WEB";
        return true;
    });

    const getPlaceholder = () => {
        switch (provider) {
            case "GOOGLE": return "Paste Google Doc or Sheet URL...";
            case "MICROSOFT": return "Paste OneDrive Share Link or ID...";
            case "WEB": return "Paste Website URL...";
            default: return "";
        }
    };

    return (
        <div className="bg-gray-900/40 border border-white/5 rounded-xl p-6 backdrop-blur-sm">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <LinkIcon size={20} className="text-indigo-400" />
                Sources
            </h3>

            <div className="flex gap-4 mb-4 border-b border-white/10 pb-4 overflow-x-auto">
                <button
                    onClick={() => setProvider("ALL")}
                    className={clsx(
                        "text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap",
                        provider === "ALL" ? "text-white" : "text-gray-500 hover:text-gray-300"
                    )}
                >
                    <Layers size={14} />
                    All Sources
                </button>
                <button
                    onClick={() => setProvider("GOOGLE")}
                    className={clsx(
                        "text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap",
                        provider === "GOOGLE" ? "text-white" : "text-gray-500 hover:text-gray-300"
                    )}
                >
                    Google Drive
                </button>
                <button
                    onClick={() => setProvider("MICROSOFT")}
                    className={clsx(
                        "text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap",
                        provider === "MICROSOFT" ? "text-white" : "text-gray-500 hover:text-gray-300"
                    )}
                >
                    Microsoft OneDrive
                </button>
                <button
                    onClick={() => setProvider("WEB")}
                    className={clsx(
                        "text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap",
                        provider === "WEB" ? "text-white" : "text-gray-500 hover:text-gray-300"
                    )}
                >
                    Web Crawler
                </button>
            </div>

            <div className="space-y-3 mb-6">
                {filteredSources.map((source) => (
                    <div key={source.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5 group hover:border-indigo-500/30 transition-colors">
                        <div className="flex items-center gap-3 overflow-hidden">
                            {getIcon(source)}
                            <span className={clsx("text-sm truncate font-mono", source.isExternal ? "text-gray-500 italic" : "text-gray-300")}>
                                {source.url}
                            </span>
                            <span className="text-xs text-gray-600 border border-white/10 px-1.5 py-0.5 rounded ml-2">{source.type}</span>
                        </div>
                        {!source.isExternal && (
                            <button
                                onClick={() => setSources(sources.filter(s => s.id !== source.id))}
                                className="text-gray-500 hover:text-red-400 p-2 transition-colors opacity-0 group-hover:opacity-100"
                            >
                                <Trash2 size={16} />
                            </button>
                        )}
                        {source.isExternal && (
                            <span className="text-xs text-gray-700 px-2">Synced</span>
                        )}
                    </div>
                ))}
                {filteredSources.length === 0 && (
                    <div className="text-center py-8 text-gray-500 text-sm border-2 border-dashed border-white/5 rounded-lg">
                        {provider === "ALL" ? "No sources added yet." : `No ${provider.toLowerCase()} sources found.`}
                    </div>
                )}
            </div>

            {provider !== "ALL" && (
                <div className="flex gap-2 animate-in fade-in slide-in-from-bottom-2">
                    <div className="relative flex-1">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                            <Plus size={16} />
                        </div>
                        <input
                            type="text"
                            className="w-full bg-gray-950 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                            placeholder={getPlaceholder()}
                            value={newUrl}
                            onChange={(e) => setNewUrl(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addSource()}
                        />
                    </div>
                    <button
                        onClick={addSource}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!newUrl}
                    >
                        Add
                    </button>
                </div>
            )}
        </div>
    );
}
