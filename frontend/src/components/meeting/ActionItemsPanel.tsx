"use client";

import { useState } from "react";
import { Trash2, Edit3 } from "lucide-react";
import { Participant, ActionItemType } from "./types";

interface ActionItemsPanelProps {
    meetingId: string;
    participants: Participant[];
    actionItems: ActionItemType[];
    onToggleActionItem: (id: number) => void;
    onAddActionItem: (description: string, assigneeId: number | null) => void;
    onDeleteActionItem: (id: number) => void;
    onSaveActionEdit: (id: number, text: string, assigneeId: number | null) => void;
}

export default function ActionItemsPanel({
    participants,
    actionItems,
    onToggleActionItem,
    onAddActionItem,
    onDeleteActionItem,
    onSaveActionEdit
}: ActionItemsPanelProps) {
    const [newActionText, setNewActionText] = useState("");
    const [newActionAssigneeId, setNewActionAssigneeId] = useState("");
    const [editingItemId, setEditingItemId] = useState<number | null>(null);
    const [editingItemText, setEditingItemText] = useState("");
    const [editingItemAssigneeId, setEditingItemAssigneeId] = useState("");

    const handleAdd = () => {
        if (!newActionText.trim()) return;
        const assigneeId = newActionAssigneeId ? parseInt(newActionAssigneeId) : null;
        onAddActionItem(newActionText.trim(), assigneeId);
        setNewActionText("");
        setNewActionAssigneeId("");
    };

    const handleSaveEdit = (id: number) => {
        if (!editingItemText.trim()) return;
        const assigneeId = editingItemAssigneeId ? parseInt(editingItemAssigneeId) : null;
        onSaveActionEdit(id, editingItemText.trim(), assigneeId);
        setEditingItemId(null);
        setEditingItemAssigneeId("");
    };

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold mb-4">Assigned Action Items</h2>
            
            {/* Add Action Item Form */}
            <div className="flex items-center gap-2 mb-4 bg-slate-50 border border-border p-3 rounded-xl">
                <input 
                    type="text" 
                    placeholder="Add new action item..."
                    value={newActionText}
                    onChange={(e) => setNewActionText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); }}
                    className="flex-1 bg-background border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-brand text-foreground placeholder:text-muted"
                />
                <select
                    value={newActionAssigneeId}
                    onChange={(e) => setNewActionAssigneeId(e.target.value)}
                    className="bg-background border border-border rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-brand text-foreground cursor-pointer shrink-0 max-w-[120px]"
                >
                    <option value="">Unassigned</option>
                    {participants?.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                </select>
                <button 
                    onClick={handleAdd}
                    className="bg-[#7a5af8] hover:bg-[#6944e8] text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0"
                >
                    Add
                </button>
            </div>

            <div className="space-y-3">
                {actionItems.length === 0 ? (
                    <p className="text-sm text-muted">No action items defined.</p>
                ) : (
                    actionItems.map((item) => (
                        <div 
                            key={item.id} 
                            className={`p-4 border rounded-xl flex items-start justify-between gap-3 transition-colors ${item.is_completed ? 'bg-white/[0.02] border-border text-muted/60' : 'bg-surface border-border hover:border-[#7a5af8]/40'}`}
                        >
                            <div className="flex items-start gap-3 flex-1">
                                <input 
                                    type="checkbox" 
                                    checked={item.is_completed}
                                    onChange={() => onToggleActionItem(item.id)}
                                    className="mt-1 w-4 h-4 rounded border-border text-brand focus:ring-brand bg-background cursor-pointer"
                                />
                                {editingItemId === item.id ? (
                                    <div className="flex-1">
                                        <div className="flex gap-2">
                                            <input 
                                                type="text" 
                                                value={editingItemText}
                                                onChange={(e) => setEditingItemText(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') handleSaveEdit(item.id);
                                                    if (e.key === 'Escape') setEditingItemId(null);
                                                }}
                                                className="flex-1 bg-background border border-brand rounded px-2 py-0.5 text-xs text-foreground focus:outline-none"
                                                autoFocus
                                            />
                                            <select
                                                value={editingItemAssigneeId}
                                                onChange={(e) => setEditingItemAssigneeId(e.target.value)}
                                                className="bg-background border border-border rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-brand text-foreground cursor-pointer shrink-0 max-w-[120px]"
                                            >
                                                <option value="">Unassigned</option>
                                                {participants?.map((p) => (
                                                    <option key={p.id} value={p.id}>{p.name}</option>
                                                ))}
                                            </select>
                                            <button 
                                                onClick={() => handleSaveEdit(item.id)}
                                                className="text-xs bg-[#7a5af8] hover:bg-[#6944e8] text-white px-2.5 py-0.5 rounded font-semibold cursor-pointer shrink-0"
                                            >
                                                Save
                                            </button>
                                            <button 
                                                onClick={() => setEditingItemId(null)}
                                                className="text-xs bg-slate-100 hover:bg-slate-200 text-muted px-2.5 py-0.5 rounded font-semibold cursor-pointer shrink-0"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 group/tasktext">
                                            <p className={`text-sm ${item.is_completed ? 'line-through' : 'text-foreground font-medium'}`}>
                                                {item.description}
                                            </p>
                                            <button 
                                                onClick={() => {
                                                    setEditingItemId(item.id);
                                                    setEditingItemText(item.description);
                                                    setEditingItemAssigneeId(item.assignee_id ? item.assignee_id.toString() : "");
                                                }}
                                                className="opacity-0 group-hover/tasktext:opacity-100 p-0.5 hover:bg-slate-100 rounded text-muted hover:text-foreground transition-all cursor-pointer"
                                                title="Edit task description"
                                            >
                                                <Edit3 size={11} />
                                            </button>
                                        </div>
                                        {item.assignee && (
                                            <div className="flex items-center gap-2 mt-2">
                                                <div 
                                                    className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold text-white"
                                                    style={{ backgroundColor: item.assignee.avatar_color }}
                                                >
                                                    {item.assignee.name.charAt(0)}
                                                </div>
                                                <span className="text-[10px] text-muted">Assigned to {item.assignee.name}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            <button 
                                onClick={() => onDeleteActionItem(item.id)}
                                className="p-1 text-muted hover:text-red-500 hover:bg-slate-100 rounded transition-all cursor-pointer"
                                title="Delete task"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
