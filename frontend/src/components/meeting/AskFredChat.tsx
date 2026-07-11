"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Participant, TranscriptSegment, ActionItemType } from "./types";

interface AskFredChatProps {
    participants: Participant[];
    transcriptSegments: TranscriptSegment[];
    actionItems: ActionItemType[];
    overviewText: string;
}

export default function AskFredChat({ participants, transcriptSegments, actionItems, overviewText }: AskFredChatProps) {
    const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "assistant", text: string }>>([
        { role: "assistant", text: "Hi! I am Fred, your meeting assistant. Ask me anything about this meeting!" }
    ]);
    const [chatInput, setChatInput] = useState("");

    const handleAskFred = () => {
        if (!chatInput.trim()) return;
        
        const userMsg = chatInput.trim();
        setChatMessages(prev => [...prev, { role: "user", text: userMsg }]);
        setChatInput("");

        setTimeout(() => {
            let responseText = "I'm sorry, I couldn't find specific details for that. Can you ask about 'action items', 'summary', or 'participants'?";
            
            const q = userMsg.toLowerCase();
            if (q.includes("action") || q.includes("todo") || q.includes("task")) {
                const pending = actionItems.filter((item) => !item.is_completed);
                if (pending.length > 0) {
                    responseText = "Here are the pending action items from the meeting:\n" + 
                        pending.map((item, idx) => `${idx + 1}. ${item.description} (Assigned to ${item.assignee?.name || 'anyone'})`).join("\n");
                } else {
                    responseText = "All action items have been completed!";
                }
            } else if (q.includes("summary") || q.includes("overview") || q.includes("about")) {
                responseText = `Here is the meeting overview:\n\n${overviewText || 'No summary available.'}`;
            } else if (q.includes("participant") || q.includes("who was there") || q.includes("attendee")) {
                const names = participants?.map((p) => p.name).join(", ");
                responseText = `The meeting participants were: ${names || 'None'}`;
            } else if (q.includes("sarah") && q.includes("say")) {
                const sarahSegs = transcriptSegments
                    ?.filter((seg) => seg.participant?.name.toLowerCase().includes("sarah"))
                    ?.slice(0, 2)
                    ?.map((seg) => `"${seg.text}"`)
                    .join("\n\n");
                responseText = sarahSegs ? `Sarah discussed several items, including:\n\n${sarahSegs}` : "Sarah did not speak much in this transcript.";
            } else if (q.includes("john") && q.includes("say")) {
                const johnSegs = transcriptSegments
                    ?.filter((seg) => seg.participant?.name.toLowerCase().includes("john"))
                    ?.slice(0, 2)
                    ?.map((seg) => `"${seg.text}"`)
                    .join("\n\n");
                responseText = johnSegs ? `John commented on several points:\n\n${johnSegs}` : "John did not speak much in this transcript.";
            } else if (q.includes("alex") && q.includes("say")) {
                const alexSegs = transcriptSegments
                    ?.filter((seg) => seg.participant?.name.toLowerCase().includes("alex"))
                    ?.slice(0, 2)
                    ?.map((seg) => `"${seg.text}"`)
                    .join("\n\n");
                responseText = alexSegs ? `Alex brought up:\n\n${alexSegs}` : "Alex did not speak much in this transcript.";
            }

            setChatMessages(prev => [...prev, { role: "assistant", text: responseText }]);
        }, 800);
    };

    return (
        <div className="border-t border-border pt-6 mt-6">
            <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Sparkles size={14} className="text-brand animate-pulse" /> AskFred AI
            </h2>
            <div className="bg-slate-50 border border-border rounded-lg p-3 space-y-3">
                <div className="max-h-48 overflow-y-auto space-y-2 text-[10px] pr-1 scrollbar-thin">
                    {chatMessages.map((msg, i) => (
                        <div key={i} className={`p-2 rounded-lg ${msg.role === 'user' ? 'bg-brand/10 border border-brand/20 text-foreground ml-4' : 'bg-slate-100 border border-border/20 text-muted mr-4'}`}>
                            <span className="font-semibold block mb-0.5">{msg.role === 'user' ? 'You' : 'Fred'}</span>
                            <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                        </div>
                    ))}
                </div>
                <div className="flex gap-1.5">
                    <input 
                        type="text" 
                        placeholder="Ask Fred a question..."
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleAskFred(); }}
                        className="flex-1 bg-background border border-border rounded px-2 py-1 text-[11px] focus:outline-none focus:border-brand text-foreground placeholder:text-muted"
                    />
                    <button 
                        onClick={handleAskFred}
                        className="bg-brand hover:bg-brand-hover text-white px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer"
                    >
                        Ask
                    </button>
                </div>
            </div>
        </div>
    );
}
