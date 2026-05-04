import { BacktestStats } from "@/lib/api";

type BacktestCardProps = {
  stats: BacktestStats | null;
};

function pct(v?: number) {
  if (v === undefined || v === null || Number.isNaN(v)) return "--";
  return `${(v * 100).toFixed(2)}%`;
}

export default function BacktestCard({ stats }: BacktestCardProps) {
  return (
    <div className="glass-card rounded-[28px] p-5 md:p-6">
      <h2 className="text-xl font-semibold">Backtest Result</h2>
      <p className="mt-1 text-sm text-slate-400">SMA20 / SMA50 crossover strategy summary</p>

      {!stats ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/5 p-5 text-sm text-slate-400">
          Run the backtest to view PnL, drawdown, Sharpe ratio, trade count, and win rate.
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-white/5 p-4">
            <div className="text-xs text-slate-400">PnL</div>
            <div className={`mt-2 text-xl font-bold ${stats.pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
              {pct(stats.pnl)}
            </div>
          </div>

          <div className="rounded-2xl bg-white/5 p-4">
            <div className="text-xs text-slate-400">Max Drawdown</div>
            <div className="mt-2 text-xl font-bold text-red-400">{pct(stats.max_dd)}</div>
          </div>

          <div className="rounded-2xl bg-white/5 p-4">
            <div className="text-xs text-slate-400">Sharpe Ratio</div>
            <div className="mt-2 text-xl font-bold text-cyan-400">{stats.sharpe.toFixed(2)}</div>
          </div>

          <div className="rounded-2xl bg-white/5 p-4">
            <div className="text-xs text-slate-400">Trades</div>
            <div className="mt-2 text-xl font-bold text-white">{stats.trades}</div>
          </div>

          <div className="rounded-2xl bg-white/5 p-4">
            <div className="text-xs text-slate-400">Win Rate</div>
            <div className="mt-2 text-xl font-bold text-emerald-400">{pct(stats.win_rate)}</div>
          </div>

          <div className="rounded-2xl bg-white/5 p-4">
            <div className="text-xs text-slate-400">Latest Signal</div>
            <div
              className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                stats.latest_signal === "BUY"
                  ? "bg-green-500/15 text-green-400"
                  : "bg-red-500/15 text-red-400"
              }`}
            >
              {stats.latest_signal}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}