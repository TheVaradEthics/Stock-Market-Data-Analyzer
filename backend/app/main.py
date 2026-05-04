from __future__ import annotations

import sqlite3

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from src.alerts import create_alert, evaluate_once, list_alerts
from src.backtest import run_sma_backtest, save_backtest
from src.db import init_db
from src.indicators import compute_indicators, latest_signal
from src.ingest import upsert_daily
from src.portfolio import add_transaction, get_positions, list_transactions

DB = "db/market.db"

app = FastAPI(
    title="Stock Market Data Analyzer API",
    version="1.0.0",
    description="Backend for stock ingestion, indicators, backtesting, portfolio tracking, and alerts",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def q(sql: str, params=()) -> list[dict]:
    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    rows = con.execute(sql, params).fetchall()
    con.close()
    return [dict(r) for r in rows]


@app.on_event("startup")
def startup_event() -> None:
    init_db()


@app.get("/")
def root():
    return {
        "message": "Stock Market Data Analyzer API",
        "docs": "/docs",
        "status": "running",
    }


@app.post("/refresh/{ticker}")
def refresh_ticker(ticker: str):
    ticker = ticker.upper().strip()

    try:
        ingest_result = upsert_daily(DB, ticker)
        if not ingest_result["ok"]:
            raise HTTPException(status_code=404, detail=ingest_result["message"])

        indicator_result = compute_indicators(DB, ticker)

        return {
            "ok": True,
            "ticker": ticker,
            "ingest": ingest_result,
            "indicators": indicator_result,
            "signal": latest_signal(DB, ticker),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Refresh failed for {ticker}: {str(e)}")


@app.get("/chart/{ticker}")
def chart(ticker: str, days: int = 252):
    ticker = ticker.upper().strip()

    try:
        rows = q(
            """
            SELECT
                c.date,
                c.open,
                c.high,
                c.low,
                c.close,
                c.adj_close,
                c.volume,
                i.sma20,
                i.sma50,
                i.rsi14,
                i.macd,
                i.macd_signal,
                i.macd_hist,
                i.bb_upper,
                i.bb_mid,
                i.bb_lower
            FROM candles_daily c
            LEFT JOIN indicators_daily i
              ON i.ticker = c.ticker AND i.date = c.date
            WHERE c.ticker = ?
            ORDER BY c.date DESC
            LIMIT ?
            """,
            [ticker, days],
        )

        return list(reversed(rows))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chart fetch failed for {ticker}: {str(e)}")


@app.get("/watchlist")
def watchlist():
    try:
        rows = q(
            """
            SELECT s.ticker, s.name, s.exchange, s.currency
            FROM symbols s
            ORDER BY s.ticker
            """
        )
        return rows
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Watchlist fetch failed: {str(e)}")


@app.get("/signal/{ticker}")
def signal(ticker: str):
    ticker = ticker.upper().strip()

    try:
        return latest_signal(DB, ticker)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Signal fetch failed for {ticker}: {str(e)}")


class BacktestReq(BaseModel):
    ticker: str = Field(..., examples=["AAPL"])
    fee_bps: int = 5
    start: str | None = None
    end: str | None = None


@app.post("/backtest/sma")
def backtest_sma(req: BacktestReq):
    try:
        stats = run_sma_backtest(DB, req.ticker, req.fee_bps, req.start, req.end)
        if "error" in stats:
            raise HTTPException(status_code=404, detail=stats["error"])

        backtest_id = save_backtest(DB, "SMA20>50", req.model_dump(), req.ticker, stats)
        return {"id": backtest_id, "stats": stats}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Backtest failed: {str(e)}")


@app.get("/backtests")
def get_backtests():
    try:
        return q("SELECT * FROM backtests ORDER BY created_at DESC")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Backtests fetch failed: {str(e)}")


class PortfolioTxReq(BaseModel):
    ticker: str
    side: str
    qty: float
    price: float
    fees: float = 0.0
    ts: str | None = None


@app.post("/portfolio/tx")
def portfolio_tx(req: PortfolioTxReq):
    try:
        result = add_transaction(
            DB,
            ticker=req.ticker,
            side=req.side,
            qty=req.qty,
            price=req.price,
            fees=req.fees,
            ts=req.ts,
        )
        if not result["ok"]:
            raise HTTPException(status_code=400, detail=result["message"])
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Portfolio transaction failed: {str(e)}")


@app.get("/portfolio/tx")
def portfolio_transactions():
    try:
        return list_transactions(DB)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Portfolio transactions fetch failed: {str(e)}")


@app.get("/positions")
def positions():
    try:
        return get_positions(DB)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Positions fetch failed: {str(e)}")


class AlertReq(BaseModel):
    ticker: str
    rule: str
    threshold: float


@app.post("/alerts")
def add_alert(req: AlertReq):
    try:
        return create_alert(DB, ticker=req.ticker, rule=req.rule, threshold=req.threshold)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Alert creation failed: {str(e)}")


@app.get("/alerts")
def get_alerts():
    try:
        return list_alerts(DB, active_only=True)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Alerts fetch failed: {str(e)}")


@app.post("/alerts/evaluate")
def evaluate_alerts():
    try:
        return evaluate_once(DB)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Alert evaluation failed: {str(e)}")