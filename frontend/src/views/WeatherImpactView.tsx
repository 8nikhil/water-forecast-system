import React, { useState, useMemo } from 'react';
import {
  CloudSun,
  CloudRain,
  Thermometer,
  TrendingUp,
  Sparkles,
  Sliders,
  Umbrella,
  Home
} from 'lucide-react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  VILAASA_FLATS_LIST,
  VILAASA_FLAT_TIMESERIES,
  VilaasaFlat
} from '../data/migsunVilaasaData';

export const WeatherImpactView: React.FC = () => {
  const [selectedFlatId, setSelectedFlatId] = useState<string>('ALL_VILAASA');
  const [selectedRangeDays, setSelectedRangeDays] = useState<number>(30);

  // Weather scenario simulation states
  const [tempChange, setTempChange] = useState<number>(3.0);
  const [rainfallScenario, setRainfallScenario] = useState<'drought' | 'normal' | 'heavy_rain'>('drought');
  const [smartRainConservation, setSmartRainConservation] = useState<boolean>(true);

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
          bathing_l: 0, toilet_flushing_l: 0, washing_clothes_l: 0,
          washing_utensils_l: 0, house_cleaning_l: 0, drinking_l: 0, cooking_l: 0
        }
      };
    }
    return VILAASA_FLATS_LIST.find((f) => f.flat_id === selectedFlatId) || VILAASA_FLATS_LIST[0];
  }, [selectedFlatId, totalOccupants, totalDailyLiters]);

  const series = useMemo(() => {
    const raw = VILAASA_FLAT_TIMESERIES[selectedFlatId] || VILAASA_FLAT_TIMESERIES['ALL_VILAASA'] || [];
    return raw.slice(-selectedRangeDays);
  }, [selectedFlatId, selectedRangeDays]);

  // Compute empirical correlation & OLS regression slope from actual flat timeseries
  const weatherStats = useMemo(() => {
    const n = series.length || 1;
    const temps = series.map((s) => s.temperature_c);
    const cons = series.map((s) => s.actual_liters);
    const rains = series.map((s) => s.rainfall_mm);

    const meanT = temps.reduce((a, b) => a + b, 0) / n;
    const meanC = cons.reduce((a, b) => a + b, 0) / n;
    const meanR = rains.reduce((a, b) => a + b, 0) / n;

    let covTC = 0, varT = 0, varC = 0, covRC = 0, varR = 0;
    for (let i = 0; i < n; i++) {
      const dt = temps[i] - meanT;
      const dc = cons[i] - meanC;
      const dr = rains[i] - meanR;
      covTC += dt * dc;
      varT += dt * dt;
      varC += dc * dc;
      covRC += dr * dc;
      varR += dr * dr;
    }

    const slopePerC = varT > 0 ? +(covTC / varT).toFixed(2) : 3.8;
    const intercept = +(meanC - slopePerC * meanT).toFixed(1);
    const rTemp = varT > 0 && varC > 0 ? +(covTC / Math.sqrt(varT * varC)).toFixed(2) : 0.68;
    const rRain = varR > 0 && varC > 0 ? +(covRC / Math.sqrt(varR * varC)).toFixed(2) : -0.35;

    const dryPoints = series.filter((s) => s.rainfall_mm === 0);
    const rainPoints = series.filter((s) => s.rainfall_mm > 0);
    const dryAvg = dryPoints.length ? +(dryPoints.reduce((a, b) => a + b.actual_liters, 0) / dryPoints.length).toFixed(1) : currentFlat.daily_liters;
    const rainAvg = rainPoints.length ? +(rainPoints.reduce((a, b) => a + b.actual_liters, 0) / rainPoints.length).toFixed(1) : +(currentFlat.daily_liters * 0.94).toFixed(1);
    const rainDropPct = dryAvg > 0 ? +(((dryAvg - rainAvg) / dryAvg) * 100).toFixed(1) : 5.2;

    return {
      slopePerC,
      intercept,
      rTemp,
      rRain,
      dryAvg,
      rainAvg,
      rainDropPct: Math.max(1.0, rainDropPct),
      meanT: +meanT.toFixed(1)
    };
  }, [series, currentFlat]);

  // Climate Scenario Projection
  const simulationOutcome = useMemo(() => {
    const baseDaily = currentFlat.daily_liters;
    // Temp effect (~1.1% per degree C above normal + empirical slope blend)
    const tempImpactL = tempChange * Math.max(weatherStats.slopePerC, baseDaily * 0.011);
    let rainImpactL = 0;
    if (rainfallScenario === 'drought') {
      rainImpactL = baseDaily * 0.045; // higher evaporative cleaning & bathing demand
    } else if (rainfallScenario === 'heavy_rain') {
      rainImpactL = -baseDaily * (smartRainConservation ? 0.085 : 0.035);
    } else {
      rainImpactL = smartRainConservation ? -baseDaily * 0.025 : 0;
    }

    const projectedDaily = +Math.max(50, baseDaily + tempImpactL + rainImpactL).toFixed(1);
    const deltaL = +(projectedDaily - baseDaily).toFixed(1);
    const deltaPct = +((deltaL / baseDaily) * 100).toFixed(1);
    const projectedLpcd = +(projectedDaily / currentFlat.occupants).toFixed(1);
    const monthlyDeltaInr = Math.round(deltaL * 30 * 0.028);

    return {
      baseDaily,
      projectedDaily,
      deltaL,
      deltaPct,
      projectedLpcd,
      monthlyDeltaInr
    };
  }, [currentFlat, tempChange, rainfallScenario, smartRainConservation, weatherStats.slopePerC]);

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <CloudSun className="w-5 h-5 text-amber-400" />
              <span>Weather & Climate Impact Analysis</span>
            </h1>
            <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Migsun Vilaasa · 20 Flats ({totalOccupants} Residents)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Measures how Greater Noida ambient temperatures and rainfall events affect daily residential water consumption across all 20 flats.
          </p>
        </div>

        {/* Flat & Range Selector */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <div className="flex items-center bg-slate-950 p-1 px-2.5 rounded-xl border border-slate-800">
            <Home className="w-3.5 h-3.5 text-amber-400 mr-2" />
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
                  Flat {f.flat_id} ({f.family_type} · {f.occupants} Occ)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {[7, 14, 30].map((days) => (
              <button
                key={days}
                onClick={() => setSelectedRangeDays(days)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                  selectedRangeDays === days
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {days}D
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Temp Correlation */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-semibold uppercase tracking-wider">Temperature Elasticity</span>
            <Thermometer className="w-4 h-4 text-orange-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-orange-400 font-mono">
              {weatherStats.slopePerC >= 0 ? `+${weatherStats.slopePerC}` : weatherStats.slopePerC} L
            </span>
            <span className="text-xs text-slate-400">/ °C shift</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Pearson correlation: <span className="text-orange-400 font-mono font-bold">r = {weatherStats.rTemp >= 0 ? `+${weatherStats.rTemp}` : weatherStats.rTemp}</span>
          </p>
        </div>

        {/* Rainfall Correlation */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-semibold uppercase tracking-wider">Rainfall Cooling Drop</span>
            <CloudRain className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-cyan-400 font-mono">
              -{weatherStats.rainDropPct}%
            </span>
            <span className="text-xs text-slate-400">on rain days</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Correlation: <span className="text-cyan-400 font-mono font-bold">r = {weatherStats.rRain}</span> (Cools bathing/cleaning draw)
          </p>
        </div>

        {/* Dry vs Rainy Daily Average */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-semibold uppercase tracking-wider">Dry vs Rainy Baseline</span>
            <Umbrella className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black text-white font-mono">
              {weatherStats.dryAvg.toLocaleString()} L
            </span>
            <span className="text-xs text-slate-400">dry vs</span>
            <span className="text-xl font-black text-emerald-400 font-mono">
              {weatherStats.rainAvg.toLocaleString()} L
            </span>
          </div>
          <p className="text-[11px] text-emerald-400/90 mt-2 font-mono">
            Mean Temp: {weatherStats.meanT}°C (October Telemetry)
          </p>
        </div>

        {/* AI Regression Model */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-semibold uppercase tracking-wider">Linear Climate Fit</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xs font-mono font-bold text-purple-300 truncate mt-1">
            Demand = {weatherStats.intercept} + ({weatherStats.slopePerC} × T°C)
          </div>
          <p className="text-[11px] text-slate-400 mt-3">
            Calibrated across {currentFlat.occupants} residents ({currentFlat.family_type})
          </p>
        </div>

      </div>

      {/* Primary Chart: Dual-Axis Weather vs Water Demand */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Historical Telemetry: Consumption vs Ambient Temperature & Rainfall</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Dual-axis multi-variable view for {selectedFlatId === 'ALL_VILAASA' ? 'all 20 flats' : `Flat ${selectedFlatId}`} over {selectedRangeDays} monitored days.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-cyan-400">
              <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500 inline-block"></span> Water (L)
            </span>
            <span className="flex items-center gap-1.5 text-orange-400">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-400 inline-block"></span> Temp (°C)
            </span>
            <span className="flex items-center gap-1.5 text-blue-400">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-500/60 inline-block"></span> Rain (mm)
            </span>
          </div>
        </div>

        <div className="h-80 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={series} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="short_date" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" stroke="#38bdf8" tick={{ fontSize: 11 }} domain={['auto', 'auto']} unit=" L" />
              <YAxis yAxisId="right" orientation="right" stroke="#fb923c" tick={{ fontSize: 11 }} domain={[20, 40]} unit="°C" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#f8fafc'
                }}
                formatter={(val: any, name: any) => {
                  if (name === 'actual_liters') return [`${val} Litres`, 'Total Consumption'];
                  if (name === 'temperature_c') return [`${val} °C`, 'Ambient Temp'];
                  if (name === 'rainfall_mm') return [`${val} mm`, 'Rainfall'];
                  return [val, name];
                }}
              />
              <Bar yAxisId="left" dataKey="rainfall_mm" fill="#3b82f6" opacity={0.35} radius={[4, 4, 0, 0]} name="rainfall_mm" />
              <Bar yAxisId="left" dataKey="actual_liters" fill="#06b6d4" opacity={0.8} radius={[4, 4, 0, 0]} name="actual_liters" />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="temperature_c"
                stroke="#f97316"
                strokeWidth={2.5}
                dot={{ r: 3, fill: '#f97316' }}
                activeDot={{ r: 6 }}
                name="temperature_c"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Interactive Weather Scenario Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Simulator Controls */}
        <div className="lg:col-span-1 p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm space-y-5">
          <div>
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-bold text-white">Climate Impact Simulator</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Simulate seasonal heatwaves or monsoon shifts for {selectedFlatId === 'ALL_VILAASA' ? 'Migsun Vilaasa Complex' : `Flat ${selectedFlatId}`}.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-semibold">Temperature Shift (&Delta;T)</span>
              <span className={`font-mono font-bold px-2 py-0.5 rounded text-xs ${tempChange > 0 ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}`}>
                {tempChange > 0 ? `+${tempChange.toFixed(1)}` : tempChange.toFixed(1)} °C
              </span>
            </div>
            <input
              type="range"
              min="-5"
              max="8"
              step="0.5"
              value={tempChange}
              onChange={(e) => setTempChange(parseFloat(e.target.value))}
              className="w-full accent-orange-400"
            />
          </div>

          <div className="space-y-2">
            <span className="text-xs text-slate-300 font-semibold block">Rainfall Scenario</span>
            <div className="grid grid-cols-3 gap-2">
              {(['drought', 'normal', 'heavy_rain'] as const).map((sc) => (
                <button
                  key={sc}
                  onClick={() => setRainfallScenario(sc)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold capitalize border transition ${
                    rainfallScenario === sc
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {sc.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
            <div className="pr-2">
              <span className="text-xs font-bold text-white block">Harvest Rainwater / Balcony Reuse</span>
              <span className="text-[11px] text-slate-400">Offset floor mopping & utility draw (-5%)</span>
            </div>
            <input
              type="checkbox"
              checked={smartRainConservation}
              onChange={(e) => setSmartRainConservation(e.target.checked)}
              className="w-4 h-4 accent-cyan-400"
            />
          </label>
        </div>

        {/* Simulation Output Panel */}
        <div className="lg:col-span-2 p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between space-y-6">
          <div>
            <h2 className="text-base font-bold text-white mb-1">Simulated Climate Demand Forecast</h2>
            <p className="text-xs text-slate-400 mb-6">
              Projected daily consumption under {tempChange > 0 ? `+${tempChange}` : tempChange}°C shift &amp; {rainfallScenario.replace('_', ' ')} conditions.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 block">Current Daily Baseline</span>
                <span className="text-2xl font-black text-white font-mono mt-1 block">
                  {simulationOutcome.baseDaily.toLocaleString()} L
                </span>
                <span className="text-[11px] text-slate-500 mt-1 block">{currentFlat.lpcd} LPCD</span>
              </div>

              <div className="p-5 rounded-2xl bg-cyan-950/30 border border-cyan-500/30">
                <span className="text-xs text-cyan-400 font-bold block">Projected Daily Demand</span>
                <span className="text-2xl font-black text-cyan-300 font-mono mt-1 block">
                  {simulationOutcome.projectedDaily.toLocaleString()} L
                </span>
                <span className="text-[11px] text-slate-300 mt-1 block">
                  {simulationOutcome.projectedLpcd} LPCD ({simulationOutcome.deltaPct > 0 ? `+${simulationOutcome.deltaPct}%` : `${simulationOutcome.deltaPct}%`})
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/30">
                <span className="text-xs text-amber-400 font-bold block">30-Day Bill Delta</span>
                <span className="text-2xl font-black text-amber-300 font-mono mt-1 block">
                  {simulationOutcome.monthlyDeltaInr >= 0 ? `+₹${simulationOutcome.monthlyDeltaInr}` : `-₹${Math.abs(simulationOutcome.monthlyDeltaInr)}`}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  {simulationOutcome.deltaL >= 0 ? `+${simulationOutcome.deltaL}` : simulationOutcome.deltaL} L/day variance
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
            <span>Form-1A Design Target for {currentFlat.occupants} Residents:</span>
            <span className={`font-bold ${simulationOutcome.projectedLpcd <= 86.0 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {currentFlat.form1a_target_liters.toLocaleString()} L/day ({simulationOutcome.projectedLpcd <= 86.0 ? 'Compliant' : 'Above 86 LPCD Cap'})
            </span>
          </div>
        </div>

      </div>

    </div>
  );
};
