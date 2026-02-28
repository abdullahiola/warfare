'use client';

import { EquipmentLoss } from '@/lib/types';

interface EquipmentLossesProps {
  data: EquipmentLoss[];
}

const sideColors: Record<string, string> = {
  'Iran': 'text-red-400',
  'Israel': 'text-blue-400',
  'USA': 'text-green-400'
};

export default function EquipmentLosses({ data }: EquipmentLossesProps) {
  const sortedByLosses = [...data].sort((a, b) => (b.destroyed + b.damaged) - (a.destroyed + a.damaged));

  return (
    <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
      <div className="p-4 border-b border-slate-700 bg-slate-800">
        <h3 className="font-semibold text-slate-100">Equipment Losses</h3>
        <p className="text-xs text-slate-400">Total equipment losses tracked</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700 bg-slate-800">
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-300">Type</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-slate-300">Destroyed</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-slate-300">Damaged</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-300">Side</th>
            </tr>
          </thead>
          <tbody>
            {sortedByLosses.map((loss) => (
              <tr key={loss.id} className="border-b border-slate-700 hover:bg-slate-800 transition-colors">
                <td className="px-4 py-3 text-slate-100 font-medium">{loss.type}</td>
                <td className="px-4 py-3 text-center">
                  <span className="inline-block px-2 py-1 bg-red-900 text-red-200 rounded text-xs font-semibold">
                    {loss.destroyed}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="inline-block px-2 py-1 bg-orange-900 text-orange-200 rounded text-xs font-semibold">
                    {loss.damaged}
                  </span>
                </td>
                <td className={`px-4 py-3 font-semibold ${sideColors[loss.side]}`}>{loss.side}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
