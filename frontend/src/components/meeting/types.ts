export interface Participant {
    id: number;
    name: string;
    email: string | null;
    avatar_color: string;
}

export interface ActionItemType {
    id: number;
    description: string;
    is_completed: boolean;
    assignee_id: number | null;
    assignee: Participant | null;
}

export interface TranscriptSegment {
    id: number;
    start_time: number;
    end_time: number;
    text: string;
    participant: Participant | null;
}

export interface MeetingSummary {
    id: number;
    overview_text: string;
}

export interface Meeting {
    id: string;
    title: string;
    date: string;
    duration_seconds: number;
    media_url: string | null;
    participants: Participant[];
    transcript_segments: TranscriptSegment[];
    action_items: ActionItemType[];
    summary: MeetingSummary | null;
}
