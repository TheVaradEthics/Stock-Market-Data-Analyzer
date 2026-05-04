from __future__ import annotations

import datetime as dt
import sqlite3
import uuid

import pandas as pd


def add_transaction(
    db: str = "db/market.db",
    ticker: str = "AAPL",
    side: str = "BUY",
    qty: float = 1.0,
    price: float = 0.0,
    fees: float = 0.0,
    ts: str | None = None,
) -> dict:
    ticker = ticker.upper().strip()
    side = side.upper().strip()

    if side not in {"BUY", "SELL"}:
        return {"ok": False, "message": "side must be BUY or SELL"}

    tx_id = str(uuid.uuid4())
    ts = ts or dt.datetime.utcnow().isoformat()

    con = sqlite3.connect(db)
    cur = con.cursor()
    cur.execute(
        """
        INSERT INTO portfolio_tx(id, ticker, ts, side, qty, price, fees)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (tx_id, ticker, ts, side, qty, price, fees),
    )
    con.commit()
    con.close()

    return {"ok": True, "id": tx_id, "ticker": ticker, "side": side}


def list_transactions(db: str = "db/market.db") -> list[dict]:
    con = sqlite3.connect(db)
    con.row_factory = sqlite3.Row
    rows = con.execute("SELECT * FROM portfolio_tx ORDER BY ts DESC").fetchall()
    con.close()
    return [dict(r) for r in rows]


def get_positions(db: str = "db/market.db") -> list[dict]:
    con = sqlite3.connect(db)

    df = pd.read_sql_query(
        """
        SELECT ticker, ts, side, qty, price, fees
        FROM portfolio_tx
        ORDER BY ts
        """,
        con,
    )

    if df.empty:
        con.close()
        return []

    df["signed_qty"] = df.apply(lambda r: r["qty"] if r["side"] == "BUY" else -r["qty"], axis=1)
    df["cash_flow"] = df.apply(
        lambda r: -(r["qty"] * r["price"] + r["fees"]) if r["side"] == "BUY" else (r["qty"] * r["price"] - r["fees"]),
        axis=1,
    )

    pos = (
        df.groupby("ticker", as_index=False)
        .agg(
            qty=("signed_qty", "sum"),
            avg_trade_price=("price", "mean"),
            net_cash_flow=("cash_flow", "sum"),
        )
        .sort_values("ticker")
    )

    con.close()
    return pos.to_dict(orient="records")