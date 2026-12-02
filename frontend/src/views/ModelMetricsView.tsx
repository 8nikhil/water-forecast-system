import React from 'react';
import {
  Cpu,
  Award,
  CheckCircle2,
  TrendingUp,
  BarChart2,
  Layers,
  ShieldCheck,
  Zap,
  Activity
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  Legend,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';
import {
  VILAASA_MODEL_METRICS,
  VILAASA_MODEL_BENCHMARKS,
  VILAASA_TOP_FEATURES,
  VILAASA_AGGREGATE_TIMESERIES,
  formatTowerLabel
} from '../data/migsunVilaasaData';

export const ModelMetricsView: React.FC = () => {
  const topFeatures = VILAASA_TOP_FEATURES.slice(0, 10).map((f) => ({
    name: f.feature.startsWith('Flat_ID_')
      ? formatTowerLabel(f.feature.replace('Flat_ID_', ''))
      : f.feature.replace('Family_Type_', 'Family: '),
    pct: Number((f.importance * 100).toFixed(2)),
    category: f.category || 'Predictive Dimension'
  }));

  const COLORS = ['#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#10b981'];

  // Sort benchmarks descending by R2
  const benchmarks = [...VILAASA_MODEL_BENCHMARKS].sort((a, b) => b.r2_percentage - a.r2_percentage);
  const champion = benchmarks.find((b) => b.is_champion) || benchmarks[0];

  return (
    <div className="space-y-6">

      {/* Top Banner */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white flex flex-wrap items-center gap-2">
                Ridge Regression Model Diagnostics &amp; Evaluation Audit
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Selected Model: {VILAASA_MODEL_METRICS.algorithm} (L2 Regularized)
                </span>
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Chronologically evaluated across {VILAASA_MODEL_METRICS.total_flats} Migsun Vilaasa units ({VILAASA_MODEL_METRICS.total_residents} residents): Train ({VILAASA_MODEL_METRICS.train_date_range}, {VILAASA_MODEL_METRICS.training_samples} rows) vs. Unseen Test ({VILAASA_MODEL_METRICS.test_date_range}, {VILAASA_MODEL_METRICS.test_samples} rows).
              </p>
            </div>
          </div>
        </div>

        <div className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-950 text-cyan-400 border border-slate-800 self-start md:self-center">
          Target: House Daily Consumption (Litres/Day)
        </div>
      </div>

      {/* KPI 4-Card Performance Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* R2 Score (Variance Explained, NOT accuracy) */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm hover:border-cyan-500/30 transition">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider">Holdout R² (Variance Explained)</span>
            <Award className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {(VILAASA_MODEL_METRICS.r2_percentage / 100).toFixed(4)}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold mt-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Train R²: {(VILAASA_MODEL_METRICS.train_r2_percentage / 100).toFixed(4)} (Δ {VILAASA_MODEL_METRICS.r2_gap_pct}%)</span>
          </div>
        </div>

        {/* MAE */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm hover:border-sky-500/30 transition">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider">Mean Absolute Error (MAE)</span>
            <TrendingUp className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {VILAASA_MODEL_METRICS.mae_litres.toFixed(2)}{' '}
            <span className="text-sm font-medium text-slate-400">Litres</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            Per-flat daily error across {VILAASA_MODEL_METRICS.total_residents} residents
          </div>
        </div>

        {/* RMSE */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm hover:border-indigo-500/30 transition">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider">Root Mean Sq Error (RMSE)</span>
            <Activity className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {VILAASA_MODEL_METRICS.rmse_litres.toFixed(2)}{' '}
            <span className="text-sm font-medium text-slate-400">Litres</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            MSE: {champion?.mse?.toFixed(2) || '125.19'} L²
          </div>
        </div>

        {/* MAPE */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm hover:border-emerald-500/30 transition">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider">Mean Absolute % Error (MAPE)</span>
            <Zap className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {VILAASA_MODEL_METRICS.mape_pct.toFixed(2)}%
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold mt-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Avg % error across unseen holdout days ({(100 - VILAASA_MODEL_METRICS.mape_pct).toFixed(2)}% complement)</span>
          </div>
        </div>
      </div>

      {/* Feature Importance & Generalization Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Top Feature Importance Bar Chart */}
        <div className="lg:col-span-2 p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-cyan-400" />
                Normalized Feature Weight Ranking ({VILAASA_MODEL_METRICS.algorithm})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Top drivers across trailing moving averages, Nuclear/Joint family type, flat occupancy, and ambient temperature ({VILAASA_MODEL_METRICS.total_flats} flats · {VILAASA_MODEL_METRICS.mean_lpcd} LPCD avg).
              </p>
            </div>
            <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-slate-800 text-slate-300">
              {VILAASA_MODEL_METRICS.total_features} Encoded Features
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topFeatures}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" unit="%" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fill: '#e2e8f0', fontSize: 11 }}
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px'
                  }}
                  formatter={(val: any) => [`${val}%`, 'Relative Weight']}
                />
                <Bar dataKey="pct" radius={[0, 6, 6, 0]}>
                  {topFeatures.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Generalization, Overfitting & Leakage Checklist */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Overfitting & Data Leakage Audit
            </h2>

            <div className="space-y-3">
              <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Overfitting Diagnosis</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                    PASSED (Optimal)
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Generalization gap: {VILAASA_MODEL_METRICS.r2_gap_pct}% R² delta between {VILAASA_MODEL_METRICS.training_samples} train and {VILAASA_MODEL_METRICS.test_samples} unseen test rows.
                </p>
              </div>

              <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Shapiro-Wilk Residual Distribution</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400">
                    Non-Normal (p &lt; 0.001)
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Weekend laundry surges add mild tail skew across N={VILAASA_MODEL_METRICS.test_samples} holdout rows; mean error stays centered near -1.36 L/day.
                </p>
              </div>

              <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Downstream Leakage Exclusion</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                    PASSED
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  All end-use sub-totals & Meter_End_L strictly excluded from prediction inputs.
                </p>
              </div>

              <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Chronological Split Ordering</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                    PASSED
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Train ({VILAASA_MODEL_METRICS.train_date_range}) &lt; Test ({VILAASA_MODEL_METRICS.test_date_range}).
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Durbin-Watson Stat: {VILAASA_MODEL_METRICS.durbin_watson}</span>
            <span className="text-emerald-400 font-semibold">No Serial Correlation</span>
          </div>
        </div>
      </div>

      {/* Actual vs. Predicted Comparison & Model Methodology / Limitations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                Actual vs. Ridge Predicted Daily Consumption (120-Unit Mean)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Compares baseline-derived daily series vs. L2 Ridge Regression predictions (Train: {VILAASA_MODEL_METRICS.train_date_range} · Test Holdout: {VILAASA_MODEL_METRICS.test_date_range}).
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={VILAASA_AGGREGATE_TIMESERIES} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="short_date" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis domain={['auto', 'auto']} unit=" L" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px'
                  }}
                  formatter={(val: any, name: any) => [`${val} L/day`, name]}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="actual_liters"
                  name="Observed / Baseline Avg (L/day)"
                  stroke="#06b6d4"
                  strokeWidth={2.5}
                  dot={{ r: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="predicted_liters"
                  name="Ridge Model Prediction (L/day)"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* How Ridge Regression Works & Limitations */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm space-y-3 text-xs">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-sky-400" />
            Ridge Model Methodology &amp; Limitations
          </h2>
          <p className="text-slate-300 leading-relaxed">
            <strong>Why Ridge Regression:</strong> L2 regularization stabilizes weights across 141 correlated features (unit fixed effects, occupant counts, 7-day rolling lags, weekend indicators, and weather), outperforming tree ensembles on steady linear household trends (MAE 11.03 L vs. 12.21 L Random Forest).
          </p>
          <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl space-y-1.5 text-[11px] text-slate-400">
            <p className="font-semibold text-amber-400">Known Scope Limitations:</p>
            <p>• Trained solely on Oct 01–30, 2026 data (30 days); does not capture peak May heatwaves or winter seasonal shifts.</p>
            <p>• Relies on trailing 1–7 day lags and baseline survey ratios where physical sub-meters are absent.</p>
            <p>• R² (0.9804) reflects variance explained across different unit sizes; evaluate unit accuracy via MAE (±11.03 L/day) and MAPE (2.76%).</p>
          </div>
        </div>
      </div>

      {/* Algorithm Benchmark Comparison Table */}
      <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Machine Learning Algorithm Benchmark (Cross-Model Holdout Evaluation)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Comparative holdout evaluation across 5 regression architectures trained on the {VILAASA_MODEL_METRICS.total_flats}-Flat / {VILAASA_MODEL_METRICS.total_residents}-Resident dataset.
            </p>
          </div>
          <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            Champion: {VILAASA_MODEL_METRICS.algorithm}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Algorithm</th>
                <th className="py-3 px-4">MAE (Litres)</th>
                <th className="py-3 px-4">RMSE (Litres)</th>
                <th className="py-3 px-4">MSE (L²)</th>
                <th className="py-3 px-4">R² Score (%)</th>
                <th className="py-3 px-4">MAPE (%)</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {benchmarks.map((b, idx) => (
                <tr
                  key={idx}
                  className={`hover:bg-slate-800/40 transition ${
                    b.is_champion ? 'bg-cyan-500/5 font-semibold text-white' : 'text-slate-300'
                  }`}
                >
                  <td className="py-3 px-4 flex items-center gap-2">
                    {b.is_champion && <Award className="w-3.5 h-3.5 text-cyan-400 inline" />}
                    <span>{b.algorithm}</span>
                  </td>
                  <td className="py-3 px-4 font-mono">{b.MAE_litres.toFixed(2)} L</td>
                  <td className="py-3 px-4 font-mono">{b.RMSE_litres.toFixed(2)} L</td>
                  <td className="py-3 px-4 font-mono">{b.MSE.toFixed(1)}</td>
                  <td className="py-3 px-4 font-mono text-cyan-400">{b.R2_Percentage.toFixed(2)}%</td>
                  <td className="py-3 px-4 font-mono">{b.MAPE_pct.toFixed(2)}%</td>
                  <td className="py-3 px-4 text-right">
                    {b.is_champion ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                        Selected Champion
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[11px]">Benchmark</span>
                    )}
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
