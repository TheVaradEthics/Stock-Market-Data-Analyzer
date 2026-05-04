import { SignalData } from "@/lib/api";

type SignalPanelProps = {
  signal: SignalData | null;
};

function safeNumber(v?: number) {
  return v === undefined || v === null || Number.isNaN(v) ? "--" : v.toFixed(2);
}

export default function SignalPanel({ signal }: SignalPanelProps) {
  const tone =
    signal?.signal === "BUY"
      ? "bg-green-500/15 text-green-400"
      : signal?.signal === "SELL"
        ? "bg-red-500/15 text-red-400"
        : "bg-slate-500/15 text-slate-300";

  return (
    <div className="glass-card rounded-[28px] p-5 md:p-6">
      <h2 className="text-xl font-semibold">Signal & Indicators</h2>
      <p className="mt-1 text-sm text-slate-400">Latest rule-based market reading</p>

      {!signal ? (
        <div className="mt-5 rounded-2xl bg-white/5 p-4 text-sm text-slate-400">
          No signal data loaded.
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-400">Current Signal</div>
              <div className={`mt-2 inline-flex rounded-full px-4 py-2 text-sm font-semibold ${tone}`}>
                {signal.signal}
              </div>
            </div>

            <div className="text-right text-sm text-slate-400">
              <div>{signal.ticker}</div>
              <div>{signal.date || "--"}</div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/5 p-4">
              <div className="text-xs text-slate-400">SMA20</div>
              <div className="mt-2 text-lg font-semibold">{safeNumber(signal.sma20)}</div>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <div className="text-xs text-slate-400">SMA50</div>
              <div className="mt-2 text-lg font-semibold">{safeNumber(signal.sma50)}</div>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <div className="text-xs text-slate-400">RSI14</div>
              <div className="mt-2 text-lg font-semibold">{safeNumber(signal.rsi14)}</div>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <div className="text-xs text-slate-400">MACD</div>
              <div className="mt-2 text-lg font-semibold">{safeNumber(signal.macd)}</div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}