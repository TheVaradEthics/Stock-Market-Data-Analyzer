from __future__ import annotations

import sqlite3

import pandas as pd
from ta.momentum import RSIIndicator
from ta.trend import MACD, SMAIndicator
from ta.volatility import BollingerBands


def compute_indicators(db: str = "db/market.db", ticker: str = "AAPL") -> dict:
    ticker = ticker.upper().strip()
    con = sqlite3.connect(db)

    df = pd.read_sql_query(
        """
        SELECT date, close
        FROM candles_daily
        WHERE ticker = ?
        ORDER BY date
        """,
        con,
        params=[ticker],
    )

    if df.empty:
        con.close()
        return {"ok": False, "message": f"No candle data found for {ticker}", "rows": 0, "ticker": ticker}

    s = pd.to_numeric(df["close"], errors="coerce")

    macd_obj = MACD(s)
    bb = BollingerBands(s, window=20, window_dev=2)

    out = pd.DataFrame(
        {
            "date": df["date"],
            "sma20": SMAIndicator(s, window=20).sma_indicator(),
            "sma50": SMAIndicator(s, window=50).sma_indicator(),
            "rsi14": RSIIndicator(s, window=14).rsi(),
            "macd": macd_obj.macd(),
            "macd_signal": macd_obj.macd_signal(),
            "macd_hist": macd_obj.macd_diff(),
            "bb_upper": bb.bollinger_hband(),
            "bb_mid": bb.bollinger_mavg(),
            "bb_lower": bb.bollinger_lband(),
        }
    ).dropna()

    cur = con.cursor()
    cur.executemany(
        """
        INSERT OR REPLACE INTO indicators_daily
        (ticker, date, sma20, sma50, rsi14, macd, macd_signal, macd_hist, bb_upper, bb_mid, bb_lower)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [(ticker, *row) for row in out.itertuples(index=False, name=None)],
    )

    con.commit()
    con.close()

    return {"ok": True, "message": "Indicators computed", "rows": len(out), "ticker": ticker}


def signal_from_rows(prev_row: dict, now_row: dict) -> str:
    buy = prev_row["sma20"] < prev_row["sma50"] and now_row["sma20"] >= now_row["sma50"]
    sell = prev_row["sma20"] > prev_row["sma50"] and now_row["sma20"] <= now_row["sma50"]

    if buy:
        return "BUY"
    if sell:
        return "SELL"
    return "HOLD"


def latest_signal(db: str = "db/market.db", ticker: str = "AAPL") -> dict:
    ticker = ticker.upper().strip()
    con = sqlite3.connect(db)

    df = pd.read_sql_query(
        """
        SELECT date, sma20, sma50, rsi14, macd, macd_signal, macd_hist, bb_upper, bb_mid, bb_lower
        FROM indicators_daily
        WHERE ticker = ?
        ORDER BY date
        """,
        con,
        params=[ticker],
    )

    con.close()

    if len(df) < 2:
        return {"ticker": ticker, "signal": "HOLD", "reason": "Not enough indicator history"}

    prev_row = df.iloc[-2].to_dict()
    now_row = df.iloc[-1].to_dict()
    sig = signal_from_rows(prev_row, now_row)

    return {
        "ticker": ticker,
        "date": now_row["date"],
        "signal": sig,
        "sma20": now_row["sma20"],
        "sma50": now_row["sma50"],
        "rsi14": now_row["rsi14"],
        "macd": now_row["macd"],
        "macd_signal": now_row["macd_signal"],
        "macd_hist": now_row["macd_hist"],
        "bb_upper": now_row["bb_upper"],
        "bb_mid": now_row["bb_mid"],
        "bb_lower": now_row["bb_lower"],
    }