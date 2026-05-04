from __future__ import annotations

import datetime as dt
import json
import sqlite3
import uuid

import numpy as np
import pandas as pd


def run_sma_backtest(
    db: str = "db/market.db",
    ticker: str = "AAPL",
    fee_bps: int = 5,
    start: str | None = None,
    end: str | None = None,
) -> dict:
    ticker = ticker.upper().strip()
    con = sqlite3.connect(db)

    df = pd.read_sql_query(
        """
        SELECT c.date, c.close, i.sma20, i.sma50
        FROM candles_daily c
        JOIN indicators_daily i
          ON c.ticker = i.ticker AND c.date = i.date
        WHERE c.ticker = ?
        ORDER BY c.date
        """,
        con,
        params=[ticker],
    )
    con.close()

    if df.empty:
        return {"error": f"No joined market + indicator data found for {ticker}"}

    if start:
        df = df[df["date"] >= start]
    if end:
        df = df[df["date"] <= end]

    df = df.dropna().reset_index(drop=True)

    if df.empty:
        return {"error": f"No backtestable rows for {ticker} in selected date range"}

    signal = (df["sma20"] > df["sma50"]).astype(int)
    position = signal.shift(1).fillna(0)

    returns = df["close"].pct_change().fillna(0.0)
    gross_strategy_returns = position * returns

    turnover = (position.diff().abs().fillna(0.0) > 0).astype(int)
    cost = turnover * (fee_bps / 10000.0)

    net_returns = gross_strategy_returns - cost
    equity = (1 + net_returns).cumprod()

    pnl = float(equity.iloc[-1] - 1)

    daily = equity.pct_change().fillna(0.0)
    sharpe = float(np.sqrt(252) * (daily.mean() / (daily.std() + 1e-9)))

    peak = equity.cummax()
    drawdown = equity / peak - 1
    max_dd = float(drawdown.min())

    trades = int(turnover.sum())

    trade_returns = net_returns[turnover == 1]
    win_rate = float((trade_returns > 0).mean()) if trades > 0 and len(trade_returns) > 0 else 0.0

    latest_signal = "BUY" if signal.iloc[-1] == 1 else "SELL"

    return {
        "ticker": ticker,
        "pnl": pnl,
        "max_dd": max_dd,
        "sharpe": sharpe,
        "trades": trades,
        "win_rate": win_rate,
        "latest_signal": latest_signal,
        "dates": df["date"].tolist(),
        "curve": equity.round(6).tolist(),
        "price": df["close"].round(4).tolist(),
        "sma20": df["sma20"].round(4).tolist(),
        "sma50": df["sma50"].round(4).tolist(),
    }


def save_backtest(
    db: str,
    name: str,
    params: dict,
    ticker: str,
    stats: dict,
) -> str:
    backtest_id = str(uuid.uuid4())
    created_at = dt.datetime.utcnow().isoformat()

    con = sqlite3.connect(db)
    cur = con.cursor()

    cur.execute(
        """
        INSERT INTO backtests
        (id, name, params_json, start, end, ticker, pnl, max_dd, sharpe, trades, win_rate, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            backtest_id,
            name,
            json.dumps(params),
            params.get("start"),
            params.get("end"),
            ticker.upper(),
            stats.get("pnl"),
            stats.get("max_dd"),
            stats.get("sharpe"),
            stats.get("trades"),
            stats.get("win_rate"),
            created_at,
        ),
    )

    con.commit()
    con.close()
    return backtest_id