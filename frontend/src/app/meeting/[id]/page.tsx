import MeetingDetailsClient from "@/components/MeetingDetailsClient";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

async function getMeetingFull(id: string) {
    try {
        const res = await fetch(`${API_URL}/api/meetings/${id}/full`, { cache: 'no-store' });
        if (!res.ok) throw new Error('Meeting not found');
        return res.json();
    } catch (err) {
        console.error("Error fetching meeting:", err);
        return null;
    }
}

interface MeetingPageProps {
    params: {
        id: string;
    };
}

export default async function MeetingPage({ params }: MeetingPageProps) {
    // Resolve dynamic params in Next.js 15
    const resolvedParams = await params;
    const meeting = await getMeetingFull(resolvedParams.id);

    if (!meeting) {
        return (
            <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] p-8 text-center bg-background">
                <h1 className="text-2xl font-bold mb-2">Meeting Not Found</h1>
                <p className="text-muted mb-6">We couldn't retrieve the details for this meeting. Ensure the backend is active.</p>
                <Link href="/" className="flex items-center gap-1.5 text-brand hover:underline text-sm font-medium">
                    <ChevronLeft size={16} /> Back to Library
                </Link>
            </div>
        );
    }

    return <MeetingDetailsClient meeting={meeting} />;
}
