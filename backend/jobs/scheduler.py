from __future__ import annotations

import sys
from pathlib import Path

# Add backend folder to Python path
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))

from apscheduler.schedulers.blocking import BlockingScheduler
from src.alerts import evaluate_once
from src.indicators import compute_indicators
from src.ingest import upsert_daily

WATCHLIST = ["AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "TSLA", "META"]


def refresh_all() -> None:
    db_path = BASE_DIR / "db" / "market.db"

    for ticker in WATCHLIST:
        try:
            upsert_daily(str(db_path), ticker)
            compute_indicators(str(db_path), ticker)
            print(f"Updated {ticker}")
        except Exception as e:
            print(f"Failed to update {ticker}: {e}")


def run_alerts() -> None:
    db_path = BASE_DIR / "db" / "market.db"
    result = evaluate_once(str(db_path))
    print("Alert scan done:", result["fired_count"], "triggered")


if __name__ == "__main__":
    scheduler = BlockingScheduler()
    scheduler.add_job(refresh_all, "interval", hours=4)
    scheduler.add_job(run_alerts, "interval", minutes=30)

    refresh_all()
    run_alerts()
    scheduler.start()