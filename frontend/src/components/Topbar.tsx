"use client";

import { Search, Plus } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function Topbar() {
    const setNewMeetingModalOpen = useUIStore((state) => state.setNewMeetingModalOpen);
    const router = useRouter();
    const searchParams = useSearchParams();
    
    const [searchVal, setSearchVal] = useState("");

    // Sync input value with URL search param
    useEffect(() => {
        setSearchVal(searchParams.get("q") || "");
    }, [searchParams]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setSearchVal(val);
        
        const params = new URLSearchParams(window.location.search);
        if (val) {
            params.set("q", val);
        } else {
            params.delete("q");
        }
        // Push the query update to route
        router.push(`/?${params.toString()}`);
    };

    return (
        <header className="h-16 border-b border-gray-200 bg-white flex items-center justify-between px-8 relative z-10 shrink-0">
            {/* Left: Section Indicator */}
            <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-800 text-sm md:text-base">Home</span>
            </div>

            {/* Center: Global Search (Identical to screenshot) */}
            <div className="flex-1 max-w-xl mx-8">
                <div className="relative flex items-center">
                    <Search className="absolute left-3 text-gray-400" size={16} />
                    <input 
                        type="text" 
                        placeholder="Search or ask anything across your meetings..." 
                        value={searchVal}
                        onChange={handleSearchChange}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-32 py-2 text-xs focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-gray-800 placeholder:text-gray-400 transition-all shadow-sm"
                    />
                    {/* Ctrl+K and Beta Tags inside the search field */}
                    <div className="absolute right-2 flex items-center gap-1.5 select-none pointer-events-none">
                        <span className="text-[10px] text-gray-400 font-mono bg-white border border-gray-200 px-1 py-0.5 rounded shadow-sm">Ctrl + K</span>
                        <span className="text-[9px] font-bold bg-[#7a5af8]/10 text-brand px-1.5 py-0.5 rounded">Beta</span>
                        <span className="text-[9px] font-medium text-gray-500">@AskFred</span>
                    </div>
                </div>
            </div>
            
            {/* Right: Quick invite & profiles */}
            <div className="flex items-center gap-4">
                {/* Invites Avatars from topbar */}
                <div className="hidden md:flex items-center gap-2 bg-[#7a5af8]/10 hover:bg-[#7a5af8]/15 px-3 py-1.5 rounded-lg border border-brand/20 transition-all cursor-pointer">
                    <div className="flex items-center -space-x-1.5">
                        <div className="w-5 h-5 rounded-full bg-blue-500 border border-white flex items-center justify-center text-[7px] font-bold text-white">S</div>
                        <div className="w-5 h-5 rounded-full bg-pink-500 border border-white flex items-center justify-center text-[7px] font-bold text-white">A</div>
                        <div className="w-5 h-5 rounded-full bg-green-500 border border-white flex items-center justify-center text-[7px] font-bold text-white">D</div>
                        <div className="w-5 h-5 rounded-full bg-brand border border-white flex items-center justify-center text-[7px] font-semibold text-white">+145</div>
                    </div>
                    <span className="text-xs text-brand font-semibold">Invite Coworkers</span>
                </div>

                {/* Quick Add Button */}
                <button 
                    onClick={() => setNewMeetingModalOpen(true)}
                    className="p-2 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors cursor-pointer"
                    title="Upload transcript"
                >
                    <Plus size={16} />
                </button>

                {/* Profile picture — matches Sidebar user avatar */}
                <div className="w-8 h-8 rounded-full bg-[#2d1b69] border-2 border-[#7a5af8]/40 flex items-center justify-center text-sm font-bold text-white cursor-pointer hover:ring-2 hover:ring-[#7a5af8]/50 transition-all shadow-sm">
                    N
                </div>
            </div>
        </header>
    );
}
