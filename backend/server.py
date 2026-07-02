from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Dict, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ---------- Models ----------
class LevelResult(BaseModel):
    model_config = ConfigDict(extra="ignore")
    level_id: int
    stars: int = 0            # 0-3
    ink_remaining: float = 0  # 0-1
    completed_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class SubmitResult(BaseModel):
    user_id: str
    level_id: int
    stars: int
    ink_remaining: float


class Progress(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    levels: Dict[str, LevelResult] = Field(default_factory=dict)
    total_stars: int = 0
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "Roll.io API", "levels": 50}


@api_router.get("/progress/{user_id}", response_model=Progress)
async def get_progress(user_id: str):
    doc = await db.progress.find_one({"user_id": user_id}, {"_id": 0})
    if not doc:
        return Progress(user_id=user_id)
    # Rehydrate LevelResult objects
    doc.setdefault("levels", {})
    return Progress(**doc)


@api_router.post("/progress", response_model=Progress)
async def submit_result(payload: SubmitResult):
    if payload.stars < 0 or payload.stars > 3:
        raise HTTPException(status_code=400, detail="stars must be 0-3")
    if payload.level_id < 1 or payload.level_id > 50:
        raise HTTPException(status_code=400, detail="level_id must be 1-50")

    existing = await db.progress.find_one({"user_id": payload.user_id}, {"_id": 0}) or {
        "user_id": payload.user_id,
        "levels": {},
    }
    levels = existing.get("levels", {}) or {}
    key = str(payload.level_id)
    prior = levels.get(key)
    new_result = LevelResult(
        level_id=payload.level_id,
        stars=payload.stars,
        ink_remaining=payload.ink_remaining,
    ).model_dump()
    # Keep best result
    if not prior or payload.stars > prior.get("stars", 0) or (
        payload.stars == prior.get("stars", 0)
        and payload.ink_remaining > prior.get("ink_remaining", 0)
    ):
        levels[key] = new_result

    total_stars = sum(v.get("stars", 0) for v in levels.values())
    updated = {
        "user_id": payload.user_id,
        "levels": levels,
        "total_stars": total_stars,
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.progress.update_one(
        {"user_id": payload.user_id},
        {"$set": updated},
        upsert=True,
    )
    return Progress(**updated)


@api_router.get("/leaderboard")
async def leaderboard():
    cursor = db.progress.find({}, {"_id": 0, "user_id": 1, "total_stars": 1}).sort("total_stars", -1).limit(10)
    return await cursor.to_list(10)


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
