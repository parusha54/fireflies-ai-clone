import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Fireflies.ai Clone API",
    description="Backend API for the Fireflies.ai clone application",
    version="1.0.0"
)

# Configure CORS dynamically for deployment
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins + ["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from routers import meetings

@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "Fireflies.ai Clone API is running"}

app.include_router(meetings.router)
