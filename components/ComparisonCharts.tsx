'use client';

import { Statistics } from '@/lib/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface ComparisonChartsProps {
  data: Statistics[];
}

const sideColors: Record<string, string> = {
  'Iran': '#dc2626',
  'Israel': '#2563eb',
  'USA': '#16a34a'
};

export default function ComparisonCharts({ data }: ComparisonChartsProps) {
  // Prepare data for military strength comparison
  const strengthData = data.map(s => ({
    side: s.side,
    strength: s.militaryStrength,
    personnel: Math.floor(s.activePersonnel / 1000), // in thousands
    fill: sideColors[s.side]
  }));

  // Prepare data for equipment comparison
  const equipmentData = data.map(s => ({
    side: s.side,
    Fighters: s.equipment.fighters,
    Tanks: s.equipment.tanks,
    Ships: s.equipment.ships,
    Missiles: Math.floor(s.equipment.missiles / 100), // scale down for visibility
    fill: sideColors[s.side]
  }));

  // Prepare radar data
  const radarData = data.map(s => ({
    side: s.side,
    strength: s.militaryStrength,
    personnel: Math.floor(s.activePersonnel / 10000), // scale down
    fighters: s.equipment.fighters / 10, // scale down
    tanks: s.equipment.tanks / 50, // scale down
    missiles: s.equipment.missiles / 100 // scale down
  }));

  return (
    <div className="space-y-4">
      {/* Military Strength */}
      <div className="bg-slate-900 rounded-lg border border-slate-700 p-4">
        <h3 className="font-semibold text-slate-100 mb-4">Military Strength Index</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={strengthData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="side" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
              labelStyle={{ color: '#e2e8f0' }}
            />
            <Bar dataKey="strength" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Equipment Comparison */}
      <div className="bg-slate-900 rounded-lg border border-slate-700 p-4">
        <h3 className="font-semibold text-slate-100 mb-4">Equipment Inventory</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={equipmentData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="side" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
              labelStyle={{ color: '#e2e8f0' }}
            />
            <Legend />
            <Bar dataKey="Fighters" stackId="a" fill="#3b82f6" />
            <Bar dataKey="Tanks" stackId="a" fill="#ef4444" />
            <Bar dataKey="Ships" stackId="a" fill="#10b981" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Overall Comparison Radar */}
      <div className="bg-slate-900 rounded-lg border border-slate-700 p-4">
        <h3 className="font-semibold text-slate-100 mb-4">Overall Military Capabilities</h3>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#475569" />
            <PolarAngleAxis dataKey="side" stroke="#94a3b8" />
            <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#94a3b8" />
            <Radar name="Iran" dataKey="strength" stroke="#dc2626" fill="#dc2626" fillOpacity={0.25} />
            <Radar name="Israel" dataKey="strength" stroke="#2563eb" fill="#2563eb" fillOpacity={0.25} />
            <Radar name="USA" dataKey="strength" stroke="#16a34a" fill="#16a34a" fillOpacity={0.25} />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
