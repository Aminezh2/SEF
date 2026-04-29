from __future__ import annotations

from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.models import Module
from app.seed_modules import seed_modules


def main() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        created = seed_modules(db)
        total = db.query(Module).count()
        print(f"DB bootstrap complete. Seeded new modules: {created}. Total modules: {total}.")
    finally:
        db.close()


if __name__ == "__main__":
    main()

