"use client";

import { useState } from "react";
import { X, Upload, Info } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function NewMeetingModal() {
    const { isNewMeetingModalOpen, setNewMeetingModalOpen } = useUIStore();
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [rawTranscript, setRawTranscript] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!isNewMeetingModalOpen) return null;

    const handleClose = () => {
        setTitle("");
        setRawTranscript("");
        setError(null);
        setNewMeetingModalOpen(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !rawTranscript.trim()) {
            toast.error("Please fill out both the title and the transcript.");
            return;
        }

        setIsLoading(true);

        try {
            const res = await fetch(`${API_URL}/api/meetings/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    title: title.trim(),
                    raw_transcript: rawTranscript.trim(),
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || "Failed to create meeting");
            }

            const meeting = await res.json();
            toast.success("Meeting created successfully!");
            handleClose();
            router.push(`/meeting/${meeting.id}`);
            router.refresh();
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || "An unexpected error occurred. Is the backend running?");
        } finally {
            setIsLoading(false);
        }
    };

    const handleLoadSample = () => {
        setTitle("Weekly Retrospective Sync");
        setRawTranscript(
            "Sarah (Product Manager): Hello team! Let's start our retro.\n" +
            "John (Backend): Sure. The deployment went smoothly yesterday, but we had a small database connection pool exhaustion issue at 2 PM. I increased the pool size to 20 and it's stable now.\n" +
            "Alex (Design): Great. I also finalized the onboarding tooltips behavior. We are ready to ship.\n" +
            "Dave (QA): I verified the fix on staging, looks solid.\n" +
            "Sarah (Product Manager): Perfect. John, make sure to document the DB config update in our wiki. Alex, please upload the spec to Figma. Let's close out the sprint!"
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-surface border border-border w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-6 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-brand/10 text-brand flex items-center justify-center">
                            <Upload size={18} />
                        </div>
                        <h2 className="text-xl font-semibold text-foreground">Upload meeting notes / transcript</h2>
                    </div>
                    <button 
                        onClick={handleClose}
                        className="text-muted hover:text-foreground p-1.5 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Title */}
                    <div className="space-y-2">
                        <label htmlFor="title" className="text-sm font-medium text-foreground block">
                            Meeting Title
                        </label>
                        <input
                            id="title"
                            type="text"
                            placeholder="e.g., Q3 Marketing Alignment, Retro Sync"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-foreground placeholder:text-muted transition-all"
                            required
                        />
                    </div>

                    {/* Transcript Textarea */}
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <label htmlFor="transcript" className="text-sm font-medium text-foreground block">
                                Raw Transcript
                            </label>
                            <button
                                type="button"
                                onClick={handleLoadSample}
                                className="text-xs text-brand hover:underline cursor-pointer"
                            >
                                Load a sample transcript
                            </button>
                        </div>
                        <textarea
                            id="transcript"
                            rows={10}
                            placeholder="Sarah: Hi everyone!&#10;John: Welcome to the weekly sync.&#10;[00:15] Alex: Let's review the mockups."
                            value={rawTranscript}
                            onChange={(e) => setRawTranscript(e.target.value)}
                            className="w-full bg-background border border-border rounded-lg px-4 py-3 text-sm font-mono focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-foreground placeholder:text-muted transition-all resize-none"
                            required
                        />
                        <div className="flex gap-2 items-start text-xs text-muted bg-slate-50 p-3.5 rounded-lg border border-border mt-2">
                            <Info size={16} className="text-brand shrink-0 mt-0.5" />
                            <div>
                                <p className="font-semibold text-foreground mb-0.5">Format guidelines:</p>
                                <p>We support speaker labels (e.g. <code className="bg-background px-1 py-0.5 rounded text-brand">Name: text</code>) and optional timestamps (e.g. <code className="bg-background px-1 py-0.5 rounded text-brand">[MM:SS] Name: text</code>). Multiple lines are supported for long responses.</p>
                            </div>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-border">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="px-5 py-2.5 rounded-lg border border-border hover:bg-slate-100 text-sm font-medium transition-colors cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
                        >
                            {isLoading ? "Parsing transcript..." : "Create Meeting"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
