import React, { useState, useMemo } from 'react';
import { Users, Award, Target, Trophy, Home } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
import { ComparisonReport } from '../types';
import { VILAASA_FLATS_LIST, formatTowerLabel } from '../data/migsunVilaasaData';

interface Props {
  initialComparison: ComparisonReport | null;
}

export const CommunityView: React.FC<Props> = () => {
  const [selectedFlatId, setSelectedFlatId] = useState<string>('A-101');
  const currentFlat = useMemo(
    () => VILAASA_FLATS_LIST.find((f) => f.flat_id === selectedFlatId) || VILAASA_FLATS_LIST[0],
    [selectedFlatId]
  );

  const peerFlats = useMemo(
    () => VILAASA_FLATS_LIST.filter((f) => f.family_type === currentFlat.family_type),
    [currentFlat.family_type]
  );
  const peerAvgDaily = useMemo(
    () => +(peerFlats.reduce((a, f) => a + f.daily_liters, 0) / peerFlats.length).toFixed(1),
    [peerFlats]
  );
  const efficientDaily = +(currentFlat.occupants * 80.0).toFixed(1);
  const form1aDaily = currentFlat.form1a_target_liters;
  const highDaily = +(currentFlat.occupants * 91.5).toFixed(1);

  const chartData = [
    { name: formatTowerLabel(currentFlat.flat_id), liters: currentFlat.daily_liters, fill: '#0ea5e9' },
    { name: 'Efficient (80 LPCD)', liters: efficientDaily, fill: '#10b981' },
    { name: 'Form-1A Cap (86 LPCD)', liters: form1aDaily, fill: '#22d3ee' },
    { name: `${currentFlat.family_type} Peer Avg`, liters: peerAvgDaily, fill: '#64748b' },
    { name: 'High Draw Alert', liters: highDaily, fill: '#f43f5e' },
  ];

  const leaderboard = useMemo(() => {
    return [...VILAASA_FLATS_LIST]
      .sort((a, b) => a.lpcd - b.lpcd)
      .map((f, idx) => ({
        rank: idx + 1,
        flat_id: f.flat_id,
        family_type: f.family_type,
        occupants: f.occupants,
        lpcd: f.lpcd,
        daily_liters: f.daily_liters,
        badge: f.lpcd <= 83 ? 'Eco Champion' : f.lpcd <= 86 ? 'Form-1A Compliant' : 'Watch Tier'
      }));
  }, []);

  const currentRank = leaderboard.find((l) => l.flat_id === currentFlat.flat_id)?.rank || 1;
  const percentile = Math.round(((120 - currentRank + 1) / 120) * 100);
  const pctVsPeer = +(((currentFlat.daily_liters - peerAvgDaily) / peerAvgDaily) * 100).toFixed(1);
  const nuclearTotalL = Math.round(VILAASA_FLATS_LIST.filter(f => f.family_type === 'Nuclear').reduce((a, b) => a + b.daily_liters, 0));
  const jointTotalL = Math.round(VILAASA_FLATS_LIST.filter(f => f.family_type === 'Joint').reduce((a, b) => a + b.daily_liters, 0));
  const totalOcc = VILAASA_FLATS_LIST.reduce((a, b) => a + b.occupants, 0);

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            <h1 className="text-xl font-bold text-white">Household &amp; Society Peer Comparisons</h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Benchmarking {formatTowerLabel(currentFlat.flat_id)} against {currentFlat.family_type} households ({currentFlat.occupants} residents) in Migsun Vilaasa
          </p>
        </div>

        <div className="flex items-center bg-slate-950 p-1.5 px-3 rounded-xl border border-slate-800">
          <Home className="w-4 h-4 text-cyan-400 mr-2" />
          <select
            value={selectedFlatId}
            onChange={(e) => setSelectedFlatId(e.target.value)}
            className="bg-transparent text-white text-xs font-semibold py-1 pr-2 focus:outline-none cursor-pointer"
          >
            {VILAASA_FLATS_LIST.map((f) => (
              <option key={f.flat_id} value={f.flat_id} className="bg-slate-900 text-white">
                {formatTowerLabel(f.flat_id)} ({f.family_type} · {f.occupants} Occ)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Hero Social Comparison Banner */}
      <div className="p-6 bg-gradient-to-r from-blue-950/40 via-slate-900 to-cyan-950/40 border border-cyan-500/30 rounded-2xl shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
              <Award className="w-3.5 h-3.5 text-cyan-400" />
              <span>{currentFlat.lpcd <= 86 ? 'Form-1A Compliant' : 'Above Target Draw'}</span>
            </div>

            <h2 className="text-2xl font-black text-white">
              {formatTowerLabel(currentFlat.flat_id)} consumes {Math.abs(pctVsPeer)}% {pctVsPeer <= 0 ? 'less' : 'more'} water than {currentFlat.family_type} peer units.
            </h2>

            <p className="text-xs text-slate-300">
              Ranked <strong>#{currentRank} of 120</strong> in Migsun Vilaasa Society ({currentFlat.lpcd} LPCD across {currentFlat.occupants} residents).
            </p>
          </div>

          <div className="p-5 bg-slate-950/90 border border-cyan-500/30 rounded-2xl text-center shrink-0 min-w-[200px]">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">
              Society Efficiency Percentile
            </span>
            <span className="text-4xl font-black text-cyan-400 font-mono">
              {percentile}%
            </span>
            <span className="text-[11px] text-slate-400 block mt-1">
              Higher is more water-efficient
            </span>
          </div>
        </div>
      </div>

      {/* Benchmark Chart + Society Goal Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Daily Consumption Benchmarking</h3>
              <p className="text-xs text-slate-400">Comparing Litres/day against {currentFlat.family_type} flat peers</p>
            </div>
            <span className="text-xs text-slate-400 font-mono">{currentFlat.occupants} Occupants</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={11} unit=" L" />
                <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={11} width={140} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#f8fafc' }}
                  formatter={(val: any) => [`${val} Litres / day`, 'Consumption']}
                />
                <Bar dataKey="liters" radius={[0, 6, 6, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
            <span>Flat Daily Avg: <strong className="text-cyan-400">{currentFlat.daily_liters} L</strong></span>
            <span>Form-1A Target: <strong className="text-emerald-400">{form1aDaily} L</strong></span>
          </div>
        </div>

        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Migsun Vilaasa Conservation Target
                </h3>
              </div>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                Form-1A Mandate
              </span>
            </div>

            <p className="text-xs text-slate-300 mb-5 leading-relaxed">
              Across <strong>120 separate flats ({totalOcc} residents)</strong>, the society averages <strong>86.40 LPCD</strong> (86.63 weighted LPCD) — aligned right on the Form-1A 86–87 LPCD benchmark window.
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Nuclear Flats Total</span>
                <span className="text-lg font-black text-emerald-400 font-mono">{nuclearTotalL.toLocaleString()} L/day</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Joint Flats Total</span>
                <span className="text-lg font-black text-cyan-400 font-mono">{jointTotalL.toLocaleString()} L/day</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Total Monitored Flats: 120 Separate Units</span>
            <span>Total Residents: {totalOcc} Persons</span>
          </div>
        </div>

      </div>

      {/* Society Efficiency Leaderboard */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Migsun Vilaasa 120-Flat Efficiency Leaderboard
          </h3>
        </div>

        <div className="overflow-x-auto max-h-96 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-semibold">
                <th className="py-2.5 px-3">Rank</th>
                <th className="py-2.5 px-3">Unit / Tower</th>
                <th className="py-2.5 px-3">Family Type</th>
                <th className="py-2.5 px-3">Residents</th>
                <th className="py-2.5 px-3">LPCD</th>
                <th className="py-2.5 px-3">Daily Consumption</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {leaderboard.map((item) => (
                <tr
                  key={item.flat_id}
                  onClick={() => setSelectedFlatId(item.flat_id)}
                  className={`hover:bg-slate-800/40 transition cursor-pointer ${
                    item.flat_id === currentFlat.flat_id ? 'bg-cyan-500/10 border-l-2 border-cyan-400' : ''
                  }`}
                >
                  <td className="py-3 px-3 font-bold text-white">#{item.rank}</td>
                  <td className="py-3 px-3 font-sans font-medium text-slate-200">
                    {formatTowerLabel(item.flat_id)} {item.flat_id === currentFlat.flat_id && <span className="text-[10px] text-cyan-400 font-bold ml-1">(Selected)</span>}
                  </td>
                  <td className="py-3 px-3 font-sans text-slate-300">{item.family_type}</td>
                  <td className="py-3 px-3 text-slate-300">{item.occupants}</td>
                  <td className="py-3 px-3 text-cyan-400 font-bold">{item.lpcd} LPCD</td>
                  <td className="py-3 px-3 text-slate-300">{item.daily_liters} L/day</td>
                  <td className="py-3 px-3 font-sans">
                    <span className="px-2 py-0.5 text-[10px] rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {item.badge}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
