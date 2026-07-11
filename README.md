# Fireflies.ai Clone — SDE Fullstack Web Application

A fully functional clone of the Fireflies.ai meeting-assistant platform, replicating its design, user experience, and core post-meeting workflows.

This platform allows users to browse a library of past meetings, upload new raw transcripts to auto-parse meetings, search across transcripts globally, experience a 3-panel dynamic Notepad view (featuring synchronized playback seek, outline bookmarks, and interactive transcripts), check off action items, export meeting notes, and chat with an interactive **AskFred AI Assistant** clone.

---

## 🛠️ Technology Stack

### 1. Frontend
- **Framework:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS (custom theme variables matching Fireflies light-mode & hybrid dark sidebar styling)
- **State Management:** Zustand (for global media sync and sidebar toggle states)
- **Icons:** Lucide React
- **Toast Notifications:** react-hot-toast

### 2. Backend
- **Framework:** Python with FastAPI
- **Database:** SQLite
- **ORM:** SQLAlchemy
- **Data Validation:** Pydantic v2

---

## 🏛️ Architecture Overview

```
firefliesclone/
├── frontend/           # Next.js 14 App Router
│   ├── src/app/        # Page routes (Server Components)
│   │   ├── page.tsx              # Dashboard / meetings library
│   │   └── meeting/[id]/page.tsx # Meeting detail (fetches full data server-side)
│   ├── src/components/ # Client Components
│   │   ├── Sidebar.tsx           # Collapsible nav sidebar (Zustand-powered)
│   │   ├── Topbar.tsx            # Global search + profile
│   │   ├── NewMeetingModal.tsx   # Create meeting modal
│   │   └── MeetingDetailsClient.tsx  # Core 3-panel meeting detail view
│   └── src/store/      # Zustand stores
│       ├── useMediaStore.ts      # Audio time, play/pause, seek (60Hz sync)
│       └── useUIStore.ts         # Sidebar collapse, modal open states
│
└── backend/            # FastAPI Python application
    ├── main.py          # App factory + CORS configuration
    ├── models.py        # SQLAlchemy ORM models (5 tables)
    ├── schemas.py       # Pydantic v2 request/response schemas
    ├── database.py      # DB engine + session factory
    ├── routers/
    │   └── meetings.py  # All API route handlers
    ├── utils.py         # Transcript parser + action item extractor
    └── seed.py          # Sample data seeder
```

### Data Flow
```
Browser (Next.js)
  └─ Server Component fetches meetings/detail from FastAPI (server-side at render time)
  └─ Client Component handles all interactive mutations (play, CRUD) directly to FastAPI
         └─ FastAPI → SQLAlchemy → SQLite
```

### Why Zustand for State?
The audio `currentTime` updates at 60Hz (60 times/second). React Context would re-render the entire tree on each tick. Zustand uses a pub-sub pattern — only the components subscribed to `currentTime` (the progress bar and transcript highlighter) re-render, not the whole page. This is critical for the bidirectional seek feature.

---

## 💾 Database Schema

The database is built on SQLite (located at `backend/fireflies.db`) and mapped using SQLAlchemy models.

### ER Diagram

```mermaid
erDiagram
    meetings ||--o{ participants : "has"
    meetings ||--o{ transcript_segments : "has"
    meetings ||--|| summaries : "has"
    meetings ||--o{ action_items : "has"
    participants ||--o{ transcript_segments : "speaks"
    participants ||--o{ action_items : "assigned to"

    meetings {
        string id PK "UUID"
        string title
        datetime date
        integer duration_seconds
        string media_url
        datetime created_at
    }
    participants {
        integer id PK
        string meeting_id FK
        string name
        string email
        string avatar_color
    }
    transcript_segments {
        integer id PK
        string meeting_id FK
        integer participant_id FK
        float start_time
        float end_time
        string text
    }
    summaries {
        integer id PK
        string meeting_id FK "UNIQUE"
        string overview_text
    }
    action_items {
        integer id PK
        string meeting_id FK
        integer assignee_id FK
        string description
        boolean is_completed
        datetime created_at
        datetime updated_at
    }
```

### Design Decisions
- **UUID for Meeting PKs:** Meetings use string UUIDs as primary keys for global uniqueness (important if migrating to a distributed database like PostgreSQL later).
- **Integer PKs for other tables:** Participants, segments, etc. use auto-increment integers since they only exist within a meeting's scope.
- **Cascade delete-orphan:** All child records (participants, segments, action items, summary) are automatically deleted when their parent meeting is deleted, preventing orphaned data.
- **Summary UNIQUE constraint:** `meeting_id` on `summaries` is `unique=True`, enforcing the one-to-one relationship at the database level — not just the application level.
- **Audit timestamps on ActionItem:** `created_at` and `updated_at` added for traceability.

---

## 🔌 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/meetings/` | List all meetings (with participants + summary; uses `joinedload` to prevent N+1 queries) |
| `POST` | `/api/meetings/` | Create a meeting from raw transcript text (parses speakers, timestamps, generates summary + action items) |
| `GET` | `/api/meetings/{id}/full` | Get full meeting detail (all tables joined) |
| `PUT` | `/api/meetings/{id}` | Update meeting metadata (title) |
| `DELETE` | `/api/meetings/{id}` | Delete meeting and all cascade-related records |
| `POST` | `/api/meetings/action-items/` | Create a new action item for a meeting |
| `PATCH` | `/api/meetings/action-items/{id}` | Update action item (toggle completion, edit text, reassign) |
| `DELETE` | `/api/meetings/action-items/{id}` | Delete a specific action item |

---

## ⚡ Setup & Installation

### Prerequisites
- **Python 3.12+**
- **Node.js 18+**

---

### Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1       # Windows PowerShell
# source venv/bin/activate         # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Seed the database with sample meetings
python seed.py

# Start the FastAPI server
python -m uvicorn main:app --reload
# API runs at http://127.0.0.1:8000
# Swagger docs at http://127.0.0.1:8000/docs
```

---

### Frontend Setup

```bash
cd frontend

# Install npm dependencies
npm install

# Configure the API URL (copy the example file)
cp .env.example .env.local
# Edit .env.local and set NEXT_PUBLIC_API_URL to your backend URL

# Run the development server
npm run dev
# UI runs at http://localhost:3000
```

---

## 🌐 Deployment

### Backend (Render / Railway)
1. Deploy `backend/` as a Python web service
2. Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
3. Set env var: `ALLOWED_ORIGINS=https://your-vercel-app.vercel.app`

### Frontend (Vercel)
1. Deploy `frontend/` to Vercel
2. Set env var: `NEXT_PUBLIC_API_URL=https://your-render-backend.onrender.com`

---

## 🌟 Interactive Features

1. **Collapsible Hover Sidebar:** Hover over the sidebar border → double-chevron button → click to collapse to icon-only mode.
2. **Global Search:** Type keywords in the topbar — filters meeting cards by title, summary text, or attendee names using URL param routing.
3. **Transcript ↔ Audio Sync:** Click any transcript line → audio seeks to that timestamp. Audio plays → active transcript line highlights and auto-scrolls.
4. **Quick Topics Filter:** Click any auto-extracted keyword chip to filter the transcript to segments containing that topic. Click again to clear.
5. **Outline Bookmarks:** Under "AI Summary" → "Meeting Outline" → click any timestamp chip to seek audio and highlight that transcript segment.
6. **AskFred AI Chat:** Ask questions like *"Who was there?"*, *"What are the action items?"*, *"What did John say?"* — Fred responds with context from the meeting data.
7. **Note Exporting:** Export dropdown → TXT file, formatted Markdown (.md), or Print/Save as PDF.
8. **Inline Delete Confirmation:** "Delete Meeting" shows a confirmation bar inline (no browser alert dialogs).
9. **Toast Notifications:** All actions (create, save, delete, update) show non-blocking toast notifications in the bottom-right corner.

---

## ⚠️ Assumptions Made

1. **Authentication:** A single default logged-in user ("N" / `noor@example.com`) is assumed. No auth system is implemented per the assignment specification.
2. **Audio:** Real audio transcription is out of scope. Mock MP3 files from `soundhelix.com` are used as placeholder audio tracks. The `media_url` field in the DB is designed to accept a real CDN URL when real audio is available.
3. **AI Summary:** Summaries are generated using heuristic rules in `utils.py` — sentence sampling + keyword extraction from the transcript text. The `parse_and_create_meeting` function is modular and can be swapped with an OpenAI/Anthropic API call with minimal changes.
4. **Transcript Input:** Users paste raw transcript text (e.g., `John (PM): Hello [00:05]`). The parser handles multiple formats: timestamped, role-annotated, or plain speaker lines.
5. **Transcript Timing:** When no explicit timestamps exist, the parser estimates timing using a 2.5 words/second speaking rate heuristic (average human speech rate).
6. **Database:** SQLite is used for simplicity. The SQLAlchemy ORM is database-agnostic — switching to PostgreSQL requires only a connection string change.
7. **Team/Collaboration:** Multi-user team features (sharing, real-time collab) are shown as UI placeholders only, per the assignment spec.
