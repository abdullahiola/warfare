'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ConflictEvent, Territory, CasualtyData, EquipmentLoss, Statistics, NewsHeadline } from '@/lib/types';
import TimelinePanel from '@/components/TimelinePanel';
import CasualtyStats from '@/components/CasualtyStats';
import EquipmentLosses from '@/components/EquipmentLosses';
import ComparisonCharts from '@/components/ComparisonCharts';
import NewsHeadlines from '@/components/NewsHeadlines';

// Dynamic import to avoid SSR issues with globe.gl / Three.js
const ConflictMap = dynamic(() => import('@/components/ConflictMap'), { ssr: false });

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
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    setCurrentTime(new Date().toLocaleTimeString());
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventsRes, territoriesRes, casualtiesRes, equipmentRes, statsRes, newsRes] = await Promise.all([
          fetch('/api/events'),
          fetch('/api/territory'),
          fetch('/api/casualties'),
          fetch('/api/equipment'),
          fetch('/api/statistics'),
          fetch('/api/news')
        ]);

        const [eventsData, territoriesData, casualtiesData, equipmentData, statsData, newsData] = await Promise.all([
          eventsRes.json(),
          territoriesRes.json(),
          casualtiesRes.json(),
          equipmentRes.json(),
          statsRes.json(),
          newsRes.json()
        ]);

        setEvents(eventsData);
        setTerritories(territoriesData);
        setCasualties(casualtiesData);
        setEquipment(equipmentData);
        setStatistics(statsData);
        setNews(newsData);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-100">Conflict Tracker</h1>
              <p className="text-sm text-slate-400">Real-time monitoring of regional military activities</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Last updated: {currentTime}</p>
              <p className="text-xs text-slate-400">{events.length} incidents tracked</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {loading ? (
          <div className="flex items-center justify-center min-h-[600px]">
            <div className="text-center">
              <p className="text-slate-400">Loading conflict data...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Map and Timeline Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
              {/* Map - 70% */}
              <div className="lg:col-span-2">
                <ConflictMap
                  territories={territories}
                  events={events}
                  selectedEvent={selectedEvent}
                />
              </div>

              {/* Timeline - 30% */}
              <div>
                <TimelinePanel
                  events={events}
                  selectedEvent={selectedEvent}
                  onSelectEvent={setSelectedEvent}
                />
              </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <CasualtyStats data={casualties} />
              </div>
              <div>
                <EquipmentLosses data={equipment} />
              </div>
            </div>

            {/* Tabbed Content */}
            <div className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
              {/* Tabs */}
              <div className="border-b border-slate-700 bg-slate-800">
                <div className="flex">
                  {[
                    { id: 'overview' as const, label: 'Overview' },
                    { id: 'equipment' as const, label: 'Equipment Comparison' },
                    { id: 'statistics' as const, label: 'Military Strength' },
                    { id: 'news' as const, label: 'News' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                        ? 'border-blue-500 text-blue-400'
                        : 'border-transparent text-slate-400 hover:text-slate-300'
                        }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === 'overview' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { label: 'Total Events', value: events.length, color: 'bg-slate-800' },
                        { label: 'Territories', value: territories.length, color: 'bg-slate-800' },
                        { label: 'Total Deaths', value: casualties.reduce((sum, c) => sum + c.deaths, 0).toLocaleString(), color: 'bg-red-900' }
                      ].map((stat, i) => (
                        <div key={i} className={`${stat.color} p-4 rounded-lg border border-slate-700`}>
                          <p className="text-sm text-slate-400 font-medium">{stat.label}</p>
                          <p className="text-2xl font-bold text-slate-100 mt-2">{stat.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'equipment' && (
                  <ComparisonCharts data={statistics} />
                )}

                {activeTab === 'statistics' && (
                  <div>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      {statistics.map(stat => (
                        <div key={stat.side} className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                          <p className="text-sm font-semibold text-slate-300">{stat.side}</p>
                          <div className="mt-3 space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-slate-400">Strength Index</span>
                              <span className="font-bold text-slate-100">{stat.militaryStrength}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Personnel</span>
                              <span className="font-bold text-slate-100">{(stat.activePersonnel / 1000).toFixed(0)}K</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Fighters</span>
                              <span className="font-bold text-slate-100">{stat.equipment.fighters}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Tanks</span>
                              <span className="font-bold text-slate-100">{stat.equipment.tanks}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Ships</span>
                              <span className="font-bold text-slate-100">{stat.equipment.ships}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'news' && (
                  <NewsHeadlines data={news} />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
