import secrets
from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .models import (
    Book,
    Club,
    ClubMembership,
    DemoSeed,
    DiscussionBoard,
    Event,
    EventRSVP,
    JournalEntry,
    Message,
    Nomination,
    NominationVote,
    Notification,
    ReadingProgress,
    Review,
    User,
)
from .passwords import hash_password

DEMO_USERNAME = "demo_reader"
DEMO_USERNAMES = frozenset(
    {
        DEMO_USERNAME,
        "demo_amina",
        "demo_kimani",
        "demo_zuri",
        "demo_brian",
        "demo_wanjiku",
        "demo_owen",
        "demo_leah",
    }
)
_BASE_SEED_KEY = "demo_v1"
_EXPANDED_SEED_KEY = "demo_v2"


def _sample_user(db: Session, username: str, avatar_url: str) -> User:
    user = db.scalar(select(User).where(User.username == username))
    if user is None:
        user = User(
            username=username,
            password_hash=hash_password(secrets.token_urlsafe(32)),
            avatar_url=avatar_url,
            display_name=username,
        )
        db.add(user)
        db.flush()
    return user


def _claim_seed(db: Session, key: str) -> bool:
    if db.get(DemoSeed, key) is not None:
        return False
    db.add(DemoSeed(key=key))
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        return False
    return True


def _seed_base_demo_data(db: Session) -> User:
    reader = _sample_user(db, DEMO_USERNAME, "/demo/avatars/reader.svg")

    amina = _sample_user(db, "demo_amina", "/demo/avatars/amina.svg")
    kimani = _sample_user(db, "demo_kimani", "/demo/avatars/kimani.svg")

    books = [
        Book(
            owner_id=reader.id,
            title="The Map of Quiet Shores",
            author="Nia Wekesa",
            genre="Literary fiction",
            reading_status="Reading",
            rating=4,
            review_notes="A story about the places we carry with us.",
            cover_image_url="/demo/covers/quiet-shores.svg",
        ),
        Book(
            owner_id=amina.id,
            title="Lanterns at Dawn",
            author="M. A. Kamau",
            genre="Mystery",
            reading_status="To Read",
            cover_image_url="/demo/covers/lanterns.svg",
        ),
        Book(
            owner_id=kimani.id,
            title="The Last Library Garden",
            author="T. N. Barasa",
            genre="Fantasy",
            reading_status="Completed",
            rating=5,
            cover_image_url="/demo/covers/library-garden.svg",
        ),
    ]
    db.add_all(books)
    db.flush()

    clubs = [
        Club(
            name="Stories Across Nairobi",
            description="A friendly circle for thoughtful reads, lively questions, and good conversation.",
            privacy="public",
            owner_id=reader.id,
            current_read_title=books[0].title,
            current_read_author=books[0].author,
            current_read_pages=280,
        ),
        Club(
            name="The Curious Readers' Corner",
            description="Mystery, speculative fiction, and the occasional unexpected favourite.",
            privacy="public",
            owner_id=amina.id,
            current_read_title=books[1].title,
            current_read_author=books[1].author,
            current_read_pages=316,
        ),
    ]
    db.add_all(clubs)
    db.flush()

    db.add_all(
        [
            ClubMembership(club_id=clubs[0].id, user_id=reader.id, role="owner"),
            ClubMembership(club_id=clubs[0].id, user_id=amina.id, role="member"),
            ClubMembership(club_id=clubs[0].id, user_id=kimani.id, role="member"),
            ClubMembership(club_id=clubs[1].id, user_id=amina.id, role="owner"),
            ClubMembership(club_id=clubs[1].id, user_id=reader.id, role="member"),
        ]
    )
    db.flush()

    boards = [
        DiscussionBoard(
            club_id=clubs[0].id,
            title="First impressions",
            prompt="Which detail pulled you into the story?",
            kind="thread",
        ),
        DiscussionBoard(
            club_id=clubs[0].id,
            title="Chapter check-in",
            prompt="Share a favourite line or moment.",
            kind="chat",
        ),
        DiscussionBoard(
            club_id=clubs[1].id,
            title="Clues and theories",
            prompt="What do you think is really happening?",
            kind="thread",
        ),
    ]
    db.add_all(boards)
    db.flush()

    db.add_all(
        [
            Message(
                board_id=boards[0].id,
                author_id=amina.id,
                body="The opening image of the shoreline set the mood immediately.",
            ),
            Message(
                board_id=boards[0].id,
                author_id=kimani.id,
                body="I like how every character remembers the same place differently.",
            ),
            Message(
                board_id=boards[2].id,
                author_id=reader.id,
                body="The missing journal feels important, but I am not sure why yet.",
            ),
        ]
    )
    db.add_all(
        [
            ReadingProgress(club_id=clubs[0].id, user_id=reader.id, page=84, chapter="Chapter 6"),
            ReadingProgress(club_id=clubs[0].id, user_id=amina.id, page=62, chapter="Chapter 4"),
            ReadingProgress(club_id=clubs[0].id, user_id=kimani.id, page=91, chapter="Chapter 7"),
        ]
    )

    starts_at = datetime.now(UTC).replace(tzinfo=None) + timedelta(days=4)
    event = Event(
        club_id=clubs[0].id,
        title="Saturday chapter circle",
        description="A relaxed check-in about the first half of our current read.",
        location="Community reading room",
        starts_at=starts_at,
        created_by=reader.id,
    )
    nomination = Nomination(
        club_id=clubs[0].id,
        title="The Paper Moon Archive",
        author="L. A. Mwangi",
        nominated_by=amina.id,
    )
    db.add_all([event, nomination])
    db.flush()
    db.add(EventRSVP(event_id=event.id, user_id=amina.id, response="yes"))
    db.add_all(
        [
            Review(
                book_id=books[0].id,
                reviewer_id=amina.id,
                rating=4,
                reading_status="Reading",
                comment="Quietly absorbing, with lovely details to discuss.",
            ),
            Review(
                book_id=books[2].id,
                reviewer_id=reader.id,
                rating=5,
                reading_status="Completed",
                comment="A warm, imaginative story with a satisfying ending.",
            ),
        ]
    )
    db.add(
        JournalEntry(
            user_id=reader.id,
            kind="note",
            book_title=books[0].title,
            page=42,
            body="The shoreline seems to change whenever the narrator remembers home.",
        )
    )
    db.commit()
    return reader


def _seed_expanded_demo_data(db: Session, reader: User) -> None:
    amina = _sample_user(db, "demo_amina", "/demo/avatars/amina.svg")
    kimani = _sample_user(db, "demo_kimani", "/demo/avatars/kimani.svg")
    zuri = _sample_user(db, "demo_zuri", "/demo/avatars/zuri.svg")
    brian = _sample_user(db, "demo_brian", "/demo/avatars/brian.svg")
    wanjiku = _sample_user(db, "demo_wanjiku", "/demo/avatars/wanjiku.svg")
    owen = _sample_user(db, "demo_owen", "/demo/avatars/owen.svg")
    leah = _sample_user(db, "demo_leah", "/demo/avatars/leah.svg")

    books = [
        Book(
            owner_id=amina.id,
            title="A Season of Small Wonders",
            author="Miriam Otieno",
            genre="Contemporary fiction",
            reading_status="To Read",
            cover_image_url="/demo/covers/small-wonders.svg",
        ),
        Book(
            owner_id=kimani.id,
            title="Orbit of the Acacia",
            author="T. K. Muriithi",
            genre="Science fiction",
            reading_status="Reading",
            rating=4,
            cover_image_url="/demo/covers/orbit-acacia.svg",
        ),
        Book(
            owner_id=zuri.id,
            title="Saltwater Letters",
            author="W. N. Adhiambo",
            genre="Romance",
            reading_status="Completed",
            rating=5,
            cover_image_url="/demo/covers/saltwater-letters.svg",
        ),
        Book(
            owner_id=brian.id,
            title="The Gilded Key",
            author="A. K. Njoroge",
            genre="Historical mystery",
            reading_status="Reading",
            rating=4,
            cover_image_url="/demo/covers/gilded-key.svg",
        ),
        Book(
            owner_id=wanjiku.id,
            title="Moss & Moonlight",
            author="P. W. Kariuki",
            genre="Fantasy",
            reading_status="To Read",
            cover_image_url="/demo/covers/moss-moonlight.svg",
        ),
        Book(
            owner_id=owen.id,
            title="Field Notes from the Rift",
            author="Owen M. Kibet",
            genre="Nature writing",
            reading_status="Completed",
            rating=5,
            cover_image_url="/demo/covers/rift-notes.svg",
        ),
        Book(
            owner_id=leah.id,
            title="Borrowed Light",
            author="Leah A. Wambui",
            genre="Poetry",
            reading_status="Reading",
            rating=4,
            cover_image_url="/demo/covers/borrowed-light.svg",
        ),
        Book(
            owner_id=reader.id,
            title="The Shape of Tomorrow",
            author="N. K. Achieng",
            genre="Speculative fiction",
            reading_status="To Read",
            cover_image_url="/demo/covers/shape-tomorrow.svg",
        ),
        Book(
            owner_id=amina.id,
            title="Under the Jacaranda",
            author="S. M. Mwangi",
            genre="Coming-of-age",
            reading_status="Completed",
            rating=4,
            cover_image_url="/demo/covers/jacaranda.svg",
        ),
        Book(
            owner_id=kimani.id,
            title="The Glass Orchard",
            author="E. N. Barasa",
            genre="Thriller",
            reading_status="Reading",
            cover_image_url="/demo/covers/glass-orchard.svg",
        ),
    ]
    db.add_all(books)
    db.flush()

    clubs = [
        Club(
            name="Midnight Mystery Society",
            description="Clues, red herrings, and theories that change by the final chapter.",
            privacy="public",
            owner_id=zuri.id,
            current_read_title="The Gilded Key",
            current_read_author="A. K. Njoroge",
            current_read_pages=342,
        ),
        Club(
            name="Speculative Story Lab",
            description="A curious group exploring possible futures and impossible worlds.",
            privacy="public",
            owner_id=kimani.id,
            current_read_title="Orbit of the Acacia",
            current_read_author="T. K. Muriithi",
            current_read_pages=290,
        ),
        Club(
            name="Poetry & Pages",
            description="Short poems, long conversations, and room for every interpretation.",
            privacy="public",
            owner_id=leah.id,
            current_read_title="Borrowed Light",
            current_read_author="Leah A. Wambui",
            current_read_pages=148,
        ),
    ]
    db.add_all(clubs)
    db.flush()

    memberships = [
        (clubs[0], zuri, "owner"),
        (clubs[0], reader, "member"),
        (clubs[0], amina, "member"),
        (clubs[0], brian, "member"),
        (clubs[1], kimani, "owner"),
        (clubs[1], reader, "member"),
        (clubs[1], owen, "member"),
        (clubs[1], wanjiku, "member"),
        (clubs[2], leah, "owner"),
        (clubs[2], reader, "member"),
        (clubs[2], amina, "member"),
        (clubs[2], wanjiku, "member"),
    ]
    db.add_all(
        [ClubMembership(club_id=club.id, user_id=user.id, role=role) for club, user, role in memberships]
    )
    db.flush()

    boards = [
        DiscussionBoard(
            club_id=clubs[0].id,
            title="The clue board",
            prompt="Which detail do you think matters most?",
            kind="thread",
        ),
        DiscussionBoard(
            club_id=clubs[0].id,
            title="Chapter 8 reactions",
            prompt="No spoilers beyond chapter 8, please.",
            kind="chat",
        ),
        DiscussionBoard(
            club_id=clubs[1].id,
            title="Future worlds",
            prompt="Would you want to live in this version of tomorrow?",
            kind="thread",
        ),
        DiscussionBoard(
            club_id=clubs[1].id,
            title="Science & story",
            prompt="What idea felt most believable?",
            kind="chat",
        ),
        DiscussionBoard(
            club_id=clubs[2].id,
            title="A line to keep",
            prompt="Share a favourite line from this week's reading.",
            kind="thread",
        ),
    ]
    db.add_all(boards)
    db.flush()

    message_specs = [
        (boards[0], brian, "The key's engraving matches the symbol in the first chapter."),
        (boards[0], zuri, "Good catch. I noticed the same symbol on the old map."),
        (boards[1], reader, "The housekeeper knows more than she is letting on."),
        (boards[2], owen, "The floating gardens are my favourite part of the setting."),
        (boards[2], wanjiku, "I would visit, but I would not want to work there."),
        (boards[3], kimani, "The radio silence feels like the real mystery."),
        (boards[4], amina, "I keep coming back to the image of light through rain."),
        (boards[4], leah, "That image changes meaning in the last stanza."),
    ]
    db.add_all(
        [Message(board_id=board.id, author_id=user.id, body=body) for board, user, body in message_specs]
    )

    progress_specs = [
        (clubs[0], reader, 126, "Chapter 8"),
        (clubs[0], amina, 98, "Chapter 6"),
        (clubs[0], brian, 143, "Chapter 9"),
        (clubs[1], reader, 73, "Chapter 5"),
        (clubs[1], owen, 112, "Chapter 7"),
        (clubs[1], wanjiku, 56, "Chapter 4"),
        (clubs[2], reader, 61, "Poem 8"),
        (clubs[2], amina, 44, "Poem 6"),
    ]
    db.add_all(
        [
            ReadingProgress(club_id=club.id, user_id=user.id, page=page, chapter=chapter)
            for club, user, page, chapter in progress_specs
        ]
    )

    starts_at = datetime.now(UTC).replace(tzinfo=None)
    events = [
        Event(
            club_id=clubs[0].id,
            title="Mystery night: bring a theory",
            description="A friendly spoiler-safe discussion of the latest chapters.",
            location="Online reading room",
            starts_at=starts_at + timedelta(days=2),
            created_by=zuri.id,
        ),
        Event(
            club_id=clubs[1].id,
            title="Future worlds roundtable",
            description="Share one idea from the book you would bring into real life.",
            location="Community library",
            starts_at=starts_at + timedelta(days=5),
            created_by=kimani.id,
        ),
        Event(
            club_id=clubs[2].id,
            title="Sunday poetry exchange",
            description="Read a favourite poem aloud or bring a short original piece.",
            location="Garden reading space",
            starts_at=starts_at + timedelta(days=7),
            created_by=leah.id,
        ),
    ]
    db.add_all(events)
    db.flush()
    db.add_all(
        [
            EventRSVP(event_id=events[0].id, user_id=reader.id, response="yes"),
            EventRSVP(event_id=events[0].id, user_id=amina.id, response="maybe"),
            EventRSVP(event_id=events[1].id, user_id=reader.id, response="yes"),
            EventRSVP(event_id=events[1].id, user_id=owen.id, response="yes"),
            EventRSVP(event_id=events[2].id, user_id=amina.id, response="maybe"),
        ]
    )

    nominations = [
        Nomination(club_id=clubs[0].id, title="The Clockmaker's Riddle", author="A. N. Kariuki", nominated_by=brian.id),
        Nomination(club_id=clubs[0].id, title="Paper City", author="R. W. Maina", nominated_by=amina.id),
        Nomination(club_id=clubs[1].id, title="A Map of Other Suns", author="J. K. Naliaka", nominated_by=owen.id),
        Nomination(club_id=clubs[1].id, title="The Quiet Machine", author="S. T. Mugo", nominated_by=wanjiku.id),
        Nomination(club_id=clubs[2].id, title="Small Hours", author="M. A. Wekesa", nominated_by=amina.id),
    ]
    db.add_all(nominations)
    db.flush()
    db.add_all(
        [
            NominationVote(nomination_id=nominations[0].id, user_id=reader.id),
            NominationVote(nomination_id=nominations[0].id, user_id=amina.id),
            NominationVote(nomination_id=nominations[2].id, user_id=reader.id),
            NominationVote(nomination_id=nominations[4].id, user_id=wanjiku.id),
        ]
    )

    review_specs = [
        (books[0], kimani, 4, "A gentle story that makes ordinary days feel luminous."),
        (books[1], reader, 5, "Big ideas, but the friendships keep the story grounded."),
        (books[2], amina, 4, "A tender romance with a strong sense of place."),
        (books[3], reader, 4, "The clues are fair, and the setting is beautifully detailed."),
        (books[4], wanjiku, 5, "A magical forest I wanted to stay in."),
        (books[5], brian, 4, "Thoughtful nature writing with vivid field observations."),
        (books[6], reader, 5, "Compact poems that reward a second reading."),
        (books[7], owen, 4, "A surprising take on what a hopeful future might look like."),
        (books[8], leah, 4, "A warm coming-of-age story with memorable characters."),
        (books[9], zuri, 5, "A fast-paced mystery with a satisfying final reveal."),
    ]
    db.add_all(
        [
            Review(
                book_id=book.id,
                reviewer_id=reviewer.id,
                rating=rating,
                reading_status="Completed",
                comment=comment,
            )
            for book, reviewer, rating, comment in review_specs
        ]
    )

    db.add_all(
        [
            JournalEntry(
                user_id=reader.id,
                kind="quote",
                book_title=books[1].title,
                page=113,
                body="Every horizon is a question we have not learned to ask.",
            ),
            JournalEntry(
                user_id=reader.id,
                kind="note",
                book_title=books[6].title,
                page=28,
                body="The poem turns a window into a way of measuring time.",
            ),
        ]
    )
    db.add_all(
        [
            Notification(
                user_id=reader.id,
                club_id=clubs[0].id,
                kind="event",
                message="Mystery night is coming up in two days.",
            ),
            Notification(
                user_id=reader.id,
                club_id=clubs[1].id,
                kind="announcement",
                message="The next speculative story discussion is open.",
            ),
        ]
    )


def ensure_demo_data(db: Session) -> User:
    if _claim_seed(db, _BASE_SEED_KEY):
        _seed_base_demo_data(db)

    reader = db.scalar(select(User).where(User.username == DEMO_USERNAME))
    if reader is None:
        raise RuntimeError("The demo account is missing; the demo seed did not complete.")

    if _claim_seed(db, _EXPANDED_SEED_KEY):
        _seed_expanded_demo_data(db, reader)
        db.commit()

    return reader
