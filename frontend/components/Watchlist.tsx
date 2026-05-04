import { WatchlistItem } from "@/lib/api";

type WatchlistProps = {
  items: WatchlistItem[];
  selectedTicker: string;
  onSelect: (ticker: string) => void;
};

export default function Watchlist({
  items,
  selectedTicker,
  onSelect
}: WatchlistProps) {
  return (
    <div className="glass-card rounded-[28px] p-5 md:p-6">
      <h2 className="text-xl font-semibold">Watchlist</h2>
      <p className="mt-1 text-sm text-slate-400">Tracked symbols from the backend database</p>

      <div className="mt-5 space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl bg-white/5 p-4 text-sm text-slate-400">
            No watchlist records yet. Refresh a few tickers from the backend first.
          </div>
        ) : (
          items.map((item) => {
            const active = item.ticker === selectedTicker;
            return (
              <button
                key={item.ticker}
                onClick={() => onSelect(item.ticker)}
                className={`w-full rounded-2xl border px-4 py-4 text-left transition ${
                  active
                    ? "border-cyan-400/50 bg-cyan-500/10"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg font-semibold">{item.ticker}</div>
                    <div className="mt-1 text-xs text-slate-400">
                      {item.name || "Unknown company"}
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <div>{item.exchange || "N/A"}</div>
                    <div>{item.currency || ""}</div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}