'use client';

import { ConflictEvent } from '@/lib/types';

interface TimelinePanelProps {
  events: ConflictEvent[];
  selectedEvent?: ConflictEvent | null;
  onSelectEvent: (event: ConflictEvent) => void;
}

const sideColors: Record<string, string> = {
  'Iran': 'bg-red-900 text-red-100',
  'Israel': 'bg-blue-900 text-blue-100',
  'USA': 'bg-green-900 text-green-100'
};

const typeIcons: Record<string, string> = {
  'airstrike': '✈️',
  'missile': '🚀',
  'attack': '💥',
  'operation': '🛡️',
  'response': '🔄',
  'incident': '⚠️'
};

export default function TimelinePanel({ events, selectedEvent, onSelectEvent }: TimelinePanelProps) {
  const sortedEvents = [...events].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
      <div className="p-4 border-b border-slate-700 bg-slate-800">
        <h2 className="text-lg font-semibold text-slate-100">Timeline</h2>
        <p className="text-sm text-slate-400">{events.length} recent incidents</p>
      </div>

      <div className="overflow-y-auto flex-1">
        <div className="space-y-2 p-3">
          {sortedEvents.map((event) => (
            <button
              key={event.id}
              onClick={() => onSelectEvent(event)}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                selectedEvent?.id === event.id
                  ? 'bg-slate-700 border-slate-500'
                  : 'bg-slate-800 border-slate-700 hover:bg-slate-750'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl flex-shrink-0">{typeIcons[event.type] || '🔔'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${sideColors[event.side]}`}>
                      {event.side}
                    </span>
                    <span className="text-xs text-slate-400">{new Date(event.date).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-100 mt-1">{event.location}</p>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">{event.description}</p>
                  {event.casualties > 0 && (
                    <p className="text-xs text-red-400 font-medium mt-1">Casualties: {event.casualties}</p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
