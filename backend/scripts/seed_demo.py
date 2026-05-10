from app.db.init_db import create_db_and_tables, seed_demo_data
from app.db.session import SessionLocal


def main() -> None:
    create_db_and_tables()
    db = SessionLocal()
    try:
        seed_demo_data(db)
        print("Demo data is ready. Login: admin@example.com / ChangeMe123!")
    finally:
        db.close()


if __name__ == "__main__":
    main()

