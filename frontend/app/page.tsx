"use client";

import { useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import PriceChart from "@/components/PriceChart";
import BacktestCard from "@/components/BacktestCard";
import Watchlist from "@/components/Watchlist";
import SignalPanel from "@/components/SignalPanel";
import AlertPanel from "@/components/AlertPanel";
import {
  AlertItem,
  BacktestStats,
  ChartRow,
  SignalData,
  WatchlistItem,
  getAlerts,
  getChart,
  getSignal,
  getWatchlist,
  refreshTicker,
  runBacktest
} from "@/lib/api";
import { Loader2, RefreshCcw, Search, TrendingUp } from "lucide-react";

const fallbackWatchlist = [
  { ticker: "AAPL", name: "Apple Inc." },
  { ticker: "MSFT", name: "Microsoft Corporation" },
  { ticker: "NVDA", name: "NVIDIA Corporation" },
  { ticker: "GOOGL", name: "Alphabet Inc." },
  { ticker: "AMZN", name: "Amazon.com Inc." },
  { ticker: "TSLA", name: "Tesla Inc." },
  { ticker: "META", name: "Meta Platforms Inc." },
  { ticker: "NFLX", name: "Netflix Inc." },
  { ticker: "AMD", name: "Advanced Micro Devices" },
  { ticker: "INTC", name: "Intel Corporation" },
  { ticker: "ORCL", name: "Oracle Corporation" },
  { ticker: "CRM", name: "Salesforce Inc." },
  { ticker: "UBER", name: "Uber Technologies Inc." },
  { ticker: "PYPL", name: "PayPal Holdings Inc." },
  { ticker: "ADBE", name: "Adobe Inc." }
];

function formatPrice(value?: number) {
  if (value === undefined || value === null || Number.isNaN(value)) return "--";
  return `$${value.toFixed(2)}`;
}

function formatPct(value?: number) {
  if (value === undefined || value === null || Number.isNaN(value)) return "--";
  return `${(value * 100).toFixed(2)}%`;
}

export default function HomePage() {
  const [tickerInput, setTickerInput] = useState("AAPL");
  const [ticker, setTicker] = useState("AAPL");

  const [rows, setRows] = useState<ChartRow[]>([]);
  const [signal, setSignal] = useState<SignalData | null>(null);
  const [bt, setBt] = useState<BacktestStats | null>(null);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [backtesting, setBacktesting] = useState(false);
  const [error, setError] = useState("");

  const latestRow = rows.length ? rows[rows.length - 1] : null;
  const previousRow = rows.length > 1 ? rows[rows.length - 2] : null;

  const dailyMove = useMemo(() => {
    if (!latestRow?.close || !previousRow?.close) return undefined;
    return latestRow.close / previousRow.close - 1;
  }, [latestRow, previousRow]);

  async function loadDashboard(selectedTicker: string) {
    try {
      setError("");
      const [chartData, signalData, watchlistData, alertsData] = await Promise.all([
        getChart(selectedTicker),
        getSignal(selectedTicker),
        getWatchlist().catch(() => []),
        getAlerts().catch(() => [])
      ]);

      setRows(chartData);
      setSignal(signalData);
      setWatchlist(watchlistData.length ? watchlistData : fallbackWatchlist);
      setAlerts(alertsData);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load dashboard";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setLoading(true);
    setBt(null);
    loadDashboard(ticker);
  }, [ticker]);

  async function handleRefresh() {
    try {
      setRefreshing(true);
      setError("");
      await refreshTicker(ticker);
      await loadDashboard(ticker);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Refresh failed";
      setError(message);
    } finally {
      setRefreshing(false);
    }
  }

  async function handleBacktest() {
    try {
      setBacktesting(true);
      setError("");
      const result = await runBacktest(ticker);
      setBt(result.stats);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Backtest failed";
      setError(message);
    } finally {
      setBacktesting(false);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanTicker = tickerInput.trim().toUpperCase();
    if (!cleanTicker) return;
    setTicker(cleanTicker);
    setTickerInput(cleanTicker);
  }

  return (
    <main className="min-h-screen px-4 py-5 md:px-6 md:py-6">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
        <Header ticker={ticker} />

        <section className="glass-card rounded-[28px] p-5 md:p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Market Workspace</h2>
              <p className="mt-1 text-sm text-slate-400">
                Search a symbol, refresh live data, and run a quick strategy test.
              </p>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col gap-3 md:flex-row md:items-center"
            >
              <div className="flex min-w-[260px] items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  value={tickerInput}
                  onChange={(e) => setTickerInput(e.target.value.toUpperCase())}
                  placeholder="Enter ticker like AAPL"
                  className="w-full bg-transparent outline-none placeholder:text-slate-500"
                />
              </div>

              <button
                type="submit"
                className="rounded-2xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-500"
              >
                Load Symbol
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-800 px-5 py-3 font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
              >
                {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
                Refresh Data
              </button>

              <button
                type="button"
                onClick={handleBacktest}
                disabled={backtesting}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 font-medium text-white transition hover:bg-emerald-500 disabled:opacity-60"
              >
                {backtesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <TrendingUp className="h-4 w-4" />}
                Backtest SMA
              </button>
            </form>
          </div>

          {error ? (
            <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          ) : null}
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          <StatCard
            label="Latest Close"
            value={formatPrice(latestRow?.close)}
            subtext={latestRow?.date ? `As of ${latestRow.date}` : "Waiting for data"}
            tone="neutral"
          />
          <StatCard
            label="Daily Move"
            value={dailyMove !== undefined ? formatPct(dailyMove) : "--"}
            tone={dailyMove !== undefined ? (dailyMove >= 0 ? "positive" : "negative") : "neutral"}
          />
          <StatCard
            label="RSI14"
            value={latestRow?.rsi14 !== undefined ? latestRow.rsi14.toFixed(2) : "--"}
            subtext="Momentum indicator"
            tone="neutral"
          />
          <StatCard
            label="SMA20"
            value={formatPrice(latestRow?.sma20)}
            subtext="Short-term average"
            tone="positive"
          />
          <StatCard
            label="SMA50"
            value={formatPrice(latestRow?.sma50)}
            subtext="Medium-term average"
            tone="neutral"
          />
        </section>

        {loading ? (
          <div className="glass-card rounded-[28px] p-12 text-center">
            <div className="mx-auto flex w-fit items-center gap-3 rounded-full bg-white/5 px-5 py-3 text-slate-300">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading dashboard data...
            </div>
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-6">
              <PriceChart rows={rows} ticker={ticker} />
              <BacktestCard stats={bt} />
            </div>

            <div className="space-y-6">
              <SignalPanel signal={signal} />
              <AlertPanel alerts={alerts} />
            </div>
          </section>
        )}

<section>
  <Watchlist
    items={watchlist.length ? watchlist : fallbackWatchlist}
    selectedTicker={ticker}
    onSelect={(selected) => {
      setTicker(selected);
      setTickerInput(selected);
    }}
  />
</section>

          
      </div>
    </main>
  );
}