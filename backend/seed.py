import os
from datetime import datetime, timedelta
from database import engine, SessionLocal, Base
from models import Meeting, Participant, TranscriptSegment, Summary, ActionItem

def seed_db():
    print("Clearing old tables...")
    Base.metadata.drop_all(bind=engine)
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()

    print("Seeding data...")

    # --- MEETING 1: Q3 Product Planning (6 mins matching the audio duration) ---
    meeting1 = Meeting(
        title="Q3 Product Planning Sync",
        date=datetime.utcnow() - timedelta(days=2),
        duration_seconds=372, # 6 minutes 12 seconds (matches SoundHelix Song 1 length)
        media_url="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    )
    db.add(meeting1)
    db.commit()
    db.refresh(meeting1)

    # Participants
    p1 = Participant(meeting_id=meeting1.id, name="Sarah (Product Manager)", email="sarah@test.com", avatar_color="#E82A73")
    p2 = Participant(meeting_id=meeting1.id, name="John (Backend Engineer)", email="john@test.com", avatar_color="#3B73FF")
    p3 = Participant(meeting_id=meeting1.id, name="Alex (Frontend Designer)", email="alex@test.com", avatar_color="#9B4AB0")
    db.add_all([p1, p2, p3])
    db.commit()

    # Summary
    s1 = Summary(
        meeting_id=meeting1.id,
        overview_text="The team met to finalise the Q3 product roadmap. The primary focus is revamping the user dashboard layout for visual simplicity and correcting critical API latency issues on mobile endpoints. Alex will own the design mockups, while John investigates database queries causing the latency. Sarah will sync the final OKRs by Friday."
    )
    db.add(s1)

    # Action Items
    a1 = ActionItem(meeting_id=meeting1.id, assignee_id=p1.id, description="Draft final Q3 OKRs and share in Slack by Friday")
    a2 = ActionItem(meeting_id=meeting1.id, assignee_id=p2.id, description="Investigate database index bottlenecks on mobile API endpoints")
    a3 = ActionItem(meeting_id=meeting1.id, assignee_id=p3.id, description="Deliver high-fidelity Figma mockups for the new dashboard tabs", is_completed=False)
    db.add_all([a1, a2, a3])

    # Transcript Segments covering the full 6-minute timeline
    transcript_data = [
        (p1, 0.0, 8.0, "Alright team, thanks for hopping on. Today we are mapping out the core deliverables for Q3."),
        (p1, 8.0, 16.0, "We have a few key priorities: the new dashboard, API performance, and finalising OKRs. Alex, want to start?"),
        (p3, 16.5, 30.0, "Sure. I've been reviewing user research. The major complaint is dashboard clutter. Users can't find their meetings easily."),
        (p3, 30.0, 45.0, "I want to split the view into three cleaner panels, prioritizing search filters, highlights, and the raw text."),
        (p1, 45.5, 55.0, "I love that. Simplifying search and discovery will directly boost user retention. John, thoughts on technical feasibility?"),
        (p2, 55.5, 72.0, "From the API side, that's completely fine. We just need to make sure we aggregate the meeting detail response so the frontend doesn't make multiple waterfall queries."),
        (p2, 72.5, 90.0, "However, we have a bigger issue: the mobile app has been loading very slowly. Latency spikes are hitting 800 milliseconds on login."),
        (p1, 90.5, 105.0, "800ms is too high. Our threshold is 200ms. What do you think is causing the database overhead, John?"),
        (p2, 105.5, 125.0, "I suspect it's the N+1 query issue on participant avatars, or missing indexes on foreign keys. I need to run an EXPLAIN QUERY PLAN to see what SQLite is doing."),
        (p3, 125.5, 140.0, "If we fix that, it will make the transition to the new layout feel much more premium. Slow load times ruin even the best design."),
        (p1, 140.5, 160.0, "Agreed. Let's make API performance a top priority. John, can you commit to investigating the database queries by Wednesday?"),
        (p2, 160.5, 175.0, "Yes, I'll analyze the query performance and add the necessary indexes. I will also cache the meeting lists if they don't change often."),
        (p1, 175.5, 195.0, "Excellent. Now, let's talk about the timeline for the OKRs. I need to submit the finalized list to leadership by Friday."),
        (p3, 195.5, 215.0, "For the design team, we will have the high-fidelity Figma mockups ready for review by Thursday morning, so we can align before your deadline."),
        (p1, 215.5, 235.0, "Perfect. That gives us a window to tweak things. Let's make sure we include the user-facing transcript filters in those mockups."),
        (p3, 235.5, 255.0, "Will do. I'll add a smart filter sidebar so users can quickly toggle between speakers or specific search terms."),
        (p2, 255.5, 275.0, "On the backend, I'll expose a search endpoint that does full-text search on the transcript segments to support that filter."),
        (p1, 275.5, 295.0, "That's exactly what we need. A fast backend search coupled with Alex's clean UI will feel exactly like a premium workspace."),
        (p1, 295.5, 320.0, "To recap: John is looking into API latency, Alex is drafting the Figma mockups, and I will draft the OKRs. Any other items?"),
        (p3, 320.5, 340.0, "No, that covers the immediate plan. I'll get started on the mockups right away."),
        (p2, 340.5, 355.0, "Same here. I'll set up the performance profiling tools and start index optimizations."),
        (p1, 355.5, 372.0, "Sounds great, team. Let's check in on Slack. Thanks everyone, talk soon!")
    ]

    for p, start, end, text in transcript_data:
        db.add(TranscriptSegment(
            meeting_id=meeting1.id,
            participant_id=p.id,
            start_time=start,
            end_time=end,
            text=text
        ))

    
    # --- MEETING 2: Design Review (4 mins matching SoundHelix Song 2 length) ---
    meeting2 = Meeting(
        title="Weekly Design Review",
        date=datetime.utcnow() - timedelta(days=5),
        duration_seconds=240, # 4 minutes
        media_url="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    )
    db.add(meeting2)
    db.commit()
    db.refresh(meeting2)
    
    # Participants
    p2_1 = Participant(meeting_id=meeting2.id, name="Alex (Frontend Designer)", email="alex@test.com", avatar_color="#9B4AB0")
    p2_2 = Participant(meeting_id=meeting2.id, name="Sarah (Product Manager)", email="sarah@test.com", avatar_color="#E82A73")
    p2_3 = Participant(meeting_id=meeting2.id, name="Dave (Lead QA)", email="dave@test.com", avatar_color="#10B981")
    db.add_all([p2_1, p2_2, p2_3])
    db.commit()

    # Summary
    s2 = Summary(
        meeting_id=meeting2.id,
        overview_text="The design review focused on the new onboarding flow mockups created by Alex. Dave raised concerns about how the tooltips render on smaller mobile screens. The team agreed to test three tooltips designs and make them responsive. Sarah requested updating the final design specs in the Figma workspace by Monday."
    )
    db.add(s2)

    # Action Items
    a2_1 = ActionItem(meeting_id=meeting2.id, assignee_id=p2_1.id, description="Optimize tooltip dimensions and font scaling for mobile viewports")
    a2_2 = ActionItem(meeting_id=meeting2.id, assignee_id=p2_3.id, description="Run layout tests on Chrome devtools for iPhone SE emulator", is_completed=True)
    db.add_all([a2_1, a2_2])

    # Transcript segments covering 4 minutes (240s)
    transcript2_data = [
        (p2_1, 0.0, 10.0, "Welcome back to our weekly design review. Today I want to show you the new onboarding layout designs."),
        (p2_1, 10.0, 25.0, "I've simplified the step-by-step registration wizard. Now it's a single page with contextual help tooltips."),
        (p2_3, 25.5, 40.0, "Thanks, Alex. The desktop layout looks extremely clean. My concern is mobile responsive views."),
        (p2_3, 40.0, 55.0, "When we shrink the viewport, those tooltips might clip off the edge of the screen or cover the input fields."),
        (p2_2, 55.5, 75.0, "Dave is right. If a user cannot tap out of a tooltip, they will get stuck in the signup funnel. We should prevent that."),
        (p2_1, 75.5, 95.0, "Good point. I can make the tooltips adaptively position themselves: rendering above on desktop, but below or in a modal sheet on mobile."),
        (p2_3, 95.5, 115.0, "Adapting to a bottom sheet for mobile sounds perfect. It would avoid clipping issues completely."),
        (p2_2, 115.5, 135.0, "Let's align on that. Alex, can you update the Figma mockups to demonstrate this bottom sheet behavior?"),
        (p2_1, 135.5, 155.0, "Yes, I will add those responsive viewport frames to the design spec file by tomorrow."),
        (p2_3, 155.5, 180.0, "Once the designs are ready, I'll run a quick cross-browser simulation on Chrome DevTools using the iPhone SE preset."),
        (p2_2, 180.5, 205.0, "Perfect. Let's aim to sign off on the onboarding flow by Monday morning so the engineering sprint isn't blocked."),
        (p2_1, 205.5, 220.0, "Sounds like a plan. I will notify everyone in the channel as soon as the Figma board is updated."),
        (p2_2, 220.5, 240.0, "Great work team. Let's wrap this up and get back to the design files. Have a great day!")
    ]

    for p, start, end, text in transcript2_data:
        db.add(TranscriptSegment(
            meeting_id=meeting2.id,
            participant_id=p.id,
            start_time=start,
            end_time=end,
            text=text
        ))

    db.commit()
    print("Database seeded successfully with long transcripts for both meetings!")

if __name__ == "__main__":
    seed_db()
