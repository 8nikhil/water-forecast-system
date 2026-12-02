import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Database,
  Droplets,
  Lightbulb,
  Play,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

import { VILAASA_MODEL_METRICS } from '../data/migsunVilaasaData';

interface Props {
  onExploreApp: (role: 'resident' | 'utility_admin') => void;
  onOpenSimulator: () => void;
  onNavigate?: (view: string) => void;
}

export const LandingView: React.FC<Props> = ({ onExploreApp, onOpenSimulator, onNavigate }) => {
  const navigateTo = (view: string) => {
    if (onNavigate) {
      onNavigate(view);
    } else {
      onExploreApp('resident');
    }
  };

  const modules = [
    {
      id: 'dashboard',
      title: 'Live Monitor',
      description:
        'Inspect building-wide averages and individual unit telemetry across all 120 flats in Towers A–D.',
      icon: Activity,
      actionLabel: 'Open Live Monitor',
    },
    {
      id: 'analytics',
      title: 'Usage Trends',
      description:
        'Compare daily litres consumed, per-capita LPCD, and weekday vs. weekend usage patterns.',
      icon: BarChart3,
      actionLabel: 'View Usage Trends',
    },
    {
      id: 'forecasting',
      title: 'Demand Forecasting',
      description:
        'Run 7-day and 30-day Ridge Regression demand forecasts calibrated on historical consumption.',
      icon: TrendingUp,
      actionLabel: 'Open Forecasting',
    },
    {
      id: 'anomalies',
      title: 'Leak Alerts',
      description:
        'Review continuous overnight flow flags, severity evidence, and unit-level inspection status.',
      icon: AlertTriangle,
      actionLabel: 'Review Leak Alerts',
    },
    {
      id: 'conservation',
      title: 'Conservation Analytics',
      description:
        'Track unit performance against the 86 LPCD Form-1A design baseline and society targets.',
      icon: ShieldCheck,
      actionLabel: 'Open Conservation',
    },
    {
      id: 'recommendations',
      title: 'Conservation Tips',
      description:
        'Estimate monthly water savings (Litres/month) and bill reductions (₹ INR) for practical fixtures.',
      icon: Lightbulb,
      actionLabel: 'View Recommendations',
    },
  ];

  const specifications = [
    {
      label: 'Residential Property',
      value: 'Migsun Vilaasa · Greater Noida West',
      note: '4 Towers (A–D), 120 monitored flats',
      icon: Building2,
    },
    {
      label: 'Design Baseline',
      value: '86 LPCD (Form-1A Target)',
      note: `Observed building mean: ${VILAASA_MODEL_METRICS.mean_lpcd} LPCD (~${VILAASA_MODEL_METRICS.total_residents} residents)`,
      icon: Droplets,
    },
    {
      label: 'Forecasting Model',
      value: `Ridge Regression (Holdout R² ${(VILAASA_MODEL_METRICS.r2_percentage / 100).toFixed(4)})`,
      note: `MAE ±${VILAASA_MODEL_METRICS.mae_litres} L/day · RMSE ${VILAASA_MODEL_METRICS.rmse_litres} L · MAPE ${VILAASA_MODEL_METRICS.mape_pct}%`,
      icon: TrendingUp,
    },
    {
      label: 'Data Provenance',
      value: 'Seeded Telemetry + Live Entries',
      note: 'Combines simulated unit baselines with manual dial readings and CSV imports',
      icon: Database,
    },
  ];

  return (
    <div className="space-y-14 pb-16 font-sans text-slate-800 dark:text-slate-100">
      {/* 1. HERO OVERVIEW */}
      <section className="relative -mt-4 pt-12 pb-12 overflow-hidden rounded-3xl mx-2 sm:mx-0 bg-slate-900 border border-slate-800 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 relative z-10 text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Migsun Vilaasa · Greater Noida West · 120 Residential Units
          </p>

          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-slate-100 tracking-tight leading-[1.18] max-w-3xl">
            Water consumption monitoring and demand forecasting for residential towers.
          </h1>

          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed mt-4 mb-7">
            Track daily usage across 120 flats in Towers A–D, evaluate Ridge Regression forecasts against Form-1A baselines, and review unusual overnight flow.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onExploreApp('resident')}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition flex items-center gap-2"
            >
              <span>Open Live Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigateTo('forecasting')}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition flex items-center gap-2"
            >
              <TrendingUp className="w-4 h-4 text-slate-400" />
              <span>View Demand Forecast</span>
            </button>

            <button
              onClick={onOpenSimulator}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 text-slate-400" />
              <span>Run Flow Simulation</span>
            </button>
          </div>

          <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 sm:p-5 rounded-xl bg-slate-850 border border-slate-800">
              <p className="text-2xl sm:text-[26px] font-bold text-slate-100 font-mono">120 Units</p>
              <h4 className="text-xs font-semibold text-slate-200 mt-1.5">Residential flats</h4>
              <p className="text-xs text-slate-400 mt-0.5">Towers A–D · {VILAASA_MODEL_METRICS.total_residents} residents</p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-slate-850 border border-slate-800">
              <p className="text-2xl sm:text-[26px] font-bold text-slate-100 font-mono">{VILAASA_MODEL_METRICS.mean_lpcd} LPCD</p>
              <h4 className="text-xs font-semibold text-slate-200 mt-1.5">Building mean</h4>
              <p className="text-xs text-slate-400 mt-0.5">86 LPCD Form-1A target</p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-slate-850 border border-slate-800">
              <p className="text-2xl sm:text-[26px] font-bold text-slate-100 font-mono">{(VILAASA_MODEL_METRICS.r2_percentage / 100).toFixed(4)}</p>
              <h4 className="text-xs font-semibold text-slate-200 mt-1.5">Holdout R²</h4>
              <p className="text-xs text-slate-400 mt-0.5">Ridge · ±{VILAASA_MODEL_METRICS.mae_litres} L/day MAE</p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-slate-850 border border-slate-800">
              <p className="text-2xl sm:text-[26px] font-bold text-slate-100 font-mono">4 Towers</p>
              <h4 className="text-xs font-semibold text-slate-200 mt-1.5">Metered coverage</h4>
              <p className="text-xs text-slate-400 mt-0.5">Daily &amp; hourly telemetry</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PLATFORM MODULES */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
            Platform Modules
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Direct access to monitoring, forecasting, anomaly review, and conservation tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                onClick={() => navigateTo(mod.id)}
                className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-left transition flex flex-col justify-between gap-4 group"
              >
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-slate-100">{mod.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{mod.description}</p>
                </div>

                <span className="text-xs font-semibold text-blue-600 inline-flex items-center gap-1.5">
                  <span>{mod.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. SYSTEM & DATA SPECIFICATIONS */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="p-6 sm:p-8 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 mb-6 border-b border-slate-800">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-100">
                Dataset &amp; Model Specifications
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Verified parameters used across dashboards, forecasts, and billing calculations (₹0.028 / Litre).
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>120 Units Synced</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {specifications.map((spec) => {
              const Icon = spec.icon;
              return (
                <div
                  key={spec.label}
                  className="p-4 rounded-xl bg-slate-850 border border-slate-800 flex items-start gap-3.5"
                >
                  <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 text-slate-300">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {spec.label}
                    </p>
                    <p className="text-sm font-bold text-slate-100 mt-0.5">{spec.value}</p>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{spec.note}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CTA FOOTER CARD */}
      <section className="max-w-5xl mx-auto px-4 text-center">
        <div className="p-8 sm:p-10 rounded-3xl bg-slate-900 border border-slate-800 shadow-sm space-y-4">
          <div className="max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Ready to Make Every Drop Count?
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Inspect live tower consumption averages, run Ridge demand scenarios, and review conservation targets across Migsun Vilaasa.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => onExploreApp('resident')}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-xs transition"
              >
                Open Live Monitoring
              </button>
              <button
                onClick={() => navigateTo('forecasting')}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-700 transition"
              >
                Run 30-Day Demand Forecast
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
