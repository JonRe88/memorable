from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import asyncio
import logging
import os
import re
import secrets
import unicodedata
from contextlib import suppress
from datetime import datetime, timezone, timedelta
from typing import Annotated, Any, Optional

import uuid

import bcrypt
import jwt
import requests
from bson import ObjectId
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, File, UploadFile
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, BeforeValidator, ConfigDict, EmailStr, Field
from pymongo import ASCENDING, DESCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')

INDEXES: dict[str, list[IndexModel]] = {
    "users": [IndexModel([("email", ASCENDING)], name="email", unique=True)],
    "designs": [
        IndexModel([("user_id", ASCENDING), ("updated_at", DESCENDING)], name="user_updated"),
        IndexModel([("slug", ASCENDING)], name="slug", unique=True, partialFilterExpression={"slug": {"$type": "string"}}),
    ],
    "orders": [IndexModel([("user_id", ASCENDING)], name="user_id")],
    "login_attempts": [IndexModel([("identifier", ASCENDING)], name="identifier")],
    "files": [IndexModel([("file_id", ASCENDING)], name="file_id", unique=True)],
}

STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
APP_NAME = "momentia"
IMAGE_TYPES = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}
AUDIO_TYPES = {"audio/mpeg": "mp3", "audio/mp3": "mp3", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac", "audio/ogg": "ogg", "audio/wav": "wav", "audio/x-wav": "wav"}
storage_key = None


def init_storage(force: bool = False):
    global storage_key
    if storage_key and not force:
        return storage_key
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": os.environ["EMERGENT_LLM_KEY"]}, timeout=30)
    resp.raise_for_status()
    storage_key = resp.json()["storage_key"]
    return storage_key


def put_object(path: str, data: bytes, content_type: str) -> dict:
    resp = requests.put(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage(), "Content-Type": content_type}, data=data, timeout=120)
    resp.raise_for_status()
    return resp.json()


def get_object(path: str) -> tuple[bytes, str]:
    resp = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage()}, timeout=60)
    if resp.status_code == 404:
        resp = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage(force=True)}, timeout=60)
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


PyObjectId = Annotated[str, BeforeValidator(lambda v: str(v) if isinstance(v, ObjectId) else v)]


class BaseDocument(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    id: Optional[PyObjectId] = Field(default=None, alias="_id")

    @classmethod
    def from_mongo(cls, doc):
        return cls.model_validate(doc) if doc else None

    def to_mongo(self) -> dict:
        data = self.model_dump(by_alias=True, exclude={"id"})
        if self.id:
            data["_id"] = ObjectId(self.id)
        return data


class User(BaseDocument):
    email: str
    name: str
    role: str = "user"
    created_at: str


class Design(BaseDocument):
    user_id: str
    name: str
    template_id: str
    config: dict[str, Any]
    event: dict[str, Any]
    status: str = "draft"
    slug: Optional[str] = None
    published_at: Optional[str] = None
    created_at: str
    updated_at: str


class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class DesignIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    template_id: str
    config: dict[str, Any]
    event: dict[str, Any]


class PublishIn(BaseModel):
    card_name: str = Field(min_length=2)
    card_number: str
    expiry: str
    cvc: str


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def verify_password(p: str, h: str) -> bool:
    return bcrypt.checkpw(p.encode(), h.encode())


def make_token(user_id: str, kind: str, delta: timedelta) -> str:
    payload = {"sub": user_id, "type": kind, "exp": datetime.now(timezone.utc) + delta}
    return jwt.encode(payload, os.environ["JWT_SECRET"], algorithm="HS256")


def issue_tokens(response: Response, user_id: str) -> dict:
    access = make_token(user_id, "access", timedelta(minutes=15))
    refresh = make_token(user_id, "refresh", timedelta(days=7))
    response.set_cookie("access_token", access, httponly=True, secure=True, samesite="none", max_age=900, path="/")
    response.set_cookie("refresh_token", refresh, httponly=True, secure=True, samesite="none", max_age=604800, path="/")
    return {"token": access, "refresh_token": refresh}


def decode(token: str, kind: str) -> str:
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Sesión expirada")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Token inválido")
    if payload.get("type") != kind:
        raise HTTPException(401, "Token inválido")
    return payload["sub"]


async def current_user(request: Request) -> User:
    token = request.cookies.get("access_token")
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        token = auth[7:]
    if not token:
        raise HTTPException(401, "No autenticado")
    doc = await db.users.find_one({"_id": ObjectId(decode(token, "access"))}, {"password_hash": 0})
    if not doc:
        raise HTTPException(401, "Usuario no encontrado")
    return User.from_mongo(doc)


app = FastAPI()
api = APIRouter(prefix="/api")


@api.get("/")
async def root():
    return {"message": "MOMENTIA API"}


@api.post("/auth/register")
async def register(body: RegisterIn, response: Response):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(400, "Este correo ya está registrado")
    user = User(email=email, name=body.name.strip(), created_at=now_iso())
    res = await db.users.insert_one({**user.to_mongo(), "password_hash": hash_password(body.password)})
    user.id = str(res.inserted_id)
    return {"user": user.model_dump(), **issue_tokens(response, user.id)}


@api.post("/auth/login")
async def login(body: LoginIn, request: Request, response: Response):
    email = body.email.lower()
    ident = f"{request.client.host if request.client else 'x'}:{email}"
    attempt = await db.login_attempts.find_one({"identifier": ident})
    if attempt and attempt.get("count", 0) >= 5 and attempt.get("until", "") > now_iso():
        raise HTTPException(429, "Demasiados intentos. Intenta de nuevo en 15 minutos.")
    doc = await db.users.find_one({"email": email})
    if not doc or not verify_password(body.password, doc["password_hash"]):
        until = (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()
        await db.login_attempts.update_one({"identifier": ident}, {"$inc": {"count": 1}, "$set": {"until": until}}, upsert=True)
        raise HTTPException(401, "Correo o contraseña incorrectos")
    await db.login_attempts.update_one({"identifier": ident}, {"$set": {"count": 0}})
    user = User.from_mongo(doc)
    return {"user": user.model_dump(), **issue_tokens(response, user.id)}


@api.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    with suppress(Exception):
        token = token or (await request.json()).get("refresh_token")
    if not token:
        raise HTTPException(401, "No autenticado")
    user_id = decode(token, "refresh")
    if not await db.users.find_one({"_id": ObjectId(user_id)}):
        raise HTTPException(401, "Usuario no encontrado")
    return issue_tokens(response, user_id)


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/", secure=True, samesite="none")
    response.delete_cookie("refresh_token", path="/", secure=True, samesite="none")
    return {"ok": True}


@api.get("/auth/me")
async def me(user: User = Depends(current_user)):
    return user.model_dump()


async def own_design(design_id: str, user: User) -> Design:
    if not ObjectId.is_valid(design_id):
        raise HTTPException(404, "Diseño no encontrado")
    doc = await db.designs.find_one({"_id": ObjectId(design_id), "user_id": user.id, "status": {"$ne": "deleted"}})
    if not doc:
        raise HTTPException(404, "Diseño no encontrado")
    return Design.from_mongo(doc)


@api.get("/designs")
async def list_designs(user: User = Depends(current_user)):
    docs = await db.designs.find({"user_id": user.id, "status": {"$ne": "deleted"}}).sort("updated_at", -1).to_list(200)
    return [Design.from_mongo(d).model_dump() for d in docs]


@api.post("/designs")
async def create_design(body: DesignIn, user: User = Depends(current_user)):
    ts = now_iso()
    design = Design(user_id=user.id, created_at=ts, updated_at=ts, **body.model_dump())
    res = await db.designs.insert_one(design.to_mongo())
    design.id = str(res.inserted_id)
    return design.model_dump()


@api.get("/designs/{design_id}")
async def get_design(design_id: str, user: User = Depends(current_user)):
    return (await own_design(design_id, user)).model_dump()


@api.put("/designs/{design_id}")
async def update_design(design_id: str, body: DesignIn, user: User = Depends(current_user)):
    design = await own_design(design_id, user)
    update = {**body.model_dump(), "updated_at": now_iso()}
    await db.designs.update_one({"_id": ObjectId(design.id)}, {"$set": update})
    return design.model_copy(update=update).model_dump()


@api.delete("/designs/{design_id}")
async def delete_design(design_id: str, user: User = Depends(current_user)):
    design = await own_design(design_id, user)
    await db.designs.update_one({"_id": ObjectId(design.id)}, {"$set": {"status": "deleted", "updated_at": now_iso()}})
    return {"ok": True}


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:40] or "invitacion"


@api.post("/designs/{design_id}/publish")
async def publish_design(design_id: str, body: PublishIn, user: User = Depends(current_user)):
    design = await own_design(design_id, user)
    if design.status == "published":
        return design.model_dump()
    digits = re.sub(r"\D", "", body.card_number)
    if len(digits) < 15 or len(re.sub(r"\D", "", body.cvc)) < 3:
        raise HTTPException(400, "Datos de tarjeta inválidos")
    slug = f"{slugify(design.event.get('hosts') or design.name)}-{secrets.token_hex(3)}"
    ts = now_iso()
    await db.orders.insert_one({
        "user_id": user.id, "design_id": design.id, "amount": 69, "currency": "MXN",
        "card_last4": digits[-4:], "status": "paid_simulated", "created_at": ts,
    })
    update = {"status": "published", "slug": slug, "published_at": ts, "updated_at": ts}
    await db.designs.update_one({"_id": ObjectId(design.id)}, {"$set": update})
    return design.model_copy(update=update).model_dump()


@api.post("/uploads")
async def upload_image(file: UploadFile = File(...), user: User = Depends(current_user)):
    ext = IMAGE_TYPES.get(file.content_type or "") or AUDIO_TYPES.get(file.content_type or "")
    if not ext:
        raise HTTPException(400, "Formato no permitido. Usa JPG, PNG, WEBP o audio MP3, M4A, OGG, WAV.")
    data = await file.read()
    limit = 12 if file.content_type in AUDIO_TYPES else 8
    if len(data) > limit * 1024 * 1024:
        raise HTTPException(400, f"El archivo supera {limit} MB.")
    file_id = uuid.uuid4().hex
    try:
        result = await asyncio.to_thread(put_object, f"{APP_NAME}/uploads/{user.id}/{file_id}.{ext}", data, file.content_type)
    except Exception as exc:
        logger.error("upload failed: %s", exc)
        raise HTTPException(502, "No se pudo subir la imagen. Intenta de nuevo.")
    await db.files.insert_one({
        "file_id": file_id, "user_id": user.id, "storage_path": result["path"], "content_type": file.content_type,
        "original_filename": file.filename, "size": result.get("size", len(data)), "is_deleted": False, "created_at": now_iso(),
    })
    return {"id": file_id, "url": f"/api/files/{file_id}"}


@api.get("/files/{file_id}")
async def get_file(file_id: str, request: Request):
    record = await db.files.find_one({"file_id": file_id, "is_deleted": False})
    if not record:
        raise HTTPException(404, "Archivo no encontrado")
    data, _ = await asyncio.to_thread(get_object, record["storage_path"])
    headers = {"Cache-Control": "public, max-age=31536000, immutable", "Accept-Ranges": "bytes"}
    m = re.match(r"bytes=(\d*)-(\d*)", request.headers.get("range", ""))
    if m and (m.group(1) or m.group(2)):
        size = len(data)
        start = int(m.group(1)) if m.group(1) else max(0, size - int(m.group(2)))
        end = int(m.group(2)) if m.group(1) and m.group(2) else size - 1
        end = min(end, size - 1)
        if start > end:
            raise HTTPException(416, "Rango inválido")
        headers["Content-Range"] = f"bytes {start}-{end}/{size}"
        return Response(content=data[start:end + 1], status_code=206, media_type=record["content_type"], headers=headers)
    return Response(content=data, media_type=record["content_type"], headers=headers)


def ics_escape(t: str) -> str:
    return (t or "").replace("\\", "\\\\").replace(",", "\\,").replace(";", "\\;").replace("\n", "\\n")


@api.get("/calendar.ics")
async def calendar_ics(title: str, start: str, end: str, location: str = "", description: str = ""):
    if not re.fullmatch(r"\d{8}T\d{6}", start) or not re.fullmatch(r"\d{8}T\d{6}", end):
        raise HTTPException(400, "Fecha inválida")
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    body = "\r\n".join([
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MOMENTIA//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
        "BEGIN:VTIMEZONE", "TZID:America/Mexico_City", "BEGIN:STANDARD", "DTSTART:19700101T000000",
        "TZOFFSETFROM:-0600", "TZOFFSETTO:-0600", "TZNAME:CST", "END:STANDARD", "END:VTIMEZONE",
        "BEGIN:VEVENT", f"UID:{uuid.uuid4().hex}@momentia", f"DTSTAMP:{stamp}",
        f"DTSTART;TZID=America/Mexico_City:{start}", f"DTEND;TZID=America/Mexico_City:{end}",
        f"SUMMARY:{ics_escape(title[:200])}", f"DESCRIPTION:{ics_escape(description[:1000])}", f"LOCATION:{ics_escape(location[:300])}",
        "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Recordatorio", "END:VALARM",
        "END:VEVENT", "END:VCALENDAR", "",
    ])
    return Response(content=body, media_type="text/calendar; charset=utf-8", headers={"Content-Disposition": 'inline; filename="invitacion-momentia.ics"'})


@api.get("/public/{slug}")
async def public_invitation(slug: str):
    doc = await db.designs.find_one({"slug": slug, "status": "published"})
    if not doc:
        raise HTTPException(404, "Invitación no encontrada")
    d = Design.from_mongo(doc)
    return {"slug": d.slug, "name": d.name, "template_id": d.template_id, "config": d.config, "event": d.event}


app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


async def seed_admin():
    email = os.environ["ADMIN_EMAIL"]
    if not await db.users.find_one({"email": email}):
        user = User(email=email, name="Admin", role="admin", created_at=now_iso())
        await db.users.insert_one({**user.to_mongo(), "password_hash": hash_password(os.environ["ADMIN_PASSWORD"])})


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await seed_admin()
    try:
        await asyncio.to_thread(init_storage)
    except Exception as exc:
        logger.error("Storage init failed: %s", exc)


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
