import asyncio
import json
import hashlib
import hmac
import logging
import os
import re
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from pathlib import Path
from typing import Literal, Optional
from urllib.parse import urlparse

import bcrypt
import boto3
import jwt
import requests
from fastapi import APIRouter, Depends, FastAPI, File, Header, HTTPException, Request, UploadFile
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

logger = logging.getLogger(__name__)
API_PREFIX = "/api"
PRICE_MXN = Decimal("79.00")
MAX_IMAGE_SIZE = 8 * 1024 * 1024
MAX_AUDIO_SIZE = 12 * 1024 * 1024
IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
AUDIO_TYPES = {
    "audio/mpeg", "audio/mp3", "audio/mp4", "audio/x-m4a",
    "audio/aac", "audio/ogg", "audio/wav", "audio/x-wav",
}

database_url = os.environ.get("DATABASE_URL")
if database_url and database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql+asyncpg://", 1)
elif database_url and database_url.startswith("postgresql://"):
    database_url = database_url.replace("postgresql://", "postgresql+asyncpg://", 1)

engine = create_async_engine(database_url, pool_pre_ping=True) if database_url else None
SessionLocal = async_sessionmaker(engine, expire_on_commit=False) if engine else None

app = FastAPI(title="Momentia API")
api_router = APIRouter(prefix=API_PREFIX)


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)


class RefreshRequest(BaseModel):
    refresh_token: str


class DesignRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    template_id: str = Field(min_length=1, max_length=120)
    config: dict
    event: dict


class RSVPRequest(BaseModel):
    guest_name: str = Field(min_length=1, max_length=120)
    attending: Literal["si", "no", "quiza"]
    guests_count: int = Field(default=1, ge=1, le=20)
    message: str = Field(default="", max_length=1000)
    email: str = Field(default="", max_length=320)
    phone: str = Field(default="", max_length=40)


async def get_db():
    if SessionLocal is None:
        raise HTTPException(503, "Configura DATABASE_URL para habilitar la API")
    async with SessionLocal() as session:
        yield session


def _jwt_secret() -> str:
    secret = os.environ.get("JWT_SECRET", "")
    if len(secret) < 32:
        raise HTTPException(503, "Configura JWT_SECRET con al menos 32 caracteres")
    return secret


def _make_token(user_id: str, token_type: str, lifetime: timedelta) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {"sub": user_id, "type": token_type, "iat": now, "exp": now + lifetime},
        _jwt_secret(),
        algorithm="HS256",
    )


def _token_pair(user_id: str) -> dict:
    return {
        "token": _make_token(user_id, "access", timedelta(minutes=15)),
        "refresh_token": _make_token(user_id, "refresh", timedelta(days=7)),
    }


def _decode_token(token: str, expected_type: str) -> str:
    secret = _jwt_secret()
    try:
        claims = jwt.decode(token, secret, algorithms=["HS256"])
    except jwt.InvalidTokenError as exc:
        raise HTTPException(401, "Sesión inválida o vencida") from exc
    if claims.get("type") != expected_type or not claims.get("sub"):
        raise HTTPException(401, "Sesión inválida o vencida")
    return claims["sub"]


async def require_user(
    authorization: Optional[str] = Header(default=None),
    db: AsyncSession = Depends(get_db),
) -> dict:
    scheme, _, token = (authorization or "").partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(401, "Inicia sesión para continuar")
    user_id = _decode_token(token, "access")
    result = await db.execute(
        text("select id, name, email, role from public.users where id = :id"),
        {"id": user_id},
    )
    user = result.mappings().first()
    if not user:
        raise HTTPException(401, "La cuenta ya no existe")
    return dict(user)


def _user_payload(row) -> dict:
    return {"user_id": row["id"], "name": row["name"], "email": row["email"], "role": row["role"]}


def _design_payload(row) -> dict:
    return {
        "id": str(row["id"]),
        "user_id": row["user_id"],
        "name": row["name"],
        "template_id": row["template_id"],
        "config": row["config"],
        "event": row["event"],
        "status": row["status"],
        "slug": row["slug"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def _slugify(value: str) -> str:
    text_value = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")[:48]
    return f"{text_value or 'invitacion'}-{secrets.token_hex(4)}"


def _mp_headers() -> dict:
    token = os.environ.get("MP_ACCESS_TOKEN", "")
    if not token:
        raise HTTPException(503, "Mercado Pago no está configurado")
    return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}


def _is_public_https_url(value: str) -> bool:
    parsed = urlparse(value)
    return parsed.scheme == "https" and bool(parsed.netloc) and parsed.username is None and parsed.password is None


def _valid_mp_webhook_signature(request: Request, payment_id: str) -> bool:
    secret = os.environ.get("MP_WEBHOOK_SECRET", "")
    if not secret:
        return False
    signature = request.headers.get("x-signature", "")
    request_id = request.headers.get("x-request-id", "")
    parts = {}
    for part in signature.split(","):
        key, separator, value = part.strip().partition("=")
        if separator:
            parts[key] = value
    timestamp, supplied = parts.get("ts"), parts.get("v1")
    if not timestamp or not supplied or not request_id:
        return False
    manifest = f"id:{payment_id};request-id:{request_id};ts:{timestamp};"
    expected = hmac.new(secret.encode(), manifest.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, supplied)


def _r2_client():
    required = ("R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET_NAME")
    if not all(os.environ.get(key) for key in required):
        raise HTTPException(503, "El almacenamiento de archivos no está configurado")
    return boto3.client(
        "s3",
        endpoint_url=f"https://{os.environ['R2_ACCOUNT_ID']}.r2.cloudflarestorage.com",
        aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
        aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
        region_name="auto",
    )


async def _find_design(db: AsyncSession, design_id: str, user_id: str):
    result = await db.execute(
        text(
            "select id, user_id, name, template_id, config, event, status, slug, created_at, updated_at "
            "from public.momentia_designs where id = cast(:id as uuid) and user_id = :user_id"
        ),
        {"id": design_id, "user_id": user_id},
    )
    row = result.mappings().first()
    if not row:
        raise HTTPException(404, "Diseño no encontrado")
    return row


async def _publish_payment(db: AsyncSession, payment_data: dict):
    external_reference = str(payment_data.get("external_reference") or "")
    if not external_reference:
        return None
    result = await db.execute(
        text(
            "select id, user_id, design_id, amount, currency from public.momentia_payments "
            "where external_reference = :reference"
        ),
        {"reference": external_reference},
    )
    payment = result.mappings().first()
    if not payment:
        return None

    amount = payment_data.get("transaction_amount")
    if (
        payment_data.get("status") != "approved"
        or payment_data.get("currency_id") != payment["currency"]
        or amount is None
        or Decimal(str(amount)) != Decimal(str(payment["amount"]))
    ):
        return None

    now = datetime.now(timezone.utc)
    design_result = await db.execute(
        text(
            "select id, user_id, name, template_id, config, event, status, slug, created_at, updated_at "
            "from public.momentia_designs where id = cast(:id as uuid) and user_id = :user_id"
        ),
        {"id": str(payment["design_id"]), "user_id": payment["user_id"]},
    )
    design = design_result.mappings().first()
    if not design:
        return None

    await db.execute(
        text(
            "update public.momentia_payments set status = 'approved', payment_id = :payment_id, "
            "approved_at = :approved_at where external_reference = :reference"
        ),
        {
            "payment_id": str(payment_data.get("id", "")),
            "approved_at": now.isoformat(),
            "reference": external_reference,
        },
    )
    if design["status"] != "published":
        await db.execute(
            text(
                "update public.momentia_designs set status = 'published', slug = :slug, "
                "published_at = :published_at, updated_at = :updated_at where id = cast(:id as uuid)"
            ),
            {
                "slug": _slugify(design["name"]),
                "published_at": now,
                "updated_at": now,
                "id": str(design["id"]),
            },
        )
    await db.commit()
    updated = await _find_design(db, str(design["id"]), payment["user_id"])
    return _design_payload(updated)


def _fetch_mp_payment(payment_id: str) -> dict:
    response = requests.get(
        f"https://api.mercadopago.com/v1/payments/{payment_id}",
        headers=_mp_headers(),
        timeout=15,
    )
    response.raise_for_status()
    return response.json()


@api_router.get("/")
async def root():
    return {"message": "Momentia API"}


@api_router.post("/auth/register")
async def register(data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    _jwt_secret()
    if len(data.password.encode()) > 72 or len(data.name.strip()) < 2:
        raise HTTPException(422, "Revisa el nombre y la contraseña")
    user_id = str(uuid.uuid4())
    email = str(data.email).lower()
    password_hash = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt()).decode()
    try:
        result = await db.execute(
            text(
                "insert into public.users (id, email, name, role, created_at, password_hash) "
                "values (:id, :email, :name, 'user', :created_at, :password_hash) "
                "returning id, name, email, role"
            ),
            {
                "id": user_id,
                "email": email,
                "name": data.name.strip(),
                "created_at": datetime.now(timezone.utc).isoformat(),
                "password_hash": password_hash,
            },
        )
        user = dict(result.mappings().one())
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        if "unique" in str(exc.orig).lower() or "duplicate" in str(exc.orig).lower():
            raise HTTPException(409, "Ya existe una cuenta con ese correo") from exc
        raise
    return {**_token_pair(user_id), "user": _user_payload(user)}


@api_router.post("/auth/login")
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    _jwt_secret()
    if len(data.password.encode()) > 72:
        raise HTTPException(401, "Correo o contraseña incorrectos")
    result = await db.execute(
        text("select id, name, email, role, password_hash from public.users where email = :email"),
        {"email": str(data.email).lower()},
    )
    user = result.mappings().first()
    if not user or not bcrypt.checkpw(data.password.encode(), user["password_hash"].encode()):
        raise HTTPException(401, "Correo o contraseña incorrectos")
    return {**_token_pair(user["id"]), "user": _user_payload(user)}


@api_router.post("/auth/refresh")
async def refresh(data: RefreshRequest, db: AsyncSession = Depends(get_db)):
    user_id = _decode_token(data.refresh_token, "refresh")
    result = await db.execute(
        text("select id, name, email, role from public.users where id = :id"),
        {"id": user_id},
    )
    user = result.mappings().first()
    if not user:
        raise HTTPException(401, "La cuenta ya no existe")
    return {**_token_pair(user_id), "user": _user_payload(user)}


@api_router.get("/auth/me")
async def auth_me(user: dict = Depends(require_user)):
    return _user_payload(user)


@api_router.post("/auth/logout")
async def logout(user: dict = Depends(require_user)):
    return {"ok": True}


@api_router.get("/designs")
async def list_designs(user: dict = Depends(require_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        text(
            "select id, user_id, name, template_id, config, event, status, slug, created_at, updated_at "
            "from public.momentia_designs where user_id = :user_id order by updated_at desc"
        ),
        {"user_id": user["user_id"]},
    )
    return [_design_payload(row) for row in result.mappings().all()]


@api_router.post("/designs")
async def create_design(data: DesignRequest, user: dict = Depends(require_user), db: AsyncSession = Depends(get_db)):
    design_id = str(uuid.uuid4())
    result = await db.execute(
        text(
            "insert into public.momentia_designs (id, user_id, name, template_id, config, event) "
            "values (cast(:id as uuid), :user_id, :name, :template_id, cast(:config as jsonb), cast(:event as jsonb)) "
            "returning id, user_id, name, template_id, config, event, status, slug, created_at, updated_at"
        ),
        {
            "id": design_id,
            "user_id": user["user_id"],
            "name": data.name,
            "template_id": data.template_id,
            "config": json.dumps(data.config),
            "event": json.dumps(data.event),
        },
    )
    row = result.mappings().one()
    await db.commit()
    return _design_payload(row)


@api_router.get("/designs/{design_id}")
async def get_design(design_id: str, user: dict = Depends(require_user), db: AsyncSession = Depends(get_db)):
    return _design_payload(await _find_design(db, design_id, user["user_id"]))


@api_router.put("/designs/{design_id}")
async def update_design(
    design_id: str,
    data: DesignRequest,
    user: dict = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    await _find_design(db, design_id, user["user_id"])
    result = await db.execute(
        text(
            "update public.momentia_designs set name = :name, template_id = :template_id, "
            "config = cast(:config as jsonb), event = cast(:event as jsonb), "
            "updated_at = :updated_at where id = cast(:id as uuid) and user_id = :user_id "
            "returning id, user_id, name, template_id, config, event, status, slug, created_at, updated_at"
        ),
        {
            "id": design_id,
            "user_id": user["user_id"],
            "name": data.name,
            "template_id": data.template_id,
            "config": json.dumps(data.config),
            "event": json.dumps(data.event),
            "updated_at": datetime.now(timezone.utc),
        },
    )
    row = result.mappings().one()
    await db.commit()
    return _design_payload(row)


@api_router.delete("/designs/{design_id}")
async def delete_design(design_id: str, user: dict = Depends(require_user), db: AsyncSession = Depends(get_db)):
    await _find_design(db, design_id, user["user_id"])
    result = await db.execute(
        text("delete from public.momentia_designs where id = cast(:id as uuid) and user_id = :user_id"),
        {"id": design_id, "user_id": user["user_id"]},
    )
    await db.commit()
    if not result.rowcount:
        raise HTTPException(404, "Diseño no encontrado")
    return {"ok": True}


@api_router.get("/designs/{design_id}/rsvps")
async def list_rsvps(design_id: str, user: dict = Depends(require_user), db: AsyncSession = Depends(get_db)):
    await _find_design(db, design_id, user["user_id"])
    result = await db.execute(
        text(
            "select id, design_id as invitation_id, guest_name, attending, guests_count, message, email, phone, created_at "
            "from public.momentia_rsvps where design_id = cast(:design_id as uuid) order by created_at desc limit 1000"
        ),
        {"design_id": design_id},
    )
    return [dict(row) for row in result.mappings().all()]


@api_router.get("/public/{slug}")
async def get_public_design(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        text(
            "select id, name, template_id, config, event, status, slug, created_at, updated_at "
            "from public.momentia_designs where slug = :slug and status = 'published'"
        ),
        {"slug": slug},
    )
    row = result.mappings().first()
    if not row:
        raise HTTPException(404, "Invitación no encontrada")
    return _design_payload({**dict(row), "user_id": ""})


@api_router.post("/public/{slug}/rsvp")
async def create_rsvp(slug: str, data: RSVPRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        text("select id from public.momentia_designs where slug = :slug and status = 'published'"),
        {"slug": slug},
    )
    design = result.mappings().first()
    if not design:
        raise HTTPException(404, "Invitación no disponible")
    rsvp_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    await db.execute(
        text(
            "insert into public.momentia_rsvps "
            "(id, design_id, guest_name, attending, guests_count, message, email, phone, created_at) "
            "values (:id, cast(:design_id as uuid), :guest_name, :attending, :guests_count, :message, :email, :phone, :created_at)"
        ),
        {
            "id": rsvp_id,
            "design_id": str(design["id"]),
            **data.model_dump(),
            "created_at": created_at,
        },
    )
    await db.commit()
    return {"id": rsvp_id, **data.model_dump(), "invitation_id": str(design["id"]), "created_at": created_at}


@api_router.get("/mp/config")
async def payment_config():
    app_url = os.environ.get("PUBLIC_APP_URL", "")
    api_url = os.environ.get("PUBLIC_API_URL", "")
    configured = (
        bool(os.environ.get("MP_ACCESS_TOKEN"))
        and _is_public_https_url(app_url)
        and _is_public_https_url(api_url)
        and bool(os.environ.get("CORS_ORIGINS"))
    )
    return {
        "configured": configured,
        "reason": None if configured else "Configura Mercado Pago y las URLs públicas en el servidor para habilitar el checkout.",
    }


@api_router.post("/designs/{design_id}/checkout")
async def create_checkout(
    design_id: str,
    user: dict = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    design = await _find_design(db, design_id, user["user_id"])
    if design["status"] == "published":
        return {"published": True}

    app_url = os.environ.get("PUBLIC_APP_URL", "").rstrip("/")
    api_url = os.environ.get("PUBLIC_API_URL", "").rstrip("/")
    headers = _mp_headers()
    if not _is_public_https_url(app_url) or not _is_public_https_url(api_url):
        raise HTTPException(503, "Configura PUBLIC_APP_URL y PUBLIC_API_URL con URLs HTTPS públicas")

    external_reference = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    await db.execute(
        text(
            "insert into public.momentia_payments "
            "(id, external_reference, user_id, design_id, amount, currency, status, created_at) "
            "values (:id, :reference, :user_id, cast(:design_id as uuid), :amount, 'MXN', 'pending', :created_at)"
        ),
        {
            "id": external_reference,
            "reference": external_reference,
            "user_id": user["user_id"],
            "design_id": design_id,
            "amount": PRICE_MXN,
            "created_at": created_at,
        },
    )
    await db.commit()

    payload = {
        "items": [{
            "title": f"Publicación de invitación · {design['name'][:80]}",
            "quantity": 1,
            "currency_id": "MXN",
            "unit_price": float(PRICE_MXN),
        }],
        "external_reference": external_reference,
        "back_urls": {
            "success": f"{app_url}/publicar/{design_id}?order={external_reference}&status=success",
            "failure": f"{app_url}/publicar/{design_id}?order={external_reference}&status=failure",
            "pending": f"{app_url}/publicar/{design_id}?order={external_reference}&status=pending",
        },
        "auto_return": "approved",
        "notification_url": f"{api_url}{API_PREFIX}/mp/webhook",
        "metadata": {"design_id": design_id, "user_id": user["user_id"]},
    }
    try:
        response = await asyncio.to_thread(
            requests.post,
            "https://api.mercadopago.com/checkout/preferences",
            headers=headers,
            json=payload,
            timeout=15,
        )
        response.raise_for_status()
        preference = response.json()
    except (requests.RequestException, ValueError) as exc:
        await db.execute(
            text("update public.momentia_payments set status = 'checkout_error' where external_reference = :reference"),
            {"reference": external_reference},
        )
        await db.commit()
        logger.exception("Mercado Pago preference creation failed")
        raise HTTPException(502, "No se pudo iniciar el checkout") from exc

    await db.execute(
        text("update public.momentia_payments set preference_id = :preference where external_reference = :reference"),
        {"preference": preference.get("id"), "reference": external_reference},
    )
    await db.commit()
    return {
        "published": False,
        "checkout_url": preference.get("init_point"),
        "test_checkout_url": preference.get("sandbox_init_point"),
        "test_mode": os.environ.get("MP_ACCESS_TOKEN", "").startswith("TEST-"),
    }


@api_router.get("/mp/orders/{external_reference}/verify")
async def verify_payment(
    external_reference: str,
    user: dict = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        text(
            "select id, user_id, design_id, status from public.momentia_payments "
            "where external_reference = :reference and user_id = :user_id"
        ),
        {"reference": external_reference, "user_id": user["user_id"]},
    )
    payment = result.mappings().first()
    if not payment:
        raise HTTPException(404, "Pago no encontrado")
    try:
        search = await asyncio.to_thread(
            requests.get,
            "https://api.mercadopago.com/v1/payments/search",
            headers=_mp_headers(),
            params={"external_reference": external_reference, "sort": "date_created", "criteria": "desc"},
            timeout=15,
        )
        search.raise_for_status()
        results = search.json().get("results", [])
        design = None
        status = "pending"
        for payment_data in results:
            if str(payment_data.get("external_reference")) != external_reference:
                continue
            status = payment_data.get("status", "pending")
            if status == "approved":
                design = await _publish_payment(db, payment_data)
                if design:
                    break
                status = "rejected"
        return {"status": status, "design": design}
    except (requests.RequestException, ValueError) as exc:
        logger.exception("Mercado Pago payment verification failed")
        raise HTTPException(502, "No se pudo verificar el pago con Mercado Pago") from exc


@api_router.post("/mp/webhook")
async def mercado_pago_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    payload = await request.json()
    payment_id = (payload.get("data") or {}).get("id") or payload.get("id")
    if not payment_id:
        return {"status": "ignored"}
    if not _valid_mp_webhook_signature(request, str(payment_id)):
        raise HTTPException(401, "Firma de notificación inválida")
    try:
        payment_data = await asyncio.to_thread(_fetch_mp_payment, str(payment_id))
        await _publish_payment(db, payment_data)
    except (requests.RequestException, ValueError) as exc:
        logger.exception("Mercado Pago webhook verification failed")
        raise HTTPException(502, "No se pudo verificar la notificación de pago") from exc
    return {"status": "ok"}


@api_router.post("/uploads")
async def upload_file(
    request: Request,
    file: UploadFile = File(...),
    user: dict = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    content_type = (file.content_type or "").lower()
    if content_type not in IMAGE_TYPES | AUDIO_TYPES:
        raise HTTPException(415, "Formato de archivo no permitido")
    limit = MAX_IMAGE_SIZE if content_type in IMAGE_TYPES else MAX_AUDIO_SIZE
    content = await file.read(limit + 1)
    if not content or len(content) > limit:
        raise HTTPException(413, "El archivo supera el límite permitido")

    file_id = secrets.token_urlsafe(24)
    storage_path = f"{user['user_id']}/{file_id}"
    client = _r2_client()
    try:
        await asyncio.to_thread(
            client.put_object,
            Bucket=os.environ["R2_BUCKET_NAME"],
            Key=storage_path,
            Body=content,
            ContentType=content_type,
        )
    except Exception as exc:
        logger.exception("R2 upload failed")
        raise HTTPException(502, "No se pudo guardar el archivo") from exc

    created_at = datetime.now(timezone.utc).isoformat()
    await db.execute(
        text(
            "insert into public.files "
            "(file_id, user_id, storage_path, content_type, original_filename, size, created_at) "
            "values (:file_id, :user_id, :storage_path, :content_type, :filename, :size, :created_at)"
        ),
        {
            "file_id": file_id,
            "user_id": user["user_id"],
            "storage_path": storage_path,
            "content_type": content_type,
            "filename": Path(file.filename or "upload").name[:255],
            "size": len(content),
            "created_at": created_at,
        },
    )
    await db.commit()
    return {"id": file_id, "url": f"{str(request.base_url).rstrip('/')}{API_PREFIX}/files/{file_id}"}


@api_router.get("/files/{file_id}")
async def get_file(file_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        text("select storage_path from public.files where file_id = :file_id and is_deleted = false"),
        {"file_id": file_id},
    )
    file_record = result.mappings().first()
    if not file_record:
        raise HTTPException(404, "Archivo no encontrado")
    client = _r2_client()
    try:
        url = await asyncio.to_thread(
            client.generate_presigned_url,
            "get_object",
            Params={"Bucket": os.environ["R2_BUCKET_NAME"], "Key": file_record["storage_path"]},
            ExpiresIn=3600,
        )
    except Exception as exc:
        logger.exception("R2 read URL generation failed")
        raise HTTPException(502, "No se pudo abrir el archivo") from exc
    return RedirectResponse(url)


app.include_router(api_router)
origins = [origin.strip() for origin in os.environ.get("CORS_ORIGINS", "http://localhost:3000").split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.on_event("shutdown")
async def shutdown_database():
    if engine:
        await engine.dispose()
