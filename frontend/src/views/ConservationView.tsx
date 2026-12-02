import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Lightbulb,
  TrendingDown,
  Droplets,
  IndianRupee,
  Activity,
  CheckCircle2,
  Sparkles,
  Layers,
  Building,
  Home,
  Users
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceLine
} from 'recharts';
import {
  VILAASA_FLATS_LIST,
  VILAASA_FLAT_TIMESERIES,
  VILAASA_MODEL_METRICS,
  VilaasaFlat
} from '../data/migsunVilaasaData';

export const ConservationView: React.FC = () => {
  const [selectedFlatId, setSelectedFlatId] = useState<string>('ALL_VILAASA');
  const [analysisDays, setAnalysisDays] = useState<number>(30);

  // Household Intervention Simulation State
  const [aeratorRetrofit, setAeratorRetrofit] = useState<boolean>(true);
  const [dualFlushRetrofit, setDualFlushRetrofit] = useState<boolean>(true);
  const [ecoApplianceHabit, setEcoApplianceHabit] = useState<boolean>(false);
  const [leakPrevention, setLeakPrevention] = useState<boolean>(false);

  const totalOccupants = useMemo(() => VILAASA_FLATS_LIST.reduce((a, f) => a + f.occupants, 0), []);
  const totalDailyLiters = useMemo(() => +(VILAASA_FLATS_LIST.reduce((a, f) => a + f.daily_liters, 0)).toFixed(1), []);

  const currentFlat: VilaasaFlat = useMemo(() => {
    if (selectedFlatId === 'ALL_VILAASA') {
      return {
        flat_id: 'ALL_VILAASA',
        family_type: '10 Nuclear + 10 Joint',
        occupants: totalOccupants,
        tier: 'Complex Aggregate',
        daily_liters: totalDailyLiters,
        lpcd: +(totalDailyLiters / totalOccupants).toFixed(2),
        monthly_liters: Math.round(totalDailyLiters * 30),
        annual_liters: Math.round(totalDailyLiters * 365),
        form1a_target_lpcd: 86.0,
        form1a_target_liters: Math.round(totalOccupants * 86.0),
        end_use: {
          bathing_l: Math.round(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.bathing_l, 0) * 10) / 10,
          toilet_flushing_l: Math.round(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.toilet_flushing_l, 0) * 10) / 10,
          washing_clothes_l: Math.round(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.washing_clothes_l, 0) * 10) / 10,
          washing_utensils_l: Math.round(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.washing_utensils_l, 0) * 10) / 10,
          house_cleaning_l: Math.round(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.house_cleaning_l, 0) * 10) / 10,
          drinking_l: Math.round(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.drinking_l, 0) * 10) / 10,
          cooking_l: Math.round(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.cooking_l, 0) * 10) / 10,
        }
      };
    }
    return VILAASA_FLATS_LIST.find((f) => f.flat_id === selectedFlatId) || VILAASA_FLATS_LIST[0];
  }, [selectedFlatId, totalOccupants, totalDailyLiters]);

  // Build timeseries with Form-1A variance & anomaly markers
  const timelineData = useMemo(() => {
    const raw = (VILAASA_FLAT_TIMESERIES[selectedFlatId] || VILAASA_FLAT_TIMESERIES['ALL_VILAASA'] || []).slice(-analysisDays);
    const mean = raw.reduce((a, p) => a + p.actual_liters, 0) / (raw.length || 1);
    const std = Math.sqrt(raw.reduce((a, p) => a + Math.pow(p.actual_liters - mean, 2), 0) / (raw.length || 1)) || 1;

    return raw.map((p) => {
      const excessL = Math.max(0, +(p.actual_liters - p.form1a_target_liters).toFixed(1));
      const z = (p.actual_liters - mean) / std;
      const isAnom = p.leak_flag === 1 || p.lpcd > 92.0 || z > 1.8;
      return {
        ...p,
        excess_liters: excessL,
        is_anomaly: isAnom,
        z_score: +z.toFixed(2)
      };
    });
  }, [selectedFlatId, analysisDays]);

  // Alerts feed derived from timeseries anomalies
  const alerts = useMemo(() => {
    return timelineData
      .filter((d) => d.is_anomaly)
      .reverse()
      .map((d) => {
        const isHigh = d.lpcd >= 98.0 || d.leak_flag === 1;
        return {
          date: d.date,
          severity: isHigh ? 'critical' : 'high',
          anomaly_type: d.lpcd > 95 ? 'over_target_surge' : 'weekend_peak_draw',
          description: `${selectedFlatId === 'ALL_VILAASA' ? 'Complex draw' : `Flat ${selectedFlatId}`} reached ${d.actual_liters} L (${d.lpcd} LPCD), exceeding the 86.0 LPCD Form-1A threshold by ${d.excess_liters} L.`,
          recommended_action: d.excess_liters > 20
            ? 'Inspect toilet flapper seals and restrict continuous shower flow via 3-star aerator check.'
            : 'Balance laundry cycles evenly across weekdays to eliminate weekend surge peaks.'
        };
      });
  }, [timelineData, selectedFlatId]);

  // Summary Conservation KPIs
  const kpis = useMemo(() => {
    const totalExcessL = timelineData.reduce((a, d) => a + d.excess_liters, 0);
    const totalActualL = timelineData.reduce((a, d) => a + d.actual_liters, 0);
    const avgDailyL = totalActualL / (timelineData.length || 1);
    const avgLpcd = avgDailyL / currentFlat.occupants;
    const variancePct = +(((avgLpcd - 86.0) / 86.0) * 100).toFixed(1);
    // Tariff ~ ₹28 per 1,000 Litres
    const avoidableCostInr = +(totalExcessL * 0.028).toFixed(0);
    const recoverableDailyL = +(currentFlat.daily_liters * 0.22).toFixed(1); // ~22% achievable residential conservation

    return {
      totalExcessL: Math.round(totalExcessL),
      excessM3: +(totalExcessL / 1000).toFixed(2),
      avoidableCostInr,
      avgLpcd: +avgLpcd.toFixed(1),
      variancePct,
      recoverableDailyL,
      anomalyCount: alerts.length
    };
  }, [timelineData, currentFlat, alerts.length]);

  // Simulation yield
  const simYield = useMemo(() => {
    let pct = 0;
    if (aeratorRetrofit) pct += 14.0;
    if (dualFlushRetrofit) pct += 10.0;
    if (ecoApplianceHabit) pct += 7.0;
    if (leakPrevention) pct += 6.0;

    const savedDailyL = +(currentFlat.daily_liters * (pct / 100.0)).toFixed(1);
    const annualSavedM3 = +((savedDailyL * 365) / 1000.0).toFixed(1);
    const annualSavedInr = Math.round(savedDailyL * 365 * 0.028);
    const newLpcd = +(currentFlat.lpcd * (1 - pct / 100.0)).toFixed(1);

    return { pct, savedDailyL, annualSavedM3, annualSavedInr, newLpcd };
  }, [currentFlat, aeratorRetrofit, dualFlushRetrofit, ecoApplianceHabit, leakPrevention]);

  // All 20 Flats Efficiency Ranking
  const flatsRanking = useMemo(() => {
    return [...VILAASA_FLATS_LIST]
      .map((f) => {
        const diffDaily = +(f.daily_liters - f.form1a_target_liters).toFixed(1);
        const monthlyRecoverableL = Math.round(Math.max(diffDaily * 30, f.monthly_liters * 0.15));
        const monthlySavingsInr = Math.round(monthlyRecoverableL * 0.028);
        const priority = f.lpcd >= 90 ? 'Critical' : f.lpcd > 86 ? 'High' : 'Compliant';
        return {
          ...f,
          diffDaily,
          monthlyRecoverableL,
          monthlySavingsInr,
          priority
        };
      })
      .sort((a, b) => b.lpcd - a.lpcd);
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                Water Conservation Analytics & Anomaly Detection
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  Migsun Vilaasa · 100 Residents
                </span>
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Pinpoints excess household draw over the 86.0 LPCD Form-1A clearance benchmark and simulates residential end-use conservation savings.
              </p>
            </div>
          </div>
        </div>

        {/* Flat & Window Filter */}
        <div className="flex flex-wrap items-center gap-3 self-start md:self-center">
          <div className="flex items-center bg-slate-950 p-1 px-2.5 rounded-xl border border-slate-800">
            <Home className="w-3.5 h-3.5 text-cyan-400 mr-2" />
            <select
              value={selectedFlatId}
              onChange={(e) => setSelectedFlatId(e.target.value)}
              className="bg-transparent text-white text-xs font-semibold py-1 pr-2 focus:outline-none cursor-pointer"
            >
              <option value="ALL_VILAASA" className="bg-slate-900 text-cyan-300">
                All 20 Flats ({totalOccupants} Residents)
              </option>
              {VILAASA_FLATS_LIST.map((f) => (
                <option key={f.flat_id} value={f.flat_id} className="bg-slate-900 text-white">
                  Flat {f.flat_id} ({f.family_type} · {f.occupants} Occ · {f.lpcd} LPCD)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                onClick={() => setAnalysisDays(d)}
                className={`px-2.5 py-1 rounded-lg font-bold transition ${
                  analysisDays === d ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                {d}D
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Avoidable Over-Target Usage */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm hover:border-rose-500/30 transition">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider">Over-Target Volume</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-black text-rose-400">
            {kpis.totalExcessL.toLocaleString()}{' '}
            <span className="text-sm font-semibold text-slate-400">Litres</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            {kpis.excessM3} m³ above Form-1A cap in {analysisDays}D
          </div>
        </div>

        {/* Financial Loss / Conservation Opportunity */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm hover:border-amber-500/30 transition">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider">Potential Utility Savings</span>
            <IndianRupee className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black text-amber-400">
            ₹{Math.round(currentFlat.monthly_liters * 0.22 * 0.028).toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            Achievable 22% reduction / mo (₹28/1,000 L)
          </div>
        </div>

        {/* LPCD Variance vs Form-1A */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm hover:border-cyan-500/30 transition">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider">Per Capita Draw Rate</span>
            <TrendingDown className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-black text-white">
            {kpis.avgLpcd} <span className="text-sm font-semibold text-slate-400">LPCD</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            Form-1A Target: 86.0 LPCD ({kpis.variancePct > 0 ? `+${kpis.variancePct}%` : `${kpis.variancePct}%`})
          </div>
        </div>

        {/* Active Alerts */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm hover:border-purple-500/30 transition">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider">High-LPCD Peak Days</span>
            <Activity className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-black text-white">
            {kpis.anomalyCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-2 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
            <span>Days &gt; 92 LPCD across last {analysisDays} days</span>
          </div>
        </div>

      </div>

      {/* Main Consumption Difference & Anomaly Chart */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Consumption vs Form-1A Statutory Cap & Anomaly Detection (Past {analysisDays} Days)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Compares actual daily smart meter readings against {VILAASA_MODEL_METRICS.algorithm} forecasts and the 86.0 LPCD environmental cap.
            </p>
          </div>
          <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 text-slate-300">
            {selectedFlatId === 'ALL_VILAASA' ? `All 20 Flats (${totalOccupants} Occ)` : `Flat ${selectedFlatId} (${currentFlat.family_type})`}
          </span>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={timelineData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="actualAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="short_date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis unit=" L" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  color: '#f8fafc',
                  fontSize: '12px'
                }}
                formatter={(val: any, name: any) => [`${Number(val).toFixed(1)} Litres`, name]}
              />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
              <ReferenceLine
                y={currentFlat.form1a_target_liters}
                stroke="#10b981"
                strokeDasharray="4 4"
                label={{
                  value: `Form-1A Limit (${currentFlat.form1a_target_liters} L)`,
                  fill: '#10b981',
                  fontSize: 11,
                  position: 'top'
                }}
              />
              <Area
                type="monotone"
                dataKey="actual_liters"
                name="Actual Demand (L)"
                stroke="#06b6d4"
                fill="url(#actualAreaGrad)"
              />
              <Line
                type="monotone"
                dataKey="actual_liters"
                name="Peak Anomaly Marker"
                stroke="#06b6d4"
                strokeWidth={2.5}
                dot={(props: any) => {
                  const isAnom = props.payload.is_anomaly;
                  if (isAnom) {
                    return (
                      <circle
                        cx={props.cx}
                        cy={props.cy}
                        r={5}
                        fill="#f43f5e"
                        stroke="#fff"
                        strokeWidth={2}
                        key={props.key}
                      />
                    );
                  }
                  return <circle cx={props.cx} cy={props.cy} r={2} fill="#06b6d4" key={props.key} />;
                }}
              />
              <Line
                type="monotone"
                dataKey="predicted_liters"
                name={`${VILAASA_MODEL_METRICS.algorithm} Baseline (L)`}
                stroke="#a78bfa"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
              <Bar dataKey="excess_liters" name="Over-Target Excess (L)" fill="#f59e0b" opacity={0.65} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Active Anomaly Alerts List & Conservation Simulation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Alerts Feed */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              Detected High-Draw Events ({alerts.length})
            </h2>
            <span className="text-[11px] text-slate-400">Threshold &gt; 92 LPCD</span>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {alerts.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                No abnormal high-draw surges detected in this monitoring window.
              </div>
            ) : (
              alerts.map((a, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2 hover:border-slate-700 transition"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 text-[9px] uppercase font-bold rounded ${
                          a.severity === 'critical'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {a.severity}
                      </span>
                      <span className="text-xs font-bold text-white capitalize">
                        {a.anomaly_type.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono">{a.date}</span>
                  </div>

                  <p className="text-xs text-slate-300">{a.description}</p>

                  <div className="pt-2 border-t border-slate-800/80 flex items-start gap-1.5 text-[11px] text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                    <span>Action: {a.recommended_action}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Household Conservation Simulator */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              End-Use Conservation Simulator
            </h2>
            <span className="text-[11px] text-slate-400">Calibrated to 7 Activity Channels</span>
          </div>

          <div className="space-y-2.5">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
              <div className="pr-2">
                <span className="text-xs font-bold text-white block">3-Star Low-Flow Bathing & Tap Aerators (-14%)</span>
                <span className="text-[11px] text-slate-400">Targets bathing (32.0 LPCD) & utensil washing (9.5 LPCD)</span>
              </div>
              <input
                type="checkbox"
                checked={aeratorRetrofit}
                onChange={(e) => setAeratorRetrofit(e.target.checked)}
                className="w-4 h-4 accent-cyan-400"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
              <div className="pr-2">
                <span className="text-xs font-bold text-white block">Dual-Flush Cistern Calibration (-10%)</span>
                <span className="text-[11px] text-slate-400">Targets toilet flushing (19.0 LPCD · 22.1% of flat usage)</span>
              </div>
              <input
                type="checkbox"
                checked={dualFlushRetrofit}
                onChange={(e) => setDualFlushRetrofit(e.target.checked)}
                className="w-4 h-4 accent-cyan-400"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
              <div className="pr-2">
                <span className="text-xs font-bold text-white block">Full-Load Eco Laundry & Mopping Reuse (-7%)</span>
                <span className="text-[11px] text-slate-400">Targets clothes washing (12.5 LPCD) & cleaning (6.5 LPCD)</span>
              </div>
              <input
                type="checkbox"
                checked={ecoApplianceHabit}
                onChange={(e) => setEcoApplianceHabit(e.target.checked)}
                className="w-4 h-4 accent-cyan-400"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
              <div className="pr-2">
                <span className="text-xs font-bold text-white block">Continuous Drip & Flapper Leak Audit (-6%)</span>
                <span className="text-[11px] text-slate-400">Eliminates silent overnight cistern & valve seepage</span>
              </div>
              <input
                type="checkbox"
                checked={leakPrevention}
                onChange={(e) => setLeakPrevention(e.target.checked)}
                className="w-4 h-4 accent-cyan-400"
              />
            </label>
          </div>

          {/* Simulation Projected Yield */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/40 via-slate-950 to-blue-950/30 border border-cyan-500/30 mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Projected Daily Reduction:</span>
              <span className="font-bold text-cyan-400 text-sm">
                -{simYield.pct}% ({simYield.savedDailyL.toLocaleString()} Litres / day)
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Annual Conserved Water Volume:</span>
              <span className="font-bold text-white">{simYield.annualSavedM3} m³ / year</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Annual Domestic Bill Savings:</span>
              <span className="font-bold text-emerald-400">
                ₹{simYield.annualSavedInr.toLocaleString()} / year
              </span>
            </div>
            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800">
              <span className="text-slate-400">Post-Conservation Projected LPCD:</span>
              <span className="font-bold text-emerald-400">{simYield.newLpcd} LPCD (Target &le; 86.0)</span>
            </div>
          </div>
        </div>

      </div>

      {/* All 20 Flats Efficiency & Recovery Ranking Table */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Building className="w-5 h-5 text-sky-400" />
              Migsun Vilaasa 20-Flat Efficiency & Recovery Ranking
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Comparative audit across 10 Nuclear & 10 Joint flats (100 residents total), sorted by per-capita LPCD vs 86.0 Form-1A benchmark.
            </p>
          </div>
          <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 text-slate-300">
            20 Flats · {totalOccupants} Residents
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Flat Number</th>
                <th className="py-3 px-4">Family Type</th>
                <th className="py-3 px-4">Residents</th>
                <th className="py-3 px-4">Daily Usage</th>
                <th className="py-3 px-4">30-Day Usage</th>
                <th className="py-3 px-4">Actual LPCD</th>
                <th className="py-3 px-4">Recoverable Potential</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {flatsRanking.map((item) => (
                <tr
                  key={item.flat_id}
                  onClick={() => setSelectedFlatId(item.flat_id)}
                  className={`hover:bg-slate-800/50 transition cursor-pointer ${
                    item.flat_id === selectedFlatId ? 'bg-cyan-500/10 font-bold text-white' : 'text-slate-300'
                  }`}
                >
                  <td className="py-3 px-4 font-semibold text-white">Flat {item.flat_id}</td>
                  <td className="py-3 px-4">{item.family_type}</td>
                  <td className="py-3 px-4">{item.occupants}</td>
                  <td className="py-3 px-4 font-mono">{item.daily_liters.toLocaleString()} L/d</td>
                  <td className="py-3 px-4 font-mono">{item.monthly_liters.toLocaleString()} L</td>
                  <td className="py-3 px-4 font-mono">
                    <span className={item.lpcd > 86 ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
                      {item.lpcd} LPCD
                    </span>
                  </td>
                  <td className="py-3 px-4 text-cyan-400 font-mono font-semibold">
                    {item.monthlyRecoverableL.toLocaleString()} L/mo (₹{item.monthlySavingsInr})
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.priority === 'Critical'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : item.priority === 'High'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {item.priority}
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
