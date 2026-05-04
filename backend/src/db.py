from __future__ import annotations

import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DB_DIR = BASE_DIR / "db"
DB_PATH = DB_DIR / "market.db"
SCHEMA_PATH = DB_DIR / "schema.sql"


def ensure_db_dir() -> None:
    DB_DIR.mkdir(parents=True, exist_ok=True)


def get_connection() -> sqlite3.Connection:
    ensure_db_dir()
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    return con


def init_db() -> None:
    ensure_db_dir()
    with sqlite3.connect(DB_PATH) as con:
        with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
            con.executescript(f.read())
        con.commit()