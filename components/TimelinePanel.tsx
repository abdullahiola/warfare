'use client';

import { ConflictEvent } from '@/lib/types';

interface TimelinePanelProps {
  events: ConflictEvent[];
  selectedEvent?: ConflictEvent | null;
  onSelectEvent: (event: ConflictEvent) => void;
}

const SIDE_COLORS: Record<string, { dot: string; pill: string }> = {
  Iran: { dot: '#f87171', pill: 'bg-red-500/10 text-red-400 border-red-500/25' },
  Israel: { dot: '#60a5fa', pill: 'bg-blue-500/10 text-blue-400 border-blue-500/25' },
  USA: { dot: '#4ade80', pill: 'bg-green-500/10 text-green-400 border-green-500/25' },
};

const TYPE_ICONS: Record<string, string> = {
  airstrike: '✈',
  missile: '🚀',
  attack: '💥',
  operation: '🛡',
  response: '↺',
  incident: '⚠',
};

export default function TimelinePanel({ events, selectedEvent, onSelectEvent }: TimelinePanelProps) {
  const sorted = [...events].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const colors = (side: string) => SIDE_COLORS[side] ?? { dot: '#94a3b8', pill: 'bg-slate-500/10 text-slate-400 border-slate-500/25' };

  return (
    <div className="space-y-1 p-2">
      {sorted.map((ev, i) => {
        const c = colors(ev.side);
        const isSelected = selectedEvent?.id === ev.id;
        return (
          <button
            key={ev.id}
            onClick={() => onSelectEvent(ev)}
            className={`w-full text-left p-3 rounded-lg border transition-all duration-150 ${isSelected
                ? 'border-blue-500/50 bg-blue-500/8 shadow-lg shadow-blue-900/20'
                : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-800/60'
              }`}
          >
            <div className="flex items-start gap-2.5">
              {/* Dot */}
              <div className="mt-0.5 flex-shrink-0 flex flex-col items-center gap-1">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: c.dot, boxShadow: `0 0 6px ${c.dot}` }}
                />
                {i < sorted.length - 1 && (
                  <div className="w-px h-4 bg-slate-800" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm">{TYPE_ICONS[ev.type] || '🔔'}</span>
                  <span className={`text-[9px] font-bold tracking-[0.15em] uppercase px-2 py-0.5 rounded-full border ${c.pill}`}>
                    {ev.side}
                  </span>
                  <span className="text-[9px] tracking-wide text-slate-600 ml-auto font-mono">
                    {new Date(ev.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-slate-200 mt-1 truncate">{ev.location}</p>
                <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">{ev.description}</p>
                {ev.casualties > 0 && (
                  <p className="text-[10px] text-red-400 font-bold mt-1">
                    💀 {ev.casualties.toLocaleString()} casualties
                  </p>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
