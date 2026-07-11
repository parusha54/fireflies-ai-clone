"use client";

import { FileText } from "lucide-react";
import { useMediaStore } from "@/store/useMediaStore";
import { MeetingSummary, TranscriptSegment } from "./types";

interface SummaryPanelProps {
    summary: MeetingSummary | null;
    transcriptSegments: TranscriptSegment[];
}

export default function SummaryPanel({ summary, transcriptSegments }: SummaryPanelProps) {
    const { seek } = useMediaStore();

    // Format time (e.g. 75 -> "01:15")
    const formatTime = (time: number) => {
        if (isNaN(time)) return "00:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                    <FileText size={20} className="text-brand" /> Overview
                </h2>
                <p className="text-sm text-muted leading-relaxed">
                    {summary?.overview_text || "No AI summary generated for this meeting yet."}
                </p>
            </div>
            <div className="border-t border-border pt-6">
                <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">Discussion Highlights</h3>
                <ul className="space-y-2.5 text-sm text-muted list-disc list-inside">
                    {summary?.overview_text
                        ? summary.overview_text
                            .split(/[.!?]/)
                            .map((s) => s.trim())
                            .filter((s) => s.length > 20)
                            .slice(0, 3)
                            .map((bullet, i) => (
                                <li key={i}>{bullet}.</li>
                            ))
                        : [
                            "Aligned on major project milestones and resource allocations.",
                            "Addressed interface performance bottlenecks and scaling concerns.",
                            "Agreed on next steps for the team."
                          ].map((b, i) => <li key={i}>{b}</li>)
                    }
                </ul>
            </div>
            <div className="border-t border-border pt-6">
                <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">Meeting Outline</h3>
                <div className="space-y-3">
                    {transcriptSegments && transcriptSegments.length > 0 ? (
                        transcriptSegments
                            .filter((_, idx) => idx % 4 === 0)
                            .slice(0, 5)
                            .map((seg) => (
                                <button 
                                    key={seg.id}
                                    onClick={() => seek(seg.start_time)}
                                    className="w-full text-left flex items-center gap-3 p-2.5 hover:bg-slate-50 border border-transparent hover:border-border rounded-lg transition-all group text-xs text-muted hover:text-foreground cursor-pointer"
                                >
                                    <span className="font-mono bg-brand/10 text-brand px-2 py-0.5 rounded font-bold shrink-0">
                                        {formatTime(seg.start_time)}
                                    </span>
                                    <span className="font-medium line-clamp-1 group-hover:underline">
                                        {seg.text.split(" ").slice(0, 8).join(" ")}...
                                    </span>
                                </button>
                            ))
                    ) : (
                        <p className="text-xs text-muted">No outline bookmarks available.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
