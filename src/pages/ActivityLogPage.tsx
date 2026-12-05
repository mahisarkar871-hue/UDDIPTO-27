import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { subscribeActivityLogs } from '../services/orderService';
import type { ActivityLogEntry } from '../types/order';
import { toJsDate } from '../utils/pricing';

export function ActivityLogPage() {
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeActivityLogs(
      (data) => {
        setLogs(data);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F4E8D0]">
          Admin Activity Log
        </h1>
        <p className="text-sm text-[#A0A0A0] mt-1">
          Immutable audit trail of order creations, updates, payment settlements, deletions, and admin changes.
        </p>
      </div>

      {loading && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-16 rounded-xl border border-[#C9A45C]/15 bg-[#0D111A] animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && logs.length === 0 && (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-[#0D111A] py-14 px-6 text-center">
          <History className="h-9 w-9 text-[#C9A45C] mx-auto mb-3 opacity-80" />
          <h2 className="font-serif text-lg font-semibold text-[#F4E8D0]">
            No activity recorded yet
          </h2>
          <p className="text-xs text-[#A0A0A0] mt-1">
            Every admin mutation automatically writes a permanent log entry here.
          </p>
        </div>
      )}

      {!loading && logs.length > 0 && (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-[#0D111A] divide-y divide-[#C9A45C]/10">
          {logs.map((entry) => {
            const dt = toJsDate(entry.timestamp);
            const formatted =
              Number.isNaN(dt.getTime()) || dt.getTime() === 0
                ? 'Just now'
                : dt.toLocaleString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

            return (
              <div
                key={entry.logId}
                className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#C9A45C]">
                      {entry.action}
                    </span>
                    <span className="text-[#A0A0A0]" aria-hidden="true">·</span>
                    <span className="text-[#F4E8D0]/85">{entry.adminEmail}</span>
                  </div>
                  <p className="text-sm text-[#F4E8D0]">{entry.summary}</p>
                </div>

                <div className="text-xs text-[#A0A0A0] font-mono tabular-nums whitespace-nowrap shrink-0">
                  {formatted}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
