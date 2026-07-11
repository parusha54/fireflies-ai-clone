"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { 
    Home, 
    Video, 
    Upload, 
    Share2, 
    Grid, 
    BarChart2, 
    Users, 
    Settings, 
    Info,
    Plus,
    ChevronsLeft,
    ChevronsRight,
    X,
    ChevronDown
} from "lucide-react";
import { useUIStore } from "@/store/useUIStore";

export default function Sidebar() {
    const pathname = usePathname();
    const isSidebarCollapsed = useUIStore((state) => state.isSidebarCollapsed);
    const toggleSidebar = useUIStore((state) => state.toggleSidebar);
    const [showInviteCard, setShowInviteCard] = useState(true);

    const mainNavItems = [
        { name: "Home", href: "/", icon: Home, isActive: pathname === "/" },
        { name: "AskFred", href: "#", icon: () => (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-[#818cf8] shrink-0">
                <path d="M12 2a5 5 0 0 1 5 5v2a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V7a5 5 0 0 1 5-5z" />
                <rect x="5" y="9" width="14" height="9" rx="2" />
                <circle cx="9" cy="13" r="1" />
                <circle cx="15" cy="13" r="1" />
                <path d="M12 9V5" />
                <circle cx="12" cy="4" r="1" />
            </svg>
        ), shortcut: "Ctrl + J" },
        { name: "Meetings", href: "#", icon: Video },
        { name: "Meeting Status", href: "#", icon: () => (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 shrink-0"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
        )},
        { name: "Uploads", href: "#", icon: Upload },
    ];

    const middleNavItems = [
        { name: "Integrations", href: "#", icon: Share2 },
        { name: "Apps", href: "#", icon: Grid },
        { name: "Topic Tracker", href: "#", icon: () => (
            <span className="font-semibold text-base w-5 h-5 flex items-center justify-center font-mono shrink-0">#</span>
        )},
        { name: "Analytics", href: "#", icon: BarChart2 },
    ];

    const bottomNavItems = [
        { name: "Team", href: "#", icon: Users, badge: "NEW" },
        { name: "Settings", href: "#", icon: Settings },
        { name: "Platform Rules", href: "#", icon: Info },
    ];

    return (
        <aside className={`bg-[#14192d] h-full flex flex-col text-[#9098b6] font-sans shrink-0 border-r border-[#202742] relative group/sidebar transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'w-20' : 'w-64'}`}>
            
            {/* Collapse/Expand Hover Trigger Button */}
            <div className="absolute right-[-14px] top-6 z-30 opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-200">
                <button 
                    onClick={toggleSidebar}
                    className="w-7 h-7 rounded-full bg-[#14192d] border border-[#202742] flex items-center justify-center text-[#9098b6] hover:text-white hover:bg-[#1a2037] shadow-md hover:shadow-lg transition-all cursor-pointer"
                    title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    {isSidebarCollapsed ? <ChevronsRight size={14} /> : <ChevronsLeft size={14} />}
                </button>
            </div>

            {/* Logo */}
            <div className={`p-5 border-b border-[#202742] flex items-center ${isSidebarCollapsed ? 'justify-center' : ''}`}>
                <Link href="/" className="flex items-center gap-2.5 min-w-0">
                    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 shrink-0">
                        <rect x="2" y="2" width="28" height="28" rx="8" fill="#e01b5d" opacity="0.15" />
                        <rect x="6" y="8" width="14" height="14" rx="4" fill="#e01b5d" />
                        <rect x="12" y="10" width="14" height="14" rx="4" fill="#7a5af8" fillOpacity="0.85" />
                        <circle cx="16" cy="16" r="3" fill="#ffffff" />
                    </svg>
                    {!isSidebarCollapsed && (
                        <span className="font-bold text-lg tracking-tight text-white flex items-center">
                            fireflies<span className="text-[#a5b4fc]">.ai</span>
                        </span>
                    )}
                </Link>
            </div>
            
            {/* Nav Group 1 */}
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-thin">
                <nav className="space-y-1">
                    {mainNavItems.map((item) => {
                        const Icon = item.icon as any;
                        const isActive = item.isActive;
                        return (
                            <Link 
                                key={item.name} 
                                href={item.href} 
                                title={isSidebarCollapsed ? item.name : undefined}
                                className={`flex items-center rounded-lg text-sm font-medium transition-colors justify-between ${isActive ? 'bg-[#202742] text-white' : 'text-[#9098b6] hover:text-white hover:bg-[#1a2037]'} ${isSidebarCollapsed ? 'p-2.5 justify-center' : 'px-3 py-2.5'}`}
                            >
                                <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
                                    {typeof Icon === 'function' ? <Icon /> : <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-[#9098b6]'}`} />}
                                    {!isSidebarCollapsed && <span>{item.name}</span>}
                                </div>
                                {!isSidebarCollapsed && item.shortcut && (
                                    <span className="text-[10px] text-[#707fa3] font-mono font-medium">
                                        {item.shortcut}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Divider */}
                <div className="border-t border-[#202742]/70 my-4" />

                {/* Nav Group 2 */}
                <nav className="space-y-1">
                    {middleNavItems.map((item) => {
                        const Icon = item.icon as any;
                        return (
                            <Link 
                                key={item.name} 
                                href={item.href} 
                                title={isSidebarCollapsed ? item.name : undefined}
                                className={`flex items-center rounded-lg text-sm font-medium transition-colors text-[#9098b6] hover:text-white hover:bg-[#1a2037] ${isSidebarCollapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5'}`}
                            >
                                {typeof Icon === 'function' ? <Icon /> : <Icon className="w-5 h-5 shrink-0 text-[#9098b6]" />}
                                {!isSidebarCollapsed && <span>{item.name}</span>}
                            </Link>
                        );
                    })}
                </nav>

                {/* Divider */}
                <div className="border-t border-[#202742]/70 my-4" />

                {/* Nav Group 3 */}
                <nav className="space-y-1">
                    {bottomNavItems.map((item) => {
                        const Icon = item.icon as any;
                        return (
                            <Link 
                                key={item.name} 
                                href={item.href} 
                                title={isSidebarCollapsed ? item.name : undefined}
                                className={`flex items-center rounded-lg text-sm font-medium transition-colors text-[#9098b6] hover:text-white hover:bg-[#1a2037] justify-between ${isSidebarCollapsed ? 'justify-center p-2.5' : 'px-3 py-2.5'}`}
                            >
                                <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
                                    {typeof Icon === 'function' ? <Icon /> : <Icon className="w-5 h-5 shrink-0 text-[#9098b6]" />}
                                    {!isSidebarCollapsed && <span>{item.name}</span>}
                                </div>
                                {!isSidebarCollapsed && item.badge && (
                                    <span className="text-[9px] font-bold bg-[#7a5af8] text-white px-1.5 py-0.5 rounded shrink-0">
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Bottom Section: Invite Card + User Profile */}
            <div className={`border-t border-[#202742] flex flex-col ${isSidebarCollapsed ? 'items-center p-3 gap-3' : 'p-4 gap-3'}`}>
                
                {/* Invite coworkers Card — dismissible */}
                {!isSidebarCollapsed && showInviteCard && (
                    <div className="relative bg-[#1a2037] border border-[#262e4f] rounded-lg p-3 text-center space-y-2 w-full">
                        {/* X Close Button */}
                        <button
                            onClick={() => setShowInviteCard(false)}
                            className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center rounded text-[#707fa3] hover:text-white hover:bg-[#202742] transition-all cursor-pointer"
                            title="Dismiss"
                        >
                            <X size={12} />
                        </button>

                        <div className="flex items-center justify-center -space-x-2">
                            <div className="w-6 h-6 rounded-full bg-blue-500 border border-[#1a2037] flex items-center justify-center text-[8px] font-bold text-white">S</div>
                            <div className="w-6 h-6 rounded-full bg-pink-500 border border-[#1a2037] flex items-center justify-center text-[8px] font-bold text-white">A</div>
                            <div className="w-6 h-6 rounded-full bg-green-500 border border-[#1a2037] flex items-center justify-center text-[8px] font-bold text-white">D</div>
                            <div className="w-6 h-6 rounded-full bg-[#202742] border border-[#1a2037] flex items-center justify-center text-[8px] font-semibold text-white">+145</div>
                        </div>
                        <p className="text-xs font-semibold text-white">Invite coworkers to your team</p>
                        <p className="text-[10px] text-[#707fa3]">Share meetings and collaborate easily in a team.</p>
                    </div>
                )}

                {/* Invite Button */}
                <button 
                    title="Invite Coworkers"
                    className={`bg-[#7a5af8] hover:bg-[#6944e8] text-white rounded-lg font-semibold flex items-center justify-center transition-all cursor-pointer shadow-[0_2px_8px_rgba(122,90,248,0.3)] shrink-0 ${isSidebarCollapsed ? 'w-10 h-10' : 'w-full py-2 text-xs gap-1.5'}`}
                >
                    <Plus size={isSidebarCollapsed ? 18 : 14} /> 
                    {!isSidebarCollapsed && <span>Invite Coworkers</span>}
                </button>

                {/* User Profile Row */}
                <div className={`flex items-center w-full rounded-lg hover:bg-[#1a2037] transition-colors cursor-pointer px-2 py-1.5 gap-2.5 group ${isSidebarCollapsed ? 'justify-center px-0' : ''}`}>
                    {/* Avatar */}
                    <div className="w-8 h-8 rounded-full bg-[#2d1b69] border-2 border-[#7a5af8]/40 flex items-center justify-center text-sm font-bold text-white shrink-0">
                        N
                    </div>
                    {!isSidebarCollapsed && (
                        <>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-white truncate">Noor</p>
                                <p className="text-[10px] text-[#707fa3] truncate">noor@example.com</p>
                            </div>
                            <ChevronDown size={14} className="text-[#707fa3] group-hover:text-white transition-colors shrink-0" />
                        </>
                    )}
                </div>
            </div>
        </aside>
    );
}


