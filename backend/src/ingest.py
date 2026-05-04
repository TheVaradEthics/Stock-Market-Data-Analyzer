from __future__ import annotations

import datetime as dt
import sqlite3
from pathlib import Path

import pandas as pd
import yfinance as yf


def _normalize_yfinance_df(df: pd.DataFrame) -> pd.DataFrame:
    if df is None or df.empty:
        return pd.DataFrame(columns=["date", "open", "high", "low", "close", "adj_close", "volume"])

    # Handle MultiIndex columns if yfinance returns them
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = [col[0] if isinstance(col, tuple) else col for col in df.columns]

    # Reset index safely
    df = df.reset_index()

    # Normalize column names
    df.columns = [str(c).strip().lower().replace(" ", "_") for c in df.columns]

    # Possible date column names from yfinance
    possible_date_cols = ["date", "datetime", "index"]

    date_col = None
    for col in possible_date_cols:
        if col in df.columns:
            date_col = col
            break

    if date_col is None:
        raise ValueError(f"Date column not found in yfinance data. Columns received: {list(df.columns)}")

    df["date"] = pd.to_datetime(df[date_col], errors="coerce").dt.date.astype(str)

    # Normalize price/volume columns
    rename_map = {
        "adj_close": "adj_close",
        "adjclose": "adj_close",
        "close": "close",
        "open": "open",
        "high": "high",
        "low": "low",
        "volume": "volume",
    }

    normalized = pd.DataFrame()
    normalized["date"] = df["date"]

    for raw_col, final_col in rename_map.items():
        if raw_col in df.columns:
            normalized[final_col] = pd.to_numeric(df[raw_col], errors="coerce")

    # If adj_close missing, use close
    if "adj_close" not in normalized.columns and "close" in normalized.columns:
        normalized["adj_close"] = normalized["close"]

    required = ["date", "open", "high", "low", "close", "adj_close", "volume"]
    for col in required:
        if col not in normalized.columns:
            normalized[col] = None

    normalized = normalized[required].dropna(subset=["date", "open", "high", "low", "close"])
    return normalized


def fetch_daily(ticker: str, start: str = "2015-01-01", end: str | None = None) -> pd.DataFrame:
    df = yf.download(
        ticker,
        start=start,
        end=end or dt.date.today().isoformat(),
        auto_adjust=False,
        progress=False,
        group_by="column",
    )

    return _normalize_yfinance_df(df)


def upsert_symbol_metadata(db: str | Path, ticker: str) -> None:
    info = {}
    try:
        tk = yf.Ticker(ticker)
        info = tk.info or {}
    except Exception:
        info = {}

    name = info.get("longName") or info.get("shortName") or ticker
    exchange = info.get("exchange") or info.get("fullExchangeName")
    currency = info.get("currency")

    con = sqlite3.connect(db)
    cur = con.cursor()
    cur.execute(
        """
        INSERT OR REPLACE INTO symbols(ticker, name, exchange, currency)
        VALUES (?, ?, ?, ?)
        """,
        (ticker.upper(), name, exchange, currency),
    )
    con.commit()
    con.close()


def upsert_daily(db: str | Path = "db/market.db", ticker: str = "AAPL") -> dict:
    ticker = ticker.upper().strip()
    df = fetch_daily(ticker)

    if df.empty:
        return {"ok": False, "message": f"No data found for {ticker}", "rows": 0, "ticker": ticker}

    con = sqlite3.connect(db)
    cur = con.cursor()

    cur.executemany(
        """
        INSERT OR REPLACE INTO candles_daily
        (ticker, date, open, high, low, close, adj_close, volume)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [(ticker, *row) for row in df.itertuples(index=False, name=None)],
    )

    con.commit()
    con.close()

    try:
        upsert_symbol_metadata(db, ticker)
    except Exception:
        pass

    return {"ok": True, "message": "Data refreshed", "rows": len(df), "ticker": ticker}