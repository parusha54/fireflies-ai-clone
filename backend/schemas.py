from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# Shared properties
class ParticipantBase(BaseModel):
    name: str
    email: Optional[str] = None
    avatar_color: Optional[str] = None

class Participant(ParticipantBase):
    id: int
    class Config:
        from_attributes = True

class TranscriptSegmentBase(BaseModel):
    start_time: float
    end_time: float
    text: str
    participant_id: Optional[int] = None

class TranscriptSegment(TranscriptSegmentBase):
    id: int
    participant: Optional[Participant] = None
    class Config:
        from_attributes = True

class SummaryBase(BaseModel):
    overview_text: str

class Summary(SummaryBase):
    id: int
    class Config:
        from_attributes = True

class ActionItemBase(BaseModel):
    description: str
    is_completed: bool = False
    assignee_id: Optional[int] = None

class ActionItem(ActionItemBase):
    id: int
    assignee: Optional[Participant] = None
    class Config:
        from_attributes = True

# Meeting schemas
class MeetingCreate(BaseModel):
    title: str
    raw_transcript: str

class MeetingBase(BaseModel):
    title: str
    date: datetime
    duration_seconds: int
    media_url: Optional[str] = None

class MeetingList(MeetingBase):
    id: str
    participants: List[Participant] = []
    summary: Optional[Summary] = None
    class Config:
        from_attributes = True

class MeetingFull(MeetingBase):
    id: str
    participants: List[Participant] = []
    transcript_segments: List[TranscriptSegment] = []
    summary: Optional[Summary] = None
    action_items: List[ActionItem] = []
    class Config:
        from_attributes = True

# Update & CRUD schemas
class MeetingUpdate(BaseModel):
    title: Optional[str] = None

class ActionItemUpdate(BaseModel):
    is_completed: Optional[bool] = None
    description: Optional[str] = None
    assignee_id: Optional[int] = None

class ActionItemCreate(BaseModel):
    meeting_id: str
    description: str
    assignee_id: Optional[int] = None
