import React, { useState, useMemo } from 'react';
import {
  Lightbulb,
  CheckCircle2,
  Check,
  ChevronDown,
  ChevronUp,
  Home
} from 'lucide-react';
import { Recommendation } from '../types';
import { VILAASA_FLATS_LIST, VilaasaFlat } from '../data/migsunVilaasaData';

interface Props {
  recommendations: Recommendation[];
  onRefresh: () => void;
}

interface FlatTip {
  id: number;
  category: 'fixtures' | 'behavior' | 'leak_fix' | 'irrigation';
  impact_level: 'high' | 'medium';
  difficulty: 'easy' | 'moderate';
  estimated_payback_days: number;
  title: string;
  description: string;
  action_steps: string;
  potential_saving_liters_month: number;
  potential_saving_inr_month: number;
}

export const RecommendationsView: React.FC<Props> = () => {
  const [selectedFlatId, setSelectedFlatId] = useState<string>('ALL_VILAASA');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [statuses, setStatuses] = useState<Record<number, 'pending' | 'in_progress' | 'implemented'>>({
    1: 'in_progress'
  });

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

  // Dynamically generate conservation tips from the flat's 7 measured activities
  const tips: FlatTip[] = useMemo(() => {
    const eu = currentFlat.end_use;
    const occ = currentFlat.occupants;

    const bathSaveMo = Math.round(eu.bathing_l * 0.18 * 30);
    const flushSaveMo = Math.round(eu.toilet_flushing_l * 0.22 * 30);
    const laundrySaveMo = Math.round((eu.washing_clothes_l + eu.washing_utensils_l) * 0.15 * 30);
    const cleaningReuseMo = Math.round(eu.house_cleaning_l * 0.45 * 30);
    const leakCheckMo = Math.round(currentFlat.daily_liters * 0.06 * 30);

    return [
      {
        id: 1,
        category: 'fixtures',
        impact_level: 'high',
        difficulty: 'easy',
        estimated_payback_days: 18,
        title: `Install 3-Star Low-Flow Showerheads & Tap Aerators`,
        description: `Bathing currently consumes ${eu.bathing_l} L/day (${(eu.bathing_l / occ).toFixed(1)} LPCD vs 32.0 LPCD target). Fitting 6 L/min pressure-compensating aerators trims shower volume by 18% without comfort loss.`,
        action_steps: `1. Measure existing shower flow using a 10L bucket test.\n2. Screw 6 L/min foam aerators onto bathroom and washbasin taps.\n3. Target ${(eu.bathing_l * 0.82).toFixed(1)} L/day post-retrofit.`,
        potential_saving_liters_month: bathSaveMo,
        potential_saving_inr_month: +(bathSaveMo * 0.028).toFixed(2),
      },
      {
        id: 2,
        category: 'fixtures',
        impact_level: 'high',
        difficulty: 'easy',
        estimated_payback_days: 24,
        title: `Calibrate Dual-Flush Cistern Float & Flush Volume`,
        description: `Toilet flushing accounts for ${eu.toilet_flushing_l} L/day (${(eu.toilet_flushing_l / occ).toFixed(1)} LPCD vs 19.0 LPCD baseline). Converting older 9L cisterns to 3L/6L dual-flush or adding a displacement bag saves 22%.`,
        action_steps: `1. Inspect flush cistern tank fill-level line.\n2. Ensure half-flush button (3L) works independently of full flush (6L).\n3. Check cistern rubber flapper for silent trickle.`,
        potential_saving_liters_month: flushSaveMo,
        potential_saving_inr_month: +(flushSaveMo * 0.028).toFixed(2),
      },
      {
        id: 3,
        category: 'behavior',
        impact_level: 'medium',
        difficulty: 'easy',
        estimated_payback_days: 0,
        title: `Batch Laundry Loads & Two-Basin Utensil Rinsing`,
        description: `Combined clothes (${eu.washing_clothes_l} L/day) and utensil washing (${eu.washing_utensils_l} L/day) total ${(eu.washing_clothes_l + eu.washing_utensils_l).toFixed(1)} L/day. Avoiding half-load wash cycles and turning taps off while scrubbing cuts 15%.`,
        action_steps: `1. Accumulate full drum loads instead of daily partial machine cycles.\n2. Pre-soak utensils in a plugged sink basin rather than continuous running water.\n3. Enable Eco-Wash mode on front/top-load machines.`,
        potential_saving_liters_month: laundrySaveMo,
        potential_saving_inr_month: +(laundrySaveMo * 0.028).toFixed(2),
      },
      {
        id: 4,
        category: 'irrigation',
        impact_level: 'medium',
        difficulty: 'easy',
        estimated_payback_days: 0,
        title: `Reuse RO Reject & Washing Rinse Water for Floor Mopping`,
        description: `House cleaning uses ${eu.house_cleaning_l} L/day (${(eu.house_cleaning_l / occ).toFixed(1)} LPCD). Redirecting drinking-filter (RO) reject water and final laundry rinse satisfies 45% of mopping & balcony needs.`,
        action_steps: `1. Place a clean 15L collection bucket under the kitchen RO drain pipe.\n2. Use collected water for daily floor mopping and indoor balcony plants.\n3. Keep fresh Municipal water strictly for drinking (${eu.drinking_l} L/day) and cooking (${eu.cooking_l} L/day).`,
        potential_saving_liters_month: cleaningReuseMo,
        potential_saving_inr_month: +(cleaningReuseMo * 0.028).toFixed(2),
      },
      {
        id: 5,
        category: 'leak_fix',
        impact_level: 'high',
        difficulty: 'moderate',
        estimated_payback_days: 10,
        title: `Overnight Meter Dial Verification for Slow Seepage`,
        description: `Prevents background valve drips across kitchen, WC, and utility connections (~6% hidden baseline wastage across high-occupancy flats).`,
        action_steps: `1. Note smart meter dial reading at 23:00 when no taps are open.\n2. Verify identical reading at 05:30 before morning routines begin.\n3. Replace worn angle-cock washers if dial advances.`,
        potential_saving_liters_month: leakCheckMo,
        potential_saving_inr_month: +(leakCheckMo * 0.028).toFixed(2),
      }
    ];
  }, [currentFlat]);

  const filtered = tips.filter((t) => categoryFilter === 'all' || t.category === categoryFilter);
  const implementedCount = Object.values(statuses).filter((s) => s === 'implemented').length;
  const totalPotentialLitersMonth = tips.reduce((acc, t) => acc + t.potential_saving_liters_month, 0);
  const totalPotentialInrMonth = tips.reduce((acc, t) => acc + t.potential_saving_inr_month, 0);

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-400" />
              <span>AI Conservation & Efficiency Advisor</span>
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {implementedCount} Actions Implemented
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Tailored activity-level water saving roadmap derived from {totalOccupants} residents across 20 Migsun Vilaasa flats.
          </p>
        </div>

        {/* Flat Selector */}
        <div className="flex items-center bg-slate-950 p-1.5 px-3 rounded-xl border border-slate-800 self-start md:self-auto">
          <Home className="w-4 h-4 text-amber-400 mr-2" />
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
      </div>

      {/* Cumulative Potential Savings Summary */}
      <div className="p-6 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-cyan-950/40 border border-emerald-500/30 rounded-2xl shadow-lg">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1">
              Total Potential Water Savings
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white font-mono">
                {totalPotentialLitersMonth.toLocaleString()}
              </span>
              <span className="text-xs text-slate-400">Litres / month</span>
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Equivalent to {((totalPotentialLitersMonth * 12) / 1000).toFixed(1)} m³ / year
            </span>
          </div>

          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1">
              Estimated Monthly Bill Savings
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-emerald-400 font-mono">
                ₹{Math.round(totalPotentialInrMonth).toLocaleString()}
              </span>
              <span className="text-xs text-slate-400">/ month</span>
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block font-mono">
              ~₹{Math.round(totalPotentialInrMonth * 12).toLocaleString()} Annual Household ROI
            </span>
          </div>

          <div className="sm:border-l sm:border-slate-800 sm:pl-6 text-xs text-slate-400">
            <span className="font-semibold text-slate-300 block mb-1">Target Scope ({selectedFlatId === 'ALL_VILAASA' ? 'Complex' : `Flat ${selectedFlatId}`}):</span>
            <div className="space-y-1 font-mono">
              <div className="flex justify-between">
                <span>Family Profile:</span>
                <span className="text-cyan-400 font-bold">{currentFlat.family_type}</span>
              </div>
              <div className="flex justify-between">
                <span>Baseline Draw:</span>
                <span className="text-white font-bold">{currentFlat.daily_liters} L/day</span>
              </div>
              <div className="flex justify-between">
                <span>Active LPCD:</span>
                <span className="text-emerald-400 font-bold">{currentFlat.lpcd} LPCD</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-800 pb-2 overflow-x-auto">
        {[
          { id: 'all', label: `All Categories (${tips.length})` },
          { id: 'fixtures', label: 'Bathing & Toilet Fixtures' },
          { id: 'behavior', label: 'Laundry & Utensil Habits' },
          { id: 'irrigation', label: 'Cleaning & Greywater Reuse' },
          { id: 'leak_fix', label: 'Plumbing & Leak Audit' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCategoryFilter(tab.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition shrink-0 ${
              categoryFilter === tab.id ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Recommendations Cards */}
      <div className="space-y-4">
        {filtered.map((rec) => {
          const isExpanded = expandedId === rec.id;
          const st = statuses[rec.id] || 'pending';
          const isImplemented = st === 'implemented';
          const isInProgress = st === 'in_progress';

          return (
            <div
              key={rec.id}
              className={`p-6 bg-slate-900 border rounded-2xl transition shadow-sm ${
                isImplemented
                  ? 'border-emerald-500/40 bg-emerald-950/10'
                  : isInProgress
                  ? 'border-amber-500/40'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                        rec.impact_level === 'high'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-cyan-500/20 text-cyan-300'
                      }`}
                    >
                      {rec.impact_level} Impact
                    </span>

                    <span className="px-2 py-0.5 text-[10px] uppercase font-mono text-slate-400 bg-slate-950 rounded">
                      {rec.category.replace('_', ' ')}
                    </span>

                    <span className="text-[11px] text-slate-400 capitalize">
                      Difficulty: <strong>{rec.difficulty}</strong>
                    </span>

                    {rec.estimated_payback_days > 0 && (
                      <span className="text-[11px] text-slate-400">
                        Payback: <strong>{rec.estimated_payback_days} days</strong>
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-white">{rec.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{rec.description}</p>

                  <div>
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                      className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold pt-1"
                    >
                      <span>{isExpanded ? 'Hide Implementation Steps' : 'View Step-by-Step Checklist'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    {isExpanded && (
                      <div className="mt-3 p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 whitespace-pre-line leading-relaxed font-sans">
                        {rec.action_steps}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col md:items-end justify-between gap-4 md:w-60 shrink-0">
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl w-full text-right font-mono">
                    <span className="text-[10px] text-slate-400 uppercase block">Monthly Savings</span>
                    <span className="text-lg font-black text-emerald-400 block">
                      ₹{rec.potential_saving_inr_month.toFixed(0)}/mo
                    </span>
                    <span className="text-xs text-white block">
                      {rec.potential_saving_liters_month.toLocaleString()} Litres / mo
                    </span>
                  </div>

                  <div className="flex items-center gap-2 w-full justify-end">
                    {isImplemented ? (
                      <span className="px-3 py-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Implemented</span>
                      </span>
                    ) : (
                      <>
                        <button
                          onClick={() => setStatuses((prev) => ({ ...prev, [rec.id]: 'in_progress' }))}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition ${
                            isInProgress
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          {isInProgress ? 'In Progress' : 'Start'}
                        </button>
                        <button
                          onClick={() => setStatuses((prev) => ({ ...prev, [rec.id]: 'implemented' }))}
                          className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/30 transition flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark Done</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
