import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { Calendar, Clock, Video, Mic, CheckCircle, ChevronDown, HelpCircle, Star } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

async function getMeetings() {
    try {
        const res = await fetch(`${API_URL}/api/meetings/`, { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to fetch data');
        return res.json();
    } catch (err) {
        console.error("Error fetching meetings:", err);
        return [];
    }
}

const getBullets = (text: string) => {
    if (!text) return ["Aligned on team responsibilities and final project deliverables."];
    return text.split(/[.!?]/).map(s => s.trim()).filter(s => s.length > 8).slice(0, 3);
};

interface DashboardProps {
    searchParams: Promise<{ q?: string }>;
}

export default async function Dashboard({ searchParams }: DashboardProps) {
    const resolvedParams = await searchParams;
    const query = resolvedParams.q || "";

    let meetings = await getMeetings();

    if (query) {
        meetings = meetings.filter((meeting: any) => 
            meeting.title.toLowerCase().includes(query.toLowerCase()) ||
            (meeting.summary?.overview_text && meeting.summary.overview_text.toLowerCase().includes(query.toLowerCase())) ||
            meeting.participants?.some((p: any) => p.name.toLowerCase().includes(query.toLowerCase()))
        );
    }

    return (
        <div className="bg-[#f4f6fc] min-h-screen flex flex-col font-sans">
            {/* Main Area */}
            <div className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Area: My Feed (Takes 2/3 of grid) */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Tabs / Header */}
                    <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden">
                        <div className="border-b border-gray-100 flex px-6">
                            <button className="border-b-2 border-brand text-brand py-4 px-4 text-sm font-semibold transition-all">
                                My Feed
                            </button>
                        </div>

                        {/* Grouping Header */}
                        <div className="px-6 py-4 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between text-xs text-gray-500 font-medium">
                            <span>Meetings Feed</span>
                            <span>{meetings.length} Total Meetings</span>
                        </div>

                        {/* Meetings list */}
                        <div className="divide-y divide-gray-100">
                            {meetings.length === 0 ? (
                                <div className="p-12 text-center text-gray-400">
                                    No meetings found. Make sure the FastAPI backend is running!
                                </div>
                            ) : (
                                meetings.map((meeting: any) => {
                                    const bullets = getBullets(meeting.summary?.overview_text || "");
                                    const primaryParticipant = meeting.participants?.[0];
                                    const hostColor = primaryParticipant?.avatar_color || "#7A5AF8";
                                    const hostLetter = primaryParticipant?.name?.charAt(0) || "M";

                                    return (
                                        <div key={meeting.id} className="p-6 hover:bg-gray-50/30 transition-colors">
                                            <div className="flex items-start gap-4">
                                                {/* Host Avatar */}
                                                <div 
                                                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 shadow-sm"
                                                    style={{ backgroundColor: hostColor }}
                                                >
                                                    {hostLetter}
                                                </div>

                                                {/* Main content */}
                                                <div className="flex-1 space-y-3 min-w-0">
                                                    {/* Title & verification */}
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <Link href={`/meeting/${meeting.id}`} className="hover:underline">
                                                            <h3 className="font-semibold text-gray-900 text-sm md:text-base hover:text-brand transition-colors line-clamp-1">
                                                                {meeting.title}
                                                            </h3>
                                                        </Link>
                                                        <CheckCircle size={14} className="text-brand fill-brand/10 shrink-0" />
                                                    </div>

                                                    {/* Time & Duration metadata */}
                                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 font-medium">
                                                        <span className="flex items-center gap-1">
                                                            <Calendar size={13} className="text-gray-400" />
                                                            {format(new Date(meeting.date), 'iii, MMM d • h:mm a')}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Clock size={13} className="text-gray-400" />
                                                            {Math.floor(meeting.duration_seconds / 60)} mins
                                                        </span>
                                                    </div>

                                                    {/* Bullet Points Highlights (Exactly matches screenshot styling) */}
                                                    <ul className="space-y-2 mt-2">
                                                        {bullets.map((bullet: string, i: number) => {
                                                            // Pick icon for highlights
                                                            const icons = [
                                                                <Star key="0" size={13} className="text-amber-500 fill-amber-500/10 mt-0.5 shrink-0" />,
                                                                <svg key="1" className="w-3.5 h-3.5 text-purple-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>,
                                                                <svg key="2" className="w-3.5 h-3.5 text-blue-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M8.684 10.742L12 12.722l3.316-1.981m-6.632 0C7.72 10.158 6 9.176 6 8a2 2 0 012-2h8a2 2 0 012 2c0 1.176-1.72 2.158-2.684 2.742m-6.632 0A10.246 10.246 0 0012 11h.01M16 12.722v3.53a3 3 0 01-1.043 2.292L12 21l-2.957-2.456A3 3 0 018 16.252v-3.53" /></svg>
                                                            ];
                                                            return (
                                                                <li key={i} className="flex gap-2.5 items-start text-xs md:text-sm text-gray-600 leading-relaxed">
                                                                    {icons[i % icons.length]}
                                                                    <span>{bullet}.</span>
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Area: Notetaker settings & upcoming (Takes 1/3 of grid) */}
                <div className="space-y-6">
                    {/* Add to live meeting button */}
                    <button className="w-full bg-brand hover:bg-brand-hover text-white py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(122,90,248,0.2)] transition-all cursor-pointer">
                        <Mic size={18} />
                        Add to live meeting
                    </button>

                    {/* Fireflies Notetaker Settings Card */}
                    <div className="bg-white border border-gray-200/80 rounded-xl p-5 shadow-sm space-y-4">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center text-xs font-bold font-mono">F</div>
                            <span className="text-xs font-semibold text-gray-800 uppercase tracking-wide">Fireflies Notetaker</span>
                        </div>

                        {/* Calendar Sync toggle */}
                        <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                            <div>
                                <p className="text-xs font-semibold text-gray-800">Auto join calendar meetings</p>
                                <p className="text-[10px] text-gray-500 mt-0.5">All meetings with web-conf link</p>
                            </div>
                            <div className="w-9 h-5 bg-brand rounded-full relative cursor-pointer flex items-center px-0.5">
                                <div className="w-4 h-4 bg-white rounded-full shadow-sm translate-x-4 transition-transform"></div>
                            </div>
                        </div>

                        {/* Email recap dropdown */}
                        <div className="space-y-1.5 pt-2">
                            <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Send email recap to</label>
                            <button className="w-full bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-lg px-3 py-2 flex items-center justify-between text-xs text-gray-700 font-medium transition-all cursor-pointer">
                                <span>Everyone on the invite</span>
                                <ChevronDown size={14} className="text-gray-400" />
                            </button>
                        </div>

                        {/* Meeting language setting */}
                        <div className="flex items-center justify-between pt-2 border-t border-gray-50 text-xs">
                            <span className="text-gray-500 font-medium">Meeting language</span>
                            <span className="text-brand hover:underline font-semibold cursor-pointer">English (US)</span>
                        </div>
                    </div>

                    {/* Upcoming Meetings Card */}
                    <div className="bg-white border border-gray-200/80 rounded-xl p-6 shadow-sm flex flex-col items-center text-center space-y-4">
                        <span className="text-xs font-semibold text-gray-800 uppercase tracking-wide self-start mb-2">Upcoming Meetings</span>
                        <div className="w-12 h-12 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400">
                            <Calendar size={22} />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-800">No meetings in the next 2 days</p>
                            <p className="text-[10px] text-gray-500 mt-1 max-w-[200px] leading-relaxed">Schedule a meeting on your calendar or transcribe a live meeting.</p>
                        </div>
                        <button className="bg-brand hover:bg-brand-hover text-white text-xs font-bold px-5 py-2.5 rounded-lg transition-colors cursor-pointer shadow-sm">
                            + New
                        </button>
                    </div>
                </div>
            </div>

            {/* Help float button */}
            <button className="fixed bottom-6 right-6 w-10 h-10 rounded-full bg-white border border-gray-200 text-gray-500 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-lg cursor-pointer z-40">
                <HelpCircle size={20} />
            </button>
        </div>
    );
}
