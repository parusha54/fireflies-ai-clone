from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List

import models
import schemas
import utils
from database import get_db

router = APIRouter(prefix="/api/meetings", tags=["meetings"])

@router.get("/", response_model=List[schemas.MeetingList])
def get_meetings(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    meetings = (
        db.query(models.Meeting)
        .options(
            joinedload(models.Meeting.participants),
            joinedload(models.Meeting.summary)
        )
        .order_by(models.Meeting.date.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return meetings

@router.post("/", response_model=schemas.MeetingFull)
def create_meeting(meeting_in: schemas.MeetingCreate, db: Session = Depends(get_db)):
    try:
        new_meeting = utils.parse_and_create_meeting(
            title=meeting_in.title,
            raw_transcript=meeting_in.raw_transcript,
            db=db
        )
        return new_meeting
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse and create meeting: {str(e)}")

@router.get("/{meeting_id}/full", response_model=schemas.MeetingFull)
def get_meeting_full(meeting_id: str, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return meeting

# CRUD: Update Meeting title
@router.put("/{meeting_id}", response_model=schemas.MeetingFull)
def update_meeting(meeting_id: str, meeting_update: schemas.MeetingUpdate, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    if meeting_update.title is not None:
        meeting.title = meeting_update.title
    db.commit()
    db.refresh(meeting)
    return meeting

# CRUD: Delete Meeting
@router.delete("/{meeting_id}")
def delete_meeting(meeting_id: str, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    db.delete(meeting)
    db.commit()
    return {"message": "Meeting deleted successfully"}

# Action Items CRUD: Toggle status or edit description/assignee
@router.patch("/action-items/{item_id}", response_model=schemas.ActionItem)
def update_action_item(item_id: int, item_update: schemas.ActionItemUpdate, db: Session = Depends(get_db)):
    item = db.query(models.ActionItem).filter(models.ActionItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Action item not found")
    
    update_data = item_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(item, key, value)
        
    db.commit()
    db.refresh(item)
    return item

# Action Items CRUD: Add action item
@router.post("/action-items/", response_model=schemas.ActionItem)
def create_action_item(item_create: schemas.ActionItemCreate, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == item_create.meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    
    # Verify assignee if provided
    if item_create.assignee_id:
        p = db.query(models.Participant).filter(models.Participant.id == item_create.assignee_id).first()
        if not p:
            raise HTTPException(status_code=404, detail="Assignee participant not found")

    new_item = models.ActionItem(
        meeting_id=item_create.meeting_id,
        description=item_create.description,
        assignee_id=item_create.assignee_id,
        is_completed=False
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item

# Action Items CRUD: Delete action item
@router.delete("/action-items/{item_id}")
def delete_action_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(models.ActionItem).filter(models.ActionItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Action item not found")
    db.delete(item)
    db.commit()
    return {"message": "Action item deleted successfully"}
