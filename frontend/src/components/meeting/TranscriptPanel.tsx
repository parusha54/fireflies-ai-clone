"use client";

import { useEffect, useRef } from "react";
import { useMediaStore } from "@/store/useMediaStore";
import { Activity } from "lucide-react";
import { TranscriptSegment } from "./types";

interface TranscriptPanelProps {
    transcriptSegments: TranscriptSegment[];
    searchQuery: string;
    selectedTopic: string | null;
    rightWidth: number;
}

export default function TranscriptPanel({
    transcriptSegments,
    searchQuery,
    selectedTopic,
    rightWidth
}: TranscriptPanelProps) {
    const { currentTime, seek } = useMediaStore();
    const transcriptContainerRef = useRef<HTMLDivElement>(null);

    // Format time (e.g. 75 -> "01:15")
    const formatTime = (time: number) => {
        if (isNaN(time)) return "00:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    };

    // Auto-scroll transcript segment into view when current time changes
    useEffect(() => {
        const activeEl = transcriptContainerRef.current?.querySelector(".active-segment");
        if (activeEl) {
            activeEl.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        }
    }, [currentTime]);

    const highlightText = (text: string, search: string) => {
        if (!search.trim()) return text;
        const escapedSearch = search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const parts = text.split(new RegExp(`(${escapedSearch})`, 'gi'));
        return (
            <span>
                {parts.map((part, i) => 
                    part.toLowerCase() === search.toLowerCase() ? (
                        <mark key={i} className="bg-[#7a5af8]/20 text-[#7a5af8] px-0.5 rounded font-medium">{part}</mark>
                    ) : part
                )}
            </span>
        );
    };

    return (
        <div 
            style={{ width: `${rightWidth}px` }}
            className="bg-surface flex flex-col overflow-hidden shrink-0"
        >
            <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                    <Activity size={16} className="text-brand" /> Transcript
                </h3>
            </div>

            <div 
                ref={transcriptContainerRef}
                className="flex-1 overflow-y-auto p-6 space-y-6"
            >
                {transcriptSegments?.map((seg) => {
                    const isCurrent = currentTime >= seg.start_time && currentTime <= seg.end_time;
                    const matchesSearch = searchQuery === "" || seg.text.toLowerCase().includes(searchQuery.toLowerCase());
                    const matchesTopic = selectedTopic === null || seg.text.toLowerCase().includes(selectedTopic.toLowerCase());
                    
                    if (!matchesSearch || !matchesTopic) return null;

                    return (
                        <div 
                            key={seg.id}
                            onClick={() => seek(seg.start_time)}
                            className={`p-3.5 rounded-xl border transition-all cursor-pointer ${isCurrent ? 'bg-brand/10 border-brand/50 shadow-[0_0_15px_rgba(122,90,248,0.1)] active-segment' : 'bg-slate-50 border-transparent hover:border-border'}`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <div 
                                        className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                                        style={{ backgroundColor: seg.participant?.avatar_color || "#7A5AF8" }}
                                    >
                                        {(seg.participant?.name || "U").charAt(0)}
                                    </div>
                                    <span className="text-xs font-semibold text-foreground">
                                        {seg.participant?.name || "Unknown Speaker"}
                                    </span>
                                </div>
                                <span className="text-[10px] text-muted font-mono">
                                    {formatTime(seg.start_time)}
                                </span>
                            </div>
                            <p className="text-sm text-muted leading-relaxed">
                                {highlightText(seg.text, searchQuery)}
                            </p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
