import { AlertItem } from "@/lib/api";

type AlertPanelProps = {
  alerts: AlertItem[];
};

export default function AlertPanel({ alerts }: AlertPanelProps) {
  return (
    <div className="glass-card rounded-[28px] p-5 md:p-6">
      <h2 className="text-xl font-semibold">Active Alerts</h2>
      <p className="mt-1 text-sm text-slate-400">Rules currently monitored by the backend</p>

      <div className="mt-5 space-y-3">
        {alerts.length === 0 ? (
          <div className="rounded-2xl bg-white/5 p-4 text-sm text-slate-400">
            No active alerts found.
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-base font-semibold">{alert.ticker}</div>
                  <div className="mt-1 text-sm text-slate-400">
                    {alert.rule} • Threshold: {alert.threshold}
                  </div>
                </div>

                <div className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-400">
                  ACTIVE
                </div>
              </div>

              <div className="mt-3 text-xs text-slate-500">
                Last fired: {alert.last_fired || "Never"}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}