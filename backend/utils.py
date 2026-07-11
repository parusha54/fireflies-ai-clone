import re
import random
from datetime import datetime
from sqlalchemy.orm import Session
from models import Meeting, Participant, TranscriptSegment, Summary, ActionItem

AVATAR_COLORS = ["#7A5AF8", "#E82A73", "#3B73FF", "#9B4AB0", "#10B981", "#F59E0B", "#EF4444", "#EC4899", "#8B5CF6"]

def parse_time_to_seconds(time_str: str) -> float:
    if not time_str:
        return 0.0
    parts = time_str.split(":")
    if len(parts) == 2:
        # MM:SS
        return float(parts[0]) * 60 + float(parts[1])
    elif len(parts) == 3:
        # HH:MM:SS
        return float(parts[0]) * 3600 + float(parts[1]) * 60 + float(parts[2])
    return 0.0

def clean_action_item_text(text: str) -> str:
    cleaned = text.strip()
    
    # Conversational prefixes to strip
    patterns = [
        r'^i\s+will\s+handle\s+',
        r'^i\s+will\s+take\s+care\s+of\s+',
        r'^i\s+need\s+to\s+',
        r'^we\s+need\s+to\s+',
        r'^we\s+should\s+(?:also\s+)?todo\s+',
        r'^we\s+should\s+(?:also\s+)?',
        r'^make\s+sure\s+to\s+',
        r'^please\s+make\s+sure\s+to\s+',
        r'^please\s+',
        r'^todo\s+',
        r'^so\s+',
        r'^well\s+',
        r'^yeah\s+',
        r'^and\s+'
    ]
    
    for pattern in patterns:
        cleaned = re.sub(pattern, '', cleaned, flags=re.IGNORECASE)
        
    # Map starting gerunds to imperative commands
    verb_mappings = {
        "optimizing": "optimize",
        "running": "run",
        "reviewing": "review",
        "updating": "update",
        "testing": "test",
        "scheduling": "schedule",
        "preparing": "prepare",
        "checking": "check",
        "creating": "create",
        "writing": "write",
        "sending": "send"
    }
    
    words = cleaned.split()
    if words:
        first_word_lower = words[0].lower()
        if first_word_lower in verb_mappings:
            words[0] = verb_mappings[first_word_lower]
            cleaned = " ".join(words)
            
    if cleaned:
        cleaned = cleaned[0].upper() + cleaned[1:]
    return cleaned

def parse_and_create_meeting(title: str, raw_transcript: str, db: Session) -> Meeting:
    # 1. Create the Meeting
    meeting = Meeting(
        title=title,
        date=datetime.utcnow(),
        duration_seconds=0,
        media_url="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"  # Default mock audio stream
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    # 2. Parse the transcript line by line
    # Regex to match: [00:12] Name: Text or Name: Text
    # e.g., "[01:23] Sarah: Let's start" -> group 1: "01:23", group 2: "Sarah", group 3: "Let's start"
    # e.g., "John Doe: Hello" -> group 1: None, group 2: "John Doe", group 3: "Hello"
    pattern = re.compile(r"^(?:\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s+)?([^:]+):\s*(.*)$")

    lines = raw_transcript.strip().split("\n")
    
    current_time = 0.0
    participants_map = {} # name -> Participant object
    segments_to_create = []
    
    for line in lines:
        line = line.strip()
        if not line:
            continue
            
        match = pattern.match(line)
        if match:
            time_str = match.group(1)
            speaker_name = match.group(2).strip()
            text = match.group(3).strip()
            
            # Handle participant
            if speaker_name not in participants_map:
                # Create participant
                avatar_color = random.choice(AVATAR_COLORS)
                email = f"{speaker_name.lower().replace(' ', '')}@example.com"
                participant = Participant(
                    meeting_id=meeting.id,
                    name=speaker_name,
                    email=email,
                    avatar_color=avatar_color
                )
                db.add(participant)
                db.commit()
                db.refresh(participant)
                participants_map[speaker_name] = participant
            
            participant = participants_map[speaker_name]
            
            # Handle timestamps
            if time_str:
                start_time = parse_time_to_seconds(time_str)
                # If timestamp is backwards, auto-increment instead
                if start_time < current_time:
                    start_time = current_time
            else:
                start_time = current_time
            
            # Estimate duration based on word count (approx 2.5 words per second)
            words = text.split()
            estimated_duration = max(3.0, len(words) / 2.5)
            end_time = start_time + estimated_duration
            
            current_time = end_time
            
            segments_to_create.append({
                "participant_id": participant.id,
                "start_time": start_time,
                "end_time": end_time,
                "text": text
            })
        else:
            # If line doesn't match speaker pattern, append to last segment if exists
            if segments_to_create:
                last_seg = segments_to_create[-1]
                last_seg["text"] += " " + line
                # Recalculate end time and current time
                words = last_seg["text"].split()
                estimated_duration = max(3.0, len(words) / 2.5)
                last_seg["end_time"] = last_seg["start_time"] + estimated_duration
                current_time = last_seg["end_time"]

    # 3. Create all transcript segments
    for seg_data in segments_to_create:
        seg = TranscriptSegment(
            meeting_id=meeting.id,
            participant_id=seg_data["participant_id"],
            start_time=seg_data["start_time"],
            end_time=seg_data["end_time"],
            text=seg_data["text"]
        )
        db.add(seg)

    # Update meeting duration
    meeting.duration_seconds = int(current_time)
    db.commit()

    # 4. Generate Mock Summary (Overview)
    participant_names = list(participants_map.keys())
    p_names_str = ", ".join(participant_names) if participant_names else "Participants"
    
    overview_text = (
        f"This meeting was initiated to discuss progress on key roadmap items. "
        f"The conversation featured contributions from {p_names_str}. "
        f"Key discussion points revolved around aligning team responsibilities, addressing system constraints, and finalizing deliverables. "
        f"The team successfully established actionable next steps to move forward."
    )
    
    summary = Summary(
        meeting_id=meeting.id,
        overview_text=overview_text
    )
    db.add(summary)

    # 5. Extract Mock Action Items
    # Scan transcript for trigger words (todo, action item, will do, make sure to, need to)
    action_triggers = ["todo", "action item", "make sure to", "will handle", "will take care", "will do", "need to"]
    action_items_created = []

    for seg_data in segments_to_create:
        text_lower = seg_data["text"].lower()
        if any(trigger in text_lower for trigger in action_triggers):
            # Formulate action item description
            description = seg_data["text"]
            # Clean up description (truncate if too long, or extract sentence)
            sentences = re.split(r'[.!?]', description)
            for sentence in sentences:
                sentence = sentence.strip()
                if any(trigger in sentence.lower() for trigger in action_triggers):
                    # Clean up and format description
                    cleaned = clean_action_item_text(sentence)
                    if len(cleaned) > 10:
                        action = ActionItem(
                            meeting_id=meeting.id,
                            assignee_id=seg_data["participant_id"],
                            description=cleaned,
                            is_completed=False
                        )
                        db.add(action)
                        action_items_created.append(action)
                        break # add one action item per segment maximum

    # If no action items were found, add a fallback generic one
    if not action_items_created and participants_map:
        random_assignee = random.choice(list(participants_map.values()))
        fallback_action = ActionItem(
            meeting_id=meeting.id,
            assignee_id=random_assignee.id,
            description="Follow up on discussion topics and draft final action steps.",
            is_completed=False
        )
        db.add(fallback_action)

    db.commit()
    db.refresh(meeting)
    return meeting
