'use client';

import { CasualtyData } from '@/lib/types';

interface CasualtyStatsProps {
  data: CasualtyData[];
}

const sideColors: Record<string, { bg: string; text: string }> = {
  'Iran': { bg: 'bg-red-900', text: 'text-red-100' },
  'Israel': { bg: 'bg-blue-900', text: 'text-blue-100' },
  'USA': { bg: 'bg-green-900', text: 'text-green-100' }
};

export default function CasualtyStats({ data }: CasualtyStatsProps) {
  const totalDeaths = data.reduce((sum, d) => sum + d.deaths, 0);
  const totalInjured = data.reduce((sum, d) => sum + d.injured, 0);

  return (
    <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
      <div className="p-4 border-b border-slate-700 bg-slate-800">
        <h3 className="font-semibold text-slate-100">Casualty Overview</h3>
        <p className="text-xs text-slate-400">As of {new Date(data[0]?.date || Date.now()).toLocaleDateString()}</p>
      </div>

      <div className="p-4 space-y-4">
        {/* Total Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-800 rounded p-3 border border-red-800">
            <p className="text-xs text-slate-400 font-medium">TOTAL DEATHS</p>
            <p className="text-2xl font-bold text-red-400 mt-1">{totalDeaths.toLocaleString()}</p>
          </div>
          <div className="bg-slate-800 rounded p-3 border border-orange-800">
            <p className="text-xs text-slate-400 font-medium">TOTAL INJURED</p>
            <p className="text-2xl font-bold text-orange-400 mt-1">{totalInjured.toLocaleString()}</p>
          </div>
        </div>

        {/* By Side */}
        <div className="space-y-3 pt-3 border-t border-slate-700">
          {data.map((casualty) => (
            <div key={casualty.side} className={`p-3 rounded ${sideColors[casualty.side]?.bg}`}>
              <p className={`text-sm font-semibold ${sideColors[casualty.side]?.text}`}>{casualty.side}</p>
              <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                <div>
                  <p className="text-slate-300">Deaths</p>
                  <p className="font-bold text-red-300">{casualty.deaths.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-slate-300">Injured</p>
                  <p className="font-bold text-orange-300">{casualty.injured.toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
