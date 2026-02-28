'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ConflictEvent, Territory, CasualtyData, EquipmentLoss, Statistics, NewsHeadline } from '@/lib/types';
import TimelinePanel from '@/components/TimelinePanel';
import CasualtyStats from '@/components/CasualtyStats';
import EquipmentLosses from '@/components/EquipmentLosses';
import ComparisonCharts from '@/components/ComparisonCharts';
import NewsHeadlines from '@/components/NewsHeadlines';

const ConflictMap = dynamic(() => import('@/components/ConflictMap'), { ssr: false });

// ── Tiny icons ──────────────────────────────────────────
const ICONS: Record<string, string> = {
  airstrike: '✈',
  missile: '🚀',
  attack: '💥',
  operation: '🛡',
  response: '↺',
  incident: '⚠',
};

const SIDE_DOT: Record<string, string> = {
  Iran: '#f87171',
  Israel: '#60a5fa',
  USA: '#4ade80',
  Disputed: '#fbbf24',
};

export default function Dashboard() {
  const [events, setEvents] = useState<ConflictEvent[]>([]);
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [casualties, setCasualties] = useState<CasualtyData[]>([]);
  const [equipment, setEquipment] = useState<EquipmentLoss[]>([]);
  const [statistics, setStatistics] = useState<Statistics[]>([]);
  const [news, setNews] = useState<NewsHeadline[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<ConflictEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'equipment' | 'statistics' | 'news'>('overview');
  const [currentTime, setCurrentTime] = useState('');
  const [tickerNews, setTickerNews] = useState<string[]>([]);

  // Clock tick
  useEffect(() => {
    const tick = () => setCurrentTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Data fetch
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventsRes, territoriesRes, casualtiesRes, equipmentRes, statsRes, newsRes] = await Promise.all([
          fetch('/api/events'),
          fetch('/api/territory'),
          fetch('/api/casualties'),
          fetch('/api/equipment'),
          fetch('/api/statistics'),
          fetch('/api/news'),
        ]);
        const [eventsData, territoriesData, casualtiesData, equipmentData, statsData, newsData] = await Promise.all([
          eventsRes.json(), territoriesRes.json(), casualtiesRes.json(),
          equipmentRes.json(), statsRes.json(), newsRes.json(),
        ]);
        setEvents(eventsData);
        setTerritories(territoriesData);
        setCasualties(casualtiesData);
        setEquipment(equipmentData);
        setStatistics(statsData);
        setNews(newsData);
        setTickerNews(newsData.map((n: NewsHeadline) => n.headline || n.title || ''));
        setLoading(false);
      } catch (e) {
        console.error(e);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalDeaths = casualties.reduce((s, c) => s + c.deaths, 0);

  // ─── KPI cards ─────────────────────────────
  const kpis = [
    { label: 'INCIDENTS', value: events.length, color: '#60a5fa', glow: 'rgba(96,165,250,0.4)' },
    { label: 'TERRITORIES', value: territories.length, color: '#fbbf24', glow: 'rgba(251,191,36,0.4)' },
    { label: 'CASUALTIES', value: totalDeaths.toLocaleString(), color: '#f87171', glow: 'rgba(248,113,113,0.4)' },
    { label: 'ACTORS', value: statistics.length, color: '#4ade80', glow: 'rgba(74,222,128,0.4)' },
  ];

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 flex flex-col" style={{ fontFamily: "'Geist', 'Inter', sans-serif" }}>

      {/* ── HEADER / TOP BAR ─────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#020617]/90 backdrop-blur-xl">
        <div className="max-w-[1600px] mx-auto px-6 h-14 flex items-center justify-between gap-4">

          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-8 h-8">
              <div className="absolute inset-0 rounded-full border border-red-500/60 animate-ping opacity-40" />
              <div className="w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-800" />
            </div>
            <div>
              <span className="text-sm font-black tracking-widest uppercase text-slate-100">WARFARE</span>
              <span className="text-sm font-black tracking-widest uppercase text-red-500"> TRACKER</span>
              <p className="text-[9px] tracking-[0.25em] text-slate-500 uppercase leading-none mt-0.5">Real-Time Intelligence Feed</p>
            </div>
          </div>

          {/* Center status pills */}
          <div className="hidden md:flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[10px] tracking-[0.15em] uppercase text-emerald-400 bg-emerald-400/10 border border-emerald-500/20 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 status-dot" />
              Systems Online
            </span>
            <span className="flex items-center gap-1.5 text-[10px] tracking-[0.15em] uppercase text-red-400 bg-red-400/10 border border-red-500/20 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 status-dot" style={{ animationDelay: '0.4s' }} />
              ACTIVE CONFLICT
            </span>
          </div>

          {/* Clock */}
          <div className="text-right">
            <div className="font-mono text-lg font-bold text-slate-100 tracking-widest tabular-nums">{currentTime}</div>
            <div className="text-[9px] tracking-[0.2em] text-slate-500 uppercase">UTC+00:00 · {new Date().toLocaleDateString('en-GB')}</div>
          </div>
        </div>
      </header>

      {/* ── TICKER ────────────────────────────────────────────── */}
      <div className="border-b border-slate-800 bg-red-950/20 h-8 flex items-center" style={{ overflow: 'hidden' }}>
        <div className="flex-shrink-0 px-3 h-full flex items-center bg-red-600 text-[10px] font-black tracking-widest uppercase text-white z-10">
          SITREP
        </div>
        <div style={{ overflow: 'hidden', flex: 1, height: '100%', display: 'flex', alignItems: 'center' }}>
          <div className="ticker-track" style={{ fontSize: 11, color: '#cbd5e1', whiteSpace: 'nowrap', willChange: 'transform' }}>
            {[...tickerNews, ...tickerNews].map((n, i) => (
              <span key={i} style={{ marginLeft: '3rem', marginRight: '3rem', whiteSpace: 'nowrap' }}>
                <span style={{ color: '#f87171', fontWeight: 700, marginRight: 8 }}>◆</span>{n}
              </span>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
            <p className="text-slate-400 text-sm tracking-widest uppercase animate-pulse">Loading Intelligence Feed…</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 max-w-[1600px] w-full mx-auto px-6 py-6 space-y-6">

          {/* ── KPI STRIP ──────────────────────────────────────── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {kpis.map((k) => (
              <div
                key={k.label}
                className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 backdrop-blur-sm p-4"
                style={{ boxShadow: `inset 0 0 30px ${k.glow}10` }}
              >
                <div className="absolute top-0 left-0 right-0 h-px" style={{ background: `linear-gradient(to right, transparent, ${k.color}80, transparent)` }} />
                <p className="text-[10px] tracking-[0.2em] uppercase font-semibold" style={{ color: k.color }}>{k.label}</p>
                <p className="text-3xl font-black mt-1 tabular-nums" style={{ color: k.color, textShadow: `0 0 20px ${k.glow}` }}>{k.value}</p>
              </div>
            ))}
          </div>

          {/* ── MAIN GRID: Globe + Sidebar ─────────────────────── */}
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6 items-start">

            {/* Globe centre-piece */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm p-6 flex flex-col items-center gap-2 relative overflow-hidden hud-scanlines">
              {/* Corner decorations */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-blue-500/40 rounded-tl-xl" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-blue-500/40 rounded-tr-xl" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-blue-500/40 rounded-bl-xl" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-blue-500/40 rounded-br-xl" />

              <div className="absolute top-3 left-3 text-[9px] tracking-[0.25em] uppercase text-slate-600">GEO / TACTICAL</div>
              <div className="absolute top-3 right-3 flex items-center gap-1 text-[9px] tracking-[0.2em] uppercase text-yellow-500">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 status-dot" />
                TRACKING
              </div>

              <ConflictMap territories={territories} events={events} selectedEvent={selectedEvent} />
            </div>

            {/* Right sidebar: timeline */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden h-[620px] flex flex-col">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/80">
                <div>
                  <h2 className="text-xs font-black tracking-[0.2em] uppercase text-slate-100">Incident Feed</h2>
                  <p className="text-[10px] tracking-widest text-slate-500 mt-0.5">{events.length} events logged</p>
                </div>
                <span className="flex items-center gap-1 text-[10px] tracking-widest text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 status-dot" />
                  LIVE
                </span>
              </div>
              <div className="flex-1 overflow-y-auto">
                <TimelinePanel
                  events={events}
                  selectedEvent={selectedEvent}
                  onSelectEvent={setSelectedEvent}
                />
              </div>
            </div>
          </div>

          {/* ── STATS ROW ──────────────────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/80">
                <h2 className="text-xs font-black tracking-[0.2em] uppercase text-slate-100">Casualty Report</h2>
              </div>
              <div className="p-4"><CasualtyStats data={casualties} /></div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/80">
                <h2 className="text-xs font-black tracking-[0.2em] uppercase text-slate-100">Equipment Losses</h2>
              </div>
              <div className="p-4"><EquipmentLosses data={equipment} /></div>
            </div>
          </div>

          {/* ── INTEL TABS ─────────────────────────────────────── */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm overflow-hidden">
            {/* Tab bar */}
            <div className="flex border-b border-slate-800 bg-slate-900/80">
              {([
                { id: 'overview', label: 'Overview' },
                { id: 'equipment', label: 'Equipment Comparison' },
                { id: 'statistics', label: 'Force Strength' },
                { id: 'news', label: 'Intel Feed' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-3 text-[11px] font-bold tracking-[0.15em] uppercase border-b-2 transition-all ${activeTab === tab.id
                    ? 'border-blue-500 text-blue-400 bg-blue-500/5'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="p-6">
              {activeTab === 'overview' && (
                <div className="space-y-4">
                  {/* Recent events quick list */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {events.slice(0, 6).map((ev) => (
                      <button
                        key={ev.id}
                        onClick={() => setSelectedEvent(ev)}
                        className={`text-left p-3 rounded-xl border transition-all ${selectedEvent?.id === ev.id
                          ? 'border-blue-500/60 bg-blue-500/10'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                          }`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-base">{ICONS[ev.type] || '🔔'}</span>
                          <span
                            className="text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full border"
                            style={{
                              color: SIDE_DOT[ev.side] || '#94a3b8',
                              borderColor: `${SIDE_DOT[ev.side] || '#94a3b8'}40`,
                              background: `${SIDE_DOT[ev.side] || '#94a3b8'}10`,
                            }}
                          >
                            {ev.side}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-200">{ev.location}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{ev.date}</p>
                        {ev.casualties > 0 && (
                          <p className="text-[10px] text-red-400 font-bold mt-1">💀 {ev.casualties.toLocaleString()} casualties</p>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'equipment' && <ComparisonCharts data={statistics} />}

              {activeTab === 'statistics' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {statistics.map((stat) => (
                    <div key={stat.side} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ background: SIDE_DOT[stat.side] || '#94a3b8', boxShadow: `0 0 8px ${SIDE_DOT[stat.side] || '#94a3b8'}` }}
                        />
                        <p className="text-xs font-black tracking-widest uppercase" style={{ color: SIDE_DOT[stat.side] || '#94a3b8' }}>{stat.side}</p>
                      </div>
                      <div className="space-y-2 text-[11px]">
                        {[
                          { key: 'Strength Index', val: stat.militaryStrength },
                          { key: 'Personnel', val: `${(stat.activePersonnel / 1000).toFixed(0)}K` },
                          { key: 'Fighters', val: stat.equipment.fighters },
                          { key: 'Tanks', val: stat.equipment.tanks },
                          { key: 'Ships', val: stat.equipment.ships },
                        ].map(({ key, val }) => (
                          <div key={key} className="flex justify-between items-center">
                            <span className="text-slate-500 tracking-wide">{key}</span>
                            <span className="font-bold tabular-nums text-slate-200">{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'news' && <NewsHeadlines data={news} />}
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-[10px] tracking-[0.2em] text-slate-700 uppercase py-2">
            Warfare Tracker · Real-Time Intelligence Platform · Data is illustrative
          </div>
        </div>
      )}
    </main>
  );
}
