from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User
from ..schemas import LegacyMigrationIn, LoginIn, RegisterIn
from ..security import CurrentUser, create_access_token
from ..serializers import user_out
from ..demo import DEMO_USERNAMES, ensure_demo_data
from ..passwords import hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])

RESERVED_USERNAMES = DEMO_USERNAMES


def _token_response(user: User) -> dict:
    return {"accessToken": create_access_token(user), "tokenType": "bearer", "user": user_out(user)}


@router.post("/guest")
def create_guest_session(db: Session = Depends(get_db)) -> dict:
    user = ensure_demo_data(db)
    return _token_response(user)


@router.post("/register")
def register(body: RegisterIn, db: Session = Depends(get_db)) -> dict:
    username = body.username.strip().lower()
    if username in RESERVED_USERNAMES:
        raise HTTPException(status.HTTP_409_CONFLICT, "That username is reserved")
    if db.scalar(select(User).where(func.lower(User.username) == username)) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "That username is already taken")
    user = User(
        username=username,
        password_hash=hash_password(body.password),
        display_name=username,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "That username is already taken")
    db.refresh(user)
    return _token_response(user)


@router.post("/login")
def login(body: LoginIn, db: Session = Depends(get_db)) -> dict:
    username = body.username.strip().lower()
    user = db.scalar(select(User).where(func.lower(User.username) == username))
    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect username or password")
    return _token_response(user)


@router.post("/migrate")
def migrate_legacy_account(body: LegacyMigrationIn, db: Session = Depends(get_db)) -> dict:
    username = body.username.strip().lower()
    if username in RESERVED_USERNAMES:
        raise HTTPException(status.HTTP_409_CONFLICT, "That username is reserved")
    if db.scalar(select(User).where(func.lower(User.username) == username)) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "That username is already taken")

    user = db.scalar(select(User).where(func.lower(User.email) == body.email.strip().lower()))
    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect legacy email or password")

    user.username = username
    user.display_name = username
    user.email = None
    user.bio = ""
    user.favorite_genres = ""
    user.reading_goal = 0
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "That username is already taken")
    return _token_response(user)


@router.get("/me")
def me(user: CurrentUser) -> dict:
    return user_out(user)
