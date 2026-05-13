"""CalcStructCost API — FastAPI backend.

Endpoints
---------
GET  /api/             Root info (version, calculator count)
POST /api/status       Heartbeat / client health-check  
GET  /api/status       List recent heartbeats
POST /api/newsletter   Subscribe email (idempotent)
POST /api/contact      Submit contact/feedback form
GET  /api/stats        Public stats (calc count, subscribers)

Security
--------
• Rate limiting via slowapi (5 req/min newsletter, 10/hr contact)
• Explicit CORS origins — wildcard only allowed when allow_credentials=False
• Global exception handler — no tracebacks exposed to clients
• HTML stripped from all free-text inputs before storage
• MongoDB timeouts configured to prevent event-loop blocking
"""

from __future__ import annotations

import html
import logging
import os
import re
import sys
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from starlette.middleware.cors import CORSMiddleware

# ── Rate limiting ────────────────────────────────────────────────────────────
try:
    from slowapi import Limiter, _rate_limit_exceeded_handler
    from slowapi.errors import RateLimitExceeded
    from slowapi.util import get_remote_address
    _SLOWAPI = True
except ImportError:
    # slowapi is optional — degrade gracefully in dev without it
    _SLOWAPI = False


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s — %(message)s",
)
logger = logging.getLogger("calcstructcost.api")


# ── Env-var validation ───────────────────────────────────────────────────────

def _require_env(key: str) -> str:
    val = os.environ.get(key)
    if not val:
        logger.critical("Required environment variable %r is not set — aborting.", key)
        sys.exit(1)
    return val


MONGO_URL = _require_env("MONGO_URL")
DB_NAME   = _require_env("DB_NAME")

# CORS origins: comma-separated list. Default to empty → no cross-origin allowed.
_raw_origins = os.environ.get("CORS_ORIGINS", "")
CORS_ORIGINS: list[str] = [o.strip() for o in _raw_origins.split(",") if o.strip()]
# If list contains "*", we treat it as "allow all" but MUST disable credentials
ALLOW_WILDCARD = "*" in CORS_ORIGINS


# ── MongoDB client (timeouts prevent event-loop blocking) ────────────────────

client = AsyncIOMotorClient(
    MONGO_URL,
    serverSelectionTimeoutMS=5_000,   # 5 s to select a server
    socketTimeoutMS=10_000,           # 10 s per socket operation
    connectTimeoutMS=5_000,           # 5 s to open a new connection
)
db = client[DB_NAME]


# ── Calculator stats (computed once at startup) ──────────────────────────────

def _count_calculators() -> dict:
    """Scan frontend calc data files so the API always reports a correct count."""
    data_dir = ROOT_DIR.parent / "frontend" / "src" / "data" / "calculators"
    if not data_dir.is_dir():
        logger.warning("Calculator data directory not found at %s", data_dir)
        return {"calculators": 0, "categories": 0}

    total = 0
    cats: set[str] = set()
    id_re  = re.compile(r'^\s*id:\s*"', re.MULTILINE)
    cat_re = re.compile(r'category:\s*"([^"]+)"')

    for f in data_dir.glob("*.js"):
        if f.name == "_helpers.js":
            continue
        text = f.read_text(encoding="utf-8")
        total += len(id_re.findall(text))
        cats.update(cat_re.findall(text))

    logger.info("Counted %d calculators across %d categories", total, len(cats))
    return {"calculators": total, "categories": len(cats)}


CALC_STATS = _count_calculators()


# ── Rate limiter setup ───────────────────────────────────────────────────────

if _SLOWAPI:
    limiter = Limiter(key_func=get_remote_address, default_limits=["200/minute"])
else:
    limiter = None


# ── Lifespan (replaces deprecated @app.on_event) ────────────────────────────

@asynccontextmanager
async def lifespan(application: FastAPI):
    logger.info("CalcStructCost API starting — %d calcs, %d categories",
                CALC_STATS["calculators"], CALC_STATS["categories"])
    yield
    logger.info("CalcStructCost API shutting down — closing MongoDB connection.")
    client.close()


# ── App factory ─────────────────────────────────────────────────────────────

app = FastAPI(
    title="CalcStructCost API",
    version="1.1.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

if _SLOWAPI:
    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

api_router = APIRouter(prefix="/api")


# ── Global exception handler — hide internal details from clients ────────────

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled exception on %s %s", request.method, request.url)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal error occurred. Please try again later."},
    )


# ── Input sanitisation helpers ───────────────────────────────────────────────

_TAG_RE = re.compile(r"<[^>]+>")

def sanitize_text(value: str) -> str:
    """Strip HTML tags and decode HTML entities from free-text input."""
    stripped = _TAG_RE.sub("", value)
    return html.unescape(stripped).strip()


# ── Pydantic models ──────────────────────────────────────────────────────────

class StatusCheckCreate(BaseModel):
    client_name: str = Field(..., min_length=1, max_length=120)


class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class NewsletterRequest(BaseModel):
    email: EmailStr


class NewsletterResponse(BaseModel):
    id: str
    email: str
    subscribed_at: datetime


class ContactRequest(BaseModel):
    name:    str = Field(..., min_length=1, max_length=120)
    email:   EmailStr
    subject: str = Field(..., min_length=1, max_length=160)
    message: str = Field(..., min_length=10, max_length=4000)


class ContactResponse(BaseModel):
    id: str
    received_at: datetime
    message: str = "Message received. We'll reply within two working days."


# ── Routes ───────────────────────────────────────────────────────────────────

@api_router.get("/")
async def root():
    return {
        "name": "CalcStructCost API",
        "version": "1.1.0",
        "calculators": CALC_STATS["calculators"],
        "categories":  CALC_STATS["categories"],
    }


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(payload: StatusCheckCreate):
    obj = StatusCheck(client_name=sanitize_text(payload.client_name))
    doc = obj.model_dump()
    doc["timestamp"] = doc["timestamp"].isoformat()
    await db.status_checks.insert_one(doc)
    return obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    docs = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    result = []
    for d in docs:
        ts = d.get("timestamp")
        if isinstance(ts, str):
            d["timestamp"] = datetime.fromisoformat(ts)
        result.append(d)
    return result


@api_router.post("/newsletter", response_model=NewsletterResponse)
async def newsletter_subscribe(request: Request, payload: NewsletterRequest):
    # Rate limit: 5 requests per minute per IP
    if _SLOWAPI and limiter:
        await limiter.check(request, "5/minute")

    existing = await db.newsletter.find_one({"email": payload.email}, {"_id": 0})
    if existing:
        ts = existing.get("subscribed_at")
        if isinstance(ts, str):
            ts = datetime.fromisoformat(ts)
        return NewsletterResponse(
            id=existing["id"],
            email=existing["email"],
            subscribed_at=ts,
        )

    record = {
        "id":             str(uuid.uuid4()),
        "email":          payload.email,
        "subscribed_at":  datetime.now(timezone.utc).isoformat(),
    }
    # Use a copy so insert_one's _id mutation doesn't affect our dict
    await db.newsletter.insert_one(record.copy())
    return NewsletterResponse(
        id=record["id"],
        email=record["email"],
        subscribed_at=datetime.fromisoformat(record["subscribed_at"]),
    )


@api_router.post("/contact", response_model=ContactResponse)
async def submit_contact(request: Request, payload: ContactRequest):
    # Rate limit: 10 requests per hour per IP
    if _SLOWAPI and limiter:
        await limiter.check(request, "10/hour")

    record = {
        "id":          str(uuid.uuid4()),
        "name":        sanitize_text(payload.name),
        "email":       payload.email,
        "subject":     sanitize_text(payload.subject),
        "message":     sanitize_text(payload.message),
        "received_at": datetime.now(timezone.utc).isoformat(),
        "ip":          request.client.host if request.client else None,
    }
    await db.contact_messages.insert_one(record.copy())
    return ContactResponse(
        id=record["id"],
        received_at=datetime.fromisoformat(record["received_at"]),
    )


@api_router.get("/stats")
async def site_stats():
    """Public lightweight stats for the frontend home page."""
    try:
        subs = await db.newsletter.count_documents({})
        msgs = await db.contact_messages.count_documents({})
    except Exception:
        logger.exception("DB error in /stats")
        raise HTTPException(status_code=503, detail="Stats temporarily unavailable")

    return {
        "calculators_online": CALC_STATS["calculators"],
        "categories":         CALC_STATS["categories"],
        "newsletter_subscribers": subs,
        "messages_received":      msgs,
    }


# ── Register router ──────────────────────────────────────────────────────────

app.include_router(api_router)


# ── CORS ─────────────────────────────────────────────────────────────────────
# SPEC: allow_credentials=True is INCOMPATIBLE with allow_origins=["*"].
# When CORS_ORIGINS contains "*", we use allow_credentials=False.

if ALLOW_WILDCARD:
    logger.warning(
        "CORS_ORIGINS contains '*' — disabling allow_credentials for spec compliance. "
        "Set explicit origin(s) in production."
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization", "X-Requested-With"],
    )
elif CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization", "X-Requested-With"],
    )
else:
    # No CORS origins configured — disallow all cross-origin requests
    logger.info(
        "CORS_ORIGINS not set — cross-origin requests will be blocked by browsers. "
        "Set CORS_ORIGINS=https://calcstructcost.com in production."
    )
