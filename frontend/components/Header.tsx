import { BarChart3, Bell, CandlestickChart, ShieldCheck } from "lucide-react";

type HeaderProps = {
  ticker: string;
};

export default function Header({ ticker }: HeaderProps) {
  return (
    <header className="glass-card-strong grid-bg rounded-[28px] p-6 md:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs tracking-[0.25em] text-slate-300 uppercase">
            <CandlestickChart className="h-4 w-4 text-cyan-400" />
            Professional Market Intelligence Dashboard
          </div>

          <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
            Stock Market Data Analyzer
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
            Analyze market data, monitor technical indicators, run backtests, and view actionable
            signals from a modern finance dashboard.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:min-w-[320px]">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <BarChart3 className="h-4 w-4 text-blue-400" />
              Active Ticker
            </div>
            <div className="mt-2 text-2xl font-semibold">{ticker}</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Bell className="h-4 w-4 text-amber-400" />
              Live Insights
            </div>
            <div className="mt-2 text-2xl font-semibold">Ready</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 col-span-2">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Dashboard Mode
            </div>
            <div className="mt-2 text-lg font-semibold">Quant Research + Visualization</div>
          </div>
        </div>
      </div>
    </header>
  );
}