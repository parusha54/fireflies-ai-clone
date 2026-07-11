"use client";

import { useState } from "react";
import { 
    Search, CheckSquare, Sparkles, Download, ChevronDown, 
    Edit3, Trash2, ChevronLeft, AlertTriangle
} from "lucide-react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

// Sub-components
import { Meeting, ActionItemType } from "./meeting/types";
import AskFredChat from "./meeting/AskFredChat";
import SummaryPanel from "./meeting/SummaryPanel";
import ActionItemsPanel from "./meeting/ActionItemsPanel";
import TranscriptPanel from "./meeting/TranscriptPanel";
import AudioPlayerBar from "./meeting/AudioPlayerBar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

interface MeetingDetailsClientProps {
    meeting: Meeting;
}

export default function MeetingDetailsClient({ meeting }: MeetingDetailsClientProps) {
    const router = useRouter();

    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState<"summary" | "actions">("summary");

    // Title Editor, Panel Resizers, and Export States
    const [meetingTitle, setMeetingTitle] = useState(meeting.title);
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [editedTitle, setEditedTitle] = useState(meeting.title);
    const [leftWidth, setLeftWidth] = useState(320);
    const [rightWidth, setRightWidth] = useState(480);

    const [showExportDropdown, setShowExportDropdown] = useState(false);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

    // Master Action Items State
    const [actionItems, setActionItems] = useState<ActionItemType[]>(meeting.action_items || []);

    const toggleActionItem = async (id: number) => {
        const item = actionItems.find((a) => a.id === id);
        if (!item) return;
        
        const newStatus = !item.is_completed;
        
        // Optimistic update
        setActionItems((prev) => prev.map((a) => 
            a.id === id ? { ...a, is_completed: newStatus } : a
        ));
        
        try {
            const res = await fetch(`${API_URL}/api/meetings/action-items/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ is_completed: newStatus })
            });
            if (!res.ok) throw new Error();
            toast.success(newStatus ? "Task completed! ✓" : "Task reopened.");
        } catch {
            // Rollback on failure
            setActionItems((prev) => prev.map((a) => 
                a.id === id ? { ...a, is_completed: !newStatus } : a
            ));
            toast.error("Failed to update action item status.");
        }
    };

    const handleAddActionItem = async (description: string, assigneeId: number | null) => {
        try {
            const res = await fetch(`${API_URL}/api/meetings/action-items/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    meeting_id: meeting.id,
                    description,
                    assignee_id: assigneeId
                })
            });
            if (res.ok) {
                const created = await res.json();
                setActionItems((prev) => [...prev, created]);
                toast.success("Action item added!");
            } else {
                throw new Error();
            }
        } catch {
            toast.error("Failed to add action item.");
        }
    };

    const handleDeleteActionItem = async (id: number) => {
        try {
            const res = await fetch(`${API_URL}/api/meetings/action-items/${id}`, {
                method: "DELETE"
            });
            if (res.ok) {
                setActionItems((prev) => prev.filter((a) => a.id !== id));
                toast.success("Task deleted.");
            } else {
                throw new Error();
            }
        } catch {
            toast.error("Failed to delete action item.");
        }
    };

    const handleSaveActionEdit = async (id: number, text: string, assigneeId: number | null) => {
        try {
            const res = await fetch(`${API_URL}/api/meetings/action-items/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    description: text,
                    assignee_id: assigneeId
                })
            });
            if (res.ok) {
                const updated = await res.json();
                setActionItems((prev) => prev.map((a) => 
                    a.id === id ? { ...a, description: updated.description, assignee_id: updated.assignee_id, assignee: updated.assignee } : a
                ));
                toast.success("Task updated!");
            } else {
                throw new Error();
            }
        } catch {
            toast.error("Failed to update task.");
        }
    };

    const handleSaveTitle = async () => {
        if (!editedTitle.trim()) return;
        setIsEditingTitle(false);
        try {
            const res = await fetch(`${API_URL}/api/meetings/${meeting.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: editedTitle.trim() })
            });
            if (res.ok) {
                setMeetingTitle(editedTitle.trim());
                toast.success("Title saved!");
            } else {
                throw new Error();
            }
        } catch {
            toast.error("Failed to update meeting title.");
        }
    };

    const handleDeleteMeeting = async () => {
        setDeleteConfirmOpen(false);
        try {
            const res = await fetch(`${API_URL}/api/meetings/${meeting.id}`, {
                method: "DELETE"
            });
            if (res.ok) {
                toast.success("Meeting deleted.");
                router.push("/");
            } else {
                throw new Error();
            }
        } catch {
            toast.error("Failed to delete meeting.");
        }
    };

    const handleExport = (formatType: "txt" | "md" | "print") => {
        setShowExportDropdown(false);
        if (formatType === "print") {
            window.print();
            return;
        }

        let content = "";
        const titleLine = `Meeting: ${meeting.title}\nDate: ${format(new Date(meeting.date), "PPP")}\n\n`;

        // Format time (e.g. 75 -> "01:15")
        const formatTime = (time: number) => {
            if (isNaN(time)) return "00:00";
            const minutes = Math.floor(time / 60);
            const seconds = Math.floor(time % 60);
            return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
        };

        if (formatType === "txt") {
            content += titleLine;
            content += "=== OVERVIEW ===\n";
            content += `${meeting.summary?.overview_text || ""}\n\n`;
            content += "=== TRANSCRIPT ===\n";
            meeting.transcript_segments?.forEach((seg) => {
                content += `[${formatTime(seg.start_time)}] ${seg.participant?.name || "Speaker"}: ${seg.text}\n`;
            });
        } else if (formatType === "md") {
            content += `# ${meeting.title}\n`;
            content += `**Date:** ${format(new Date(meeting.date), "PPP")}\n\n`;
            content += `## AI Summary\n${meeting.summary?.overview_text || ""}\n\n`;
            content += `## Action Items\n`;
            actionItems.forEach((item) => {
                content += `- [${item.is_completed ? "x" : " "}] ${item.description} (${item.assignee?.name || "Unassigned"})\n`;
            });
            content += `\n## Transcript\n`;
            meeting.transcript_segments?.forEach((seg) => {
                content += `**${seg.participant?.name || "Speaker"}** *(${formatTime(seg.start_time)})*:\n${seg.text}\n\n`;
            });
        }

        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${meeting.title.toLowerCase().replace(/\s+/g, "_")}_notes.${formatType}`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const startResizeLeft = (e: React.MouseEvent) => {
        e.preventDefault();
        const startX = e.clientX;
        const startWidth = leftWidth;
        
        const doDrag = (moveEvent: MouseEvent) => {
            const newWidth = Math.max(220, Math.min(480, startWidth + (moveEvent.clientX - startX)));
            setLeftWidth(newWidth);
        };
        
        const stopDrag = () => {
            document.removeEventListener("mousemove", doDrag);
            document.removeEventListener("mouseup", stopDrag);
        };
        
        document.addEventListener("mousemove", doDrag);
        document.addEventListener("mouseup", stopDrag);
    };

    const startResizeRight = (e: React.MouseEvent) => {
        e.preventDefault();
        const startX = e.clientX;
        const startWidth = rightWidth;
        
        const doDrag = (moveEvent: MouseEvent) => {
            const newWidth = Math.max(280, Math.min(640, startWidth - (moveEvent.clientX - startX)));
            setRightWidth(newWidth);
        };
        
        const stopDrag = () => {
            document.removeEventListener("mousemove", doDrag);
            document.removeEventListener("mouseup", stopDrag);
        };
        
        document.addEventListener("mousemove", doDrag);
        document.addEventListener("mouseup", stopDrag);
    };

    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col relative">
            {/* Sub-header with editable title and delete button */}
            <div className="h-14 border-b border-border bg-surface flex items-center justify-between px-6 shrink-0 z-10">
                <div className="flex items-center gap-4">
                    <Link href="/" className="p-1.5 hover:bg-slate-100 border border-border rounded-lg text-muted hover:text-foreground transition-all">
                        <ChevronLeft size={16} />
                    </Link>
                    <div className="flex items-center gap-2">
                        {isEditingTitle ? (
                            <input 
                                type="text"
                                value={editedTitle}
                                onChange={(e) => setEditedTitle(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSaveTitle();
                                    if (e.key === 'Escape') setIsEditingTitle(false);
                                }}
                                onBlur={handleSaveTitle}
                                autoFocus
                                className="text-sm font-bold text-foreground bg-background border border-brand rounded px-2 py-0.5 focus:outline-none"
                            />
                        ) : (
                            <>
                                <h1 className="text-sm font-bold text-foreground">{meetingTitle}</h1>
                                <button 
                                    onClick={() => setIsEditingTitle(true)}
                                    className="p-1 hover:bg-slate-100 rounded text-muted hover:text-foreground transition-all cursor-pointer"
                                    title="Edit meeting title"
                                >
                                    <Edit3 size={12} />
                                </button>
                            </>
                        )}
                        <span className="text-xs text-muted">•</span>
                        <span className="text-xs text-muted">{format(new Date(meeting.date), "PPP")}</span>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {deleteConfirmOpen ? (
                        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-1.5">
                            <AlertTriangle size={13} className="text-red-500 shrink-0" />
                            <span className="text-xs text-red-600 font-medium">Delete this meeting?</span>
                            <button
                                onClick={handleDeleteMeeting}
                                className="text-xs bg-red-500 hover:bg-red-600 text-white px-2.5 py-1 rounded font-semibold cursor-pointer transition-colors"
                            >
                                Yes, Delete
                            </button>
                            <button
                                onClick={() => setDeleteConfirmOpen(false)}
                                className="text-xs bg-slate-100 hover:bg-slate-200 text-muted px-2.5 py-1 rounded font-semibold cursor-pointer transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <button 
                            onClick={() => setDeleteConfirmOpen(true)}
                            className="flex items-center gap-1.5 px-3 py-1.5 border border-red-200 hover:border-red-300 text-red-600 hover:bg-red-50 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                            title="Delete meeting"
                        >
                            <Trash2 size={13} />
                            Delete Meeting
                        </button>
                    )}
                </div>
            </div>

            {/* Main 3-Panel Content */}
            <div className="flex-1 flex overflow-hidden min-h-0">
                
                {/* PANEL 1: Smart Search & Keywords (Left) */}
                <div 
                    style={{ width: `${leftWidth}px` }}
                    className="bg-surface flex flex-col p-6 overflow-y-auto shrink-0"
                >
                    <div className="mb-6">
                        <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Ask AI & Search</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
                            <input 
                                type="text" 
                                placeholder="Search in transcript..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-background border border-border rounded-md pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-brand text-foreground placeholder:text-muted"
                            />
                        </div>
                    </div>

                    <div className="mb-6">
                        <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Participants</h2>
                        <div className="space-y-2">
                            {meeting.participants?.map((p) => (
                                <div key={p.id} className="flex items-center gap-2.5">
                                    <div 
                                        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                                        style={{ backgroundColor: p.avatar_color }}
                                    >
                                        {p.name.charAt(0)}
                                    </div>
                                    <span className="text-xs font-medium text-foreground">{p.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Quick Topics</h2>
                        <div className="flex flex-wrap gap-2">
                            {(() => {
                                const stopWords = new Set(["the","a","an","and","or","but","in","on","at","to","for","of","with","by","from","we","i","it","is","are","was","be","been","have","has","will","can","so","this","that","our","its","all","do","not","make","also","if","as"]);
                                const wordFreq: Record<string, number> = {};
                                meeting.transcript_segments?.forEach((seg) => {
                                    seg.text.split(/\s+/).forEach(w => {
                                        const clean = w.toLowerCase().replace(/[^a-z]/g, '');
                                        if (clean.length > 4 && !stopWords.has(clean)) {
                                            wordFreq[clean] = (wordFreq[clean] || 0) + 1;
                                        }
                                    });
                                });
                                const topics = Object.entries(wordFreq)
                                    .sort((a, b) => b[1] - a[1])
                                    .slice(0, 6)
                                    .map(([word]) => word);
                                return topics.map(topic => (
                                    <button
                                        key={topic}
                                        onClick={() => setSelectedTopic(selectedTopic === topic ? null : topic)}
                                        className={`text-[10px] px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                                            selectedTopic === topic
                                                ? 'bg-brand/20 border-brand/50 text-brand font-semibold'
                                                : 'bg-slate-100 border-border text-muted hover:bg-slate-200'
                                        }`}
                                    >
                                        #{topic}
                                    </button>
                                ));
                            })()}
                        </div>
                        {selectedTopic && (
                            <p className="text-[10px] text-brand mt-2">
                                Filtering transcript by <strong>#{selectedTopic}</strong> — <button onClick={() => setSelectedTopic(null)} className="underline cursor-pointer">clear</button>
                            </p>
                        )}
                    </div>

                    {/* AskFred AI Assistant Sub-Component */}
                    <AskFredChat 
                        participants={meeting.participants} 
                        transcriptSegments={meeting.transcript_segments} 
                        actionItems={actionItems} 
                        overviewText={meeting.summary?.overview_text || ""} 
                    />
                </div>

                {/* Left Resize Handle Bar */}
                <div 
                    onMouseDown={startResizeLeft}
                    className="w-[3px] hover:w-[5px] cursor-col-resize bg-border hover:bg-[#7a5af8]/40 active:bg-[#7a5af8] transition-all relative z-20 shrink-0 self-stretch"
                />

                {/* PANEL 2: AI Summary & Action Items (Center) */}
                <div className="flex-1 border-r border-border bg-background flex flex-col overflow-hidden">
                    <div className="border-b border-border flex items-center justify-between px-6">
                        <div className="flex">
                            <button 
                                onClick={() => setActiveTab("summary")}
                                className={`flex items-center gap-2 py-4 px-4 text-xs font-semibold border-b-2 transition-all ${activeTab === 'summary' ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-foreground'}`}
                            >
                                <Sparkles size={16} />
                                AI Summary
                            </button>
                            <button 
                                onClick={() => setActiveTab("actions")}
                                className={`flex items-center gap-2 py-4 px-4 text-xs font-semibold border-b-2 transition-all ${activeTab === 'actions' ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-foreground'}`}
                            >
                                <CheckSquare size={16} />
                                Action Items ({actionItems.filter((a) => !a.is_completed).length})
                            </button>
                        </div>

                        {/* Export Dropdown */}
                        <div className="relative">
                            <button 
                                onClick={() => setShowExportDropdown(!showExportDropdown)}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-border rounded-lg text-xs text-muted hover:text-foreground transition-all cursor-pointer"
                            >
                                <Download size={14} />
                                Export
                                <ChevronDown size={12} />
                            </button>

                            {showExportDropdown && (
                                <div className="absolute right-0 mt-1.5 w-40 bg-surface border border-border rounded-lg shadow-xl py-1.5 z-20">
                                    <button 
                                        onClick={() => handleExport("txt")}
                                        className="w-full text-left px-4 py-2 text-xs text-foreground hover:bg-slate-100 transition-colors cursor-pointer"
                                    >
                                        Export as TXT
                                    </button>
                                    <button 
                                        onClick={() => handleExport("md")}
                                        className="w-full text-left px-4 py-2 text-xs text-foreground hover:bg-slate-100 transition-colors cursor-pointer"
                                    >
                                        Export as Markdown (.md)
                                    </button>
                                    <button 
                                        onClick={() => handleExport("print")}
                                        className="w-full text-left px-4 py-2 text-xs text-foreground hover:bg-slate-100 transition-colors cursor-pointer border-t border-border/50 mt-1 pt-2"
                                    >
                                        Print / Save PDF
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-8 space-y-6">
                        {activeTab === "summary" ? (
                            <SummaryPanel 
                                summary={meeting.summary} 
                                transcriptSegments={meeting.transcript_segments} 
                            />
                        ) : (
                            <ActionItemsPanel 
                                meetingId={meeting.id}
                                participants={meeting.participants}
                                actionItems={actionItems}
                                onToggleActionItem={toggleActionItem}
                                onAddActionItem={handleAddActionItem}
                                onDeleteActionItem={handleDeleteActionItem}
                                onSaveActionEdit={handleSaveActionEdit}
                            />
                        )}
                    </div>
                </div>

                {/* Right Resize Handle Bar */}
                <div 
                    onMouseDown={startResizeRight}
                    className="w-[3px] hover:w-[5px] cursor-col-resize bg-border hover:bg-[#7a5af8]/40 active:bg-[#7a5af8] transition-all relative z-20 shrink-0 self-stretch"
                />

                {/* PANEL 3: Interactive Transcript Sub-Component (Right) */}
                <TranscriptPanel 
                    transcriptSegments={meeting.transcript_segments}
                    searchQuery={searchQuery}
                    selectedTopic={selectedTopic}
                    rightWidth={rightWidth}
                />
            </div>

            {/* Bottom Audio Player Bar Sub-Component */}
            <AudioPlayerBar 
                title={meetingTitle}
                mediaUrl={meeting.media_url}
                durationSeconds={meeting.duration_seconds}
            />
        </div>
    );
}
