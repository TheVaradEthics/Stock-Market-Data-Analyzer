const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

export type ChartRow = {
  date: string;
  open?: number;
  high?: number;
  low?: number;
  close?: number;
  adj_close?: number;
  volume?: number;
  sma20?: number;
  sma50?: number;
  rsi14?: number;
  macd?: number;
  macd_signal?: number;
  macd_hist?: number;
  bb_upper?: number;
  bb_mid?: number;
  bb_lower?: number;
};

export type SignalData = {
  ticker: string;
  date?: string;
  signal: string;
  reason?: string;
  sma20?: number;
  sma50?: number;
  rsi14?: number;
  macd?: number;
  macd_signal?: number;
  macd_hist?: number;
  bb_upper?: number;
  bb_mid?: number;
  bb_lower?: number;
};

export type BacktestStats = {
  ticker: string;
  pnl: number;
  max_dd: number;
  sharpe: number;
  trades: number;
  win_rate: number;
  latest_signal: string;
  dates: string[];
  curve: number[];
  price: number[];
  sma20: number[];
  sma50: number[];
};

export type WatchlistItem = {
  ticker: string;
  name?: string;
  exchange?: string;
  currency?: string;
};

export type AlertItem = {
  id: string;
  ticker: string;
  rule: string;
  threshold: number;
  active: number;
  last_fired?: string | null;
};

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    cache: "no-store"
  });

  if (!res.ok) {
    let message = `Request failed: ${res.status}`;
    try {
      const data = await res.json();
      message = data?.detail || message;
    } catch {}
    throw new Error(message);
  }

  return res.json();
}

export async function refreshTicker(ticker: string) {
  return apiFetch(`/refresh/${ticker}`, { method: "POST" });
}

export async function getChart(ticker: string, days = 252): Promise<ChartRow[]> {
  return apiFetch(`/chart/${ticker}?days=${days}`);
}

export async function getSignal(ticker: string): Promise<SignalData> {
  return apiFetch(`/signal/${ticker}`);
}

export async function runBacktest(ticker: string): Promise<{ id: string; stats: BacktestStats }> {
  return apiFetch(`/backtest/sma`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ ticker })
  });
}

export async function getWatchlist(): Promise<WatchlistItem[]> {
  return apiFetch(`/watchlist`);
}

export async function getAlerts(): Promise<AlertItem[]> {
  return apiFetch(`/alerts`);
}