from __future__ import annotations

import datetime as dt
import sqlite3
import uuid


def fire_alert(text: str) -> None:
    print("ALERT:", text)


def create_alert(
    db: str = "db/market.db",
    ticker: str = "AAPL",
    rule: str = "RSI_LT",
    threshold: float = 30.0,
) -> dict:
    ticker = ticker.upper().strip()
    rule = rule.upper().strip()
    alert_id = str(uuid.uuid4())

    con = sqlite3.connect(db)
    cur = con.cursor()
    cur.execute(
        """
        INSERT INTO alerts(id, ticker, rule, threshold, active, last_fired)
        VALUES (?, ?, ?, ?, 1, NULL)
        """,
        (alert_id, ticker, rule, threshold),
    )
    con.commit()
    con.close()

    return {"ok": True, "id": alert_id, "ticker": ticker, "rule": rule, "threshold": threshold}


def list_alerts(db: str = "db/market.db", active_only: bool = True) -> list[dict]:
    con = sqlite3.connect(db)
    con.row_factory = sqlite3.Row

    if active_only:
        rows = con.execute("SELECT * FROM alerts WHERE active = 1 ORDER BY ticker, rule").fetchall()
    else:
        rows = con.execute("SELECT * FROM alerts ORDER BY ticker, rule").fetchall()

    con.close()
    return [dict(r) for r in rows]


def evaluate_once(db: str = "db/market.db") -> dict:
    con = sqlite3.connect(db)
    cur = con.cursor()

    alerts = cur.execute(
        """
        SELECT id, ticker, rule, threshold, last_fired
        FROM alerts
        WHERE active = 1
        """
    ).fetchall()

    fired = []

    for aid, ticker, rule, thr, last_fired in alerts:
        row = cur.execute(
            """
            SELECT i.rsi14, i.bb_lower, c.close, c.date
            FROM indicators_daily i
            JOIN candles_daily c
              ON c.ticker = i.ticker AND c.date = i.date
            WHERE i.ticker = ?
            ORDER BY c.date DESC
            LIMIT 1
            """,
            (ticker,),
        ).fetchone()

        if not row:
            continue

        rsi, bb_lower, close, date = row

        ok = (
            (rule == "RSI_LT" and rsi is not None and rsi < thr)
            or (rule == "CLOSE_LT_BBLOWER" and bb_lower is not None and close < bb_lower)
        )

        if ok:
            text = f"{ticker} {rule} triggered on {date}: close={close:.2f}, rsi={(rsi or 0):.2f}"
            fire_alert(text)

            cur.execute(
                "UPDATE alerts SET last_fired = ? WHERE id = ?",
                (dt.datetime.utcnow().isoformat(), aid),
            )

            fired.append(
                {
                    "id": aid,
                    "ticker": ticker,
                    "rule": rule,
                    "threshold": thr,
                    "message": text,
                }
            )

    con.commit()
    con.close()

    return {"ok": True, "fired_count": len(fired), "fired": fired}