from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Response, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..media import delete_upload, read_image
from ..models import Book, JournalEntry, User
from ..schemas import AccountDeleteIn, JournalIn, ProfileUpdate
from ..security import CurrentUser
from ..serializers import journal_out, user_out
from ..passwords import verify_password
from ..demo import DEMO_USERNAMES, DEMO_USERNAME

router = APIRouter(tags=["personal"])


@router.get("/journal")
def list_journal(user: CurrentUser, db: Session = Depends(get_db), kind: str | None = Query(None)) -> list[dict]:
    stmt = select(JournalEntry).where(JournalEntry.user_id == user.id).order_by(JournalEntry.created_at.desc())
    if kind in ("note", "quote"):
        stmt = stmt.where(JournalEntry.kind == kind)
    return [journal_out(entry) for entry in db.scalars(stmt)]


@router.post("/journal", status_code=status.HTTP_201_CREATED)
def create_journal(body: JournalIn, user: CurrentUser, db: Session = Depends(get_db)) -> dict:
    entry = JournalEntry(
        user_id=user.id,
        kind=body.kind,
        book_title=body.book_title.strip(),
        page=body.page,
        body=body.body.strip(),
    )
    db.add(entry)
    db.commit()
    return journal_out(entry)


@router.delete("/journal/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_journal(entry_id: int, user: CurrentUser, db: Session = Depends(get_db)) -> None:
    entry = db.get(JournalEntry, entry_id)
    if entry is None or entry.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Journal entry not found")
    db.delete(entry)
    db.commit()


@router.get("/profile")
def get_profile(user: CurrentUser) -> dict:
    return user_out(user)


@router.put("/profile")
def update_profile(body: ProfileUpdate, user: CurrentUser, db: Session = Depends(get_db)) -> dict:
    if user.username == DEMO_USERNAME:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "The shared demo profile cannot be changed")
    username = body.username.strip().lower()
    if username in DEMO_USERNAMES:
        raise HTTPException(status.HTTP_409_CONFLICT, "That username is reserved")
    existing = db.scalar(select(User).where(func.lower(User.username) == username, User.id != user.id))
    if existing is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "That username is already taken")
    user.username = username
    user.display_name = username
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "That username is already taken")
    return user_out(user)


@router.post("/profile/avatar")
async def upload_avatar(
    user: CurrentUser,
    db: Session = Depends(get_db),
    avatar: UploadFile = File(...),
) -> dict:
    if user.username == DEMO_USERNAME:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "The shared demo profile cannot be changed")
    data, _, content_type = await read_image(avatar, get_settings().max_avatar_bytes)
    delete_upload(user.avatar_url)
    user.avatar_data = data
    user.avatar_content_type = content_type
    user.avatar_url = f"/api/profile/avatar/{user.id}"
    db.commit()
    return user_out(user)


@router.get("/profile/avatar/{user_id}")
def get_avatar(user_id: int, db: Session = Depends(get_db)) -> Response:
    user = db.get(User, user_id)
    if user is None or user.avatar_data is None or user.avatar_content_type is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Profile picture not found")
    return Response(
        content=user.avatar_data,
        media_type=user.avatar_content_type,
        headers={"Cache-Control": "no-store"},
    )


@router.delete("/profile/avatar")
def remove_avatar(user: CurrentUser, db: Session = Depends(get_db)) -> dict:
    if user.username == DEMO_USERNAME:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "The shared demo profile cannot be changed")
    delete_upload(user.avatar_url)
    user.avatar_url = None
    user.avatar_data = None
    user.avatar_content_type = None
    db.commit()
    return user_out(user)


@router.delete("/profile")
def delete_account(body: AccountDeleteIn, user: CurrentUser, db: Session = Depends(get_db)) -> dict:
    if user.username == DEMO_USERNAME:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "The shared demo account cannot be deleted")
    if not verify_password(body.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect password")

    avatar_url = user.avatar_url
    cover_urls = db.scalars(select(Book.cover_image_url).where(Book.owner_id == user.id)).all()
    db.delete(user)
    db.commit()
    delete_upload(avatar_url)
    for cover_url in cover_urls:
        delete_upload(cover_url)
    return {"deleted": True}
