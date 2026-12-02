import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Download,
  Upload,
  Printer,
  Layers,
  Lightbulb,
  Home,
  Users
} from 'lucide-react';
import { api } from '../services/api';
import { VILAASA_FLATS_LIST, VILAASA_ACTIVITY_BENCHMARKS, VilaasaFlat } from '../data/migsunVilaasaData';

interface Props {
  onOpenCsvImport: () => void;
}

export const ReportsView: React.FC<Props> = ({ onOpenCsvImport }) => {
  const [selectedFlatId, setSelectedFlatId] = useState<string>('ALL_VILAASA');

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
          bathing_l: +(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.bathing_l, 0)).toFixed(1),
          toilet_flushing_l: +(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.toilet_flushing_l, 0)).toFixed(1),
          washing_clothes_l: +(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.washing_clothes_l, 0)).toFixed(1),
          washing_utensils_l: +(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.washing_utensils_l, 0)).toFixed(1),
          house_cleaning_l: +(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.house_cleaning_l, 0)).toFixed(1),
          drinking_l: +(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.drinking_l, 0)).toFixed(1),
          cooking_l: +(VILAASA_FLATS_LIST.reduce((a, f) => a + f.end_use.cooking_l, 0)).toFixed(1),
        }
      };
    }
    return VILAASA_FLATS_LIST.find((f) => f.flat_id === selectedFlatId) || VILAASA_FLATS_LIST[0];
  }, [selectedFlatId, totalOccupants, totalDailyLiters]);

  const auditStats = useMemo(() => {
    const monthlyL = currentFlat.monthly_liters;
    const monthlyM3 = +(monthlyL / 1000.0).toFixed(2);
    const tariffPerM3 = 28.0; // ₹28 per 1,000 L
    const billInr = +(monthlyM3 * tariffPerM3).toFixed(0);
    const form1aMonthlyCap = Math.round(currentFlat.form1a_target_liters * 30);
    const excessMonthlyL = Math.max(0, Math.round(monthlyL - form1aMonthlyCap));
    const excessCostInr = Math.round(excessMonthlyL * 0.028);
    const reportCode = selectedFlatId === 'ALL_VILAASA' ? 'AUD-VILAASA-COMPLEX-202610' : `AUD-VILAASA-${selectedFlatId}-202610`;

    return {
      monthlyL,
      monthlyM3,
      tariffPerM3,
      billInr,
      form1aMonthlyCap,
      excessMonthlyL,
      excessCostInr,
      reportCode
    };
  }, [currentFlat, selectedFlatId]);

  const activityRows = useMemo(() => {
    const eu = currentFlat.end_use;
    const items = [
      { label: 'Bathing & Shower', dailyL: eu.bathing_l, benchLpcd: 32.0 },
      { label: 'Toilet Flushing', dailyL: eu.toilet_flushing_l, benchLpcd: 19.0 },
      { label: 'Washing Clothes', dailyL: eu.washing_clothes_l, benchLpcd: 12.5 },
      { label: 'Washing Utensils', dailyL: eu.washing_utensils_l, benchLpcd: 9.5 },
      { label: 'House Cleaning', dailyL: eu.house_cleaning_l, benchLpcd: 6.5 },
      { label: 'Drinking Water', dailyL: eu.drinking_l, benchLpcd: 3.2 },
      { label: 'Cooking & Kitchen', dailyL: eu.cooking_l, benchLpcd: 3.2 },
    ];
    return items.map((item) => ({
      ...item,
      monthlyL: Math.round(item.dailyL * 30),
      actualLpcd: +(item.dailyL / currentFlat.occupants).toFixed(2),
      sharePct: +((item.dailyL / currentFlat.daily_liters) * 100).toFixed(1)
    }));
  }, [currentFlat]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Header with Export & Import Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <span>Audit Reports & Water Accounting Center</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Official 30-day Migsun Vilaasa flat-level &amp; complex water audit (20 Flats · {totalOccupants} Residents)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-950 p-1 px-2.5 rounded-xl border border-slate-800">
            <Home className="w-3.5 h-3.5 text-emerald-400 mr-2" />
            <select
              value={selectedFlatId}
              onChange={(e) => setSelectedFlatId(e.target.value)}
              className="bg-transparent text-white text-xs font-semibold py-1 pr-2 focus:outline-none cursor-pointer"
            >
              <option value="ALL_VILAASA" className="bg-slate-900 text-cyan-300">
                Complex Audit (All 20 Flats · {totalOccupants} Occ)
              </option>
              {VILAASA_FLATS_LIST.map((f) => (
                <option key={f.flat_id} value={f.flat_id} className="bg-slate-900 text-white">
                  Flat {f.flat_id} ({f.family_type} · {f.occupants} Occ)
                </option>
              ))}
            </select>
          </div>

          <a
            href={api.exportCsvUrl()}
            download
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-200 transition flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV</span>
          </a>

          <button
            onClick={onOpenCsvImport}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-200 transition flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-purple-400" />
            <span>Import CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-600/30 transition flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Audit Report</span>
          </button>
        </div>
      </div>

      <div className="p-8 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl space-y-8 print:bg-white print:text-black print:border-none print:shadow-none">
        
        {/* Printable Report Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-slate-800 print:border-slate-300">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 block mb-1">
              Official 30-Day Audit • {auditStats.reportCode}
            </span>
            <h2 className="text-2xl font-black text-white print:text-black">
              Comprehensive Residential Water &amp; End-Use Audit
            </h2>
            <p className="text-xs text-slate-400 print:text-slate-600 mt-1">
              Issued for {selectedFlatId === 'ALL_VILAASA' ? 'Migsun Vilaasa Complex (20 Flats)' : `Flat ${selectedFlatId} (${currentFlat.family_type} Household)`} • Sector ETA-2, Greater Noida
            </p>
          </div>

          <div className="text-right text-xs text-slate-400 print:text-slate-600 font-mono shrink-0">
            <p>Audit Window: 2026-10-01 to 2026-10-30</p>
            <p>Total Billing Days: 30 Days</p>
            <p>Monitored Residents: {currentFlat.occupants} Persons ({currentFlat.family_type})</p>
          </div>
        </div>

        {/* Consumption Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-950 print:bg-slate-50 border border-slate-800 print:border-slate-200 rounded-2xl">
            <span className="text-[10px] text-slate-400 print:text-slate-600 uppercase font-semibold block">
              Total 30-Day Volume
            </span>
            <p className="text-2xl font-black text-white print:text-black font-mono mt-0.5">
              {auditStats.monthlyL.toLocaleString()} L
            </p>
            <span className="text-[11px] text-slate-500 font-mono">
              {auditStats.monthlyM3} m³ (Cubic Meters)
            </span>
          </div>

          <div className="p-4 bg-slate-950 print:bg-slate-50 border border-slate-800 print:border-slate-200 rounded-2xl">
            <span className="text-[10px] text-slate-400 print:text-slate-600 uppercase font-semibold block">
              Daily Average Draw
            </span>
            <p className="text-2xl font-black text-cyan-400 font-mono mt-0.5">
              {currentFlat.daily_liters.toLocaleString()} L/d
            </p>
            <span className="text-[11px] text-slate-500 font-mono">
              {currentFlat.lpcd} LPCD (Form-1A Target: 86 LPCD)
            </span>
          </div>

          <div className="p-4 bg-slate-950 print:bg-slate-50 border border-slate-800 print:border-slate-200 rounded-2xl">
            <span className="text-[10px] text-slate-400 print:text-slate-600 uppercase font-semibold block">
              Estimated Monthly Bill
            </span>
            <p className="text-2xl font-black text-emerald-400 font-mono mt-0.5">
              ₹{auditStats.billInr.toLocaleString()}
            </p>
            <span className="text-[11px] text-slate-500">
              Tariff: ₹{auditStats.tariffPerM3}/m³ (1,000 L)
            </span>
          </div>

          <div className="p-4 bg-slate-950 print:bg-slate-50 border border-slate-800 print:border-slate-200 rounded-2xl">
            <span className="text-[10px] text-slate-400 print:text-slate-600 uppercase font-semibold block">
              Form-1A Variance (30d)
            </span>
            <p className={`text-2xl font-black font-mono mt-0.5 ${auditStats.excessMonthlyL > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {auditStats.excessMonthlyL > 0 ? `+${auditStats.excessMonthlyL.toLocaleString()} L` : 'Compliant'}
            </p>
            <span className="text-[11px] text-slate-500 font-mono">
              {auditStats.excessMonthlyL > 0 ? `₹${auditStats.excessCostInr} above 86 LPCD cap` : `Cap: ${auditStats.form1aMonthlyCap.toLocaleString()} L/mo`}
            </span>
          </div>
        </div>

        {/* 7-Activity End-Use Consumption Table */}
        <div>
          <h3 className="text-sm font-bold text-white print:text-black uppercase tracking-wider mb-3 flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>End-Use Activity Attribution Table (7 Measured Channels)</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-800 print:border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-950 print:bg-slate-100 text-slate-400 print:text-slate-600 uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Household Activity</th>
                  <th className="py-2.5 px-3 text-right">Daily Volume</th>
                  <th className="py-2.5 px-3 text-right">30-Day Volume</th>
                  <th className="py-2.5 px-3 text-right">Actual LPCD</th>
                  <th className="py-2.5 px-3 text-right">Benchmark LPCD</th>
                  <th className="py-2.5 px-3 text-right">Share (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 print:divide-slate-200 font-mono">
                {activityRows.map((r) => (
                  <tr key={r.label}>
                    <td className="py-2.5 px-3 font-sans font-semibold text-white print:text-black">{r.label}</td>
                    <td className="py-2.5 px-3 text-right text-cyan-400">{r.dailyL.toLocaleString()} L/d</td>
                    <td className="py-2.5 px-3 text-right text-white print:text-black">{r.monthlyL.toLocaleString()} L</td>
                    <td className="py-2.5 px-3 text-right text-slate-300 print:text-black">{r.actualLpcd} LPCD</td>
                    <td className="py-2.5 px-3 text-right text-emerald-400">{r.benchLpcd} LPCD</td>
                    <td className="py-2.5 px-3 text-right text-slate-400">{r.sharePct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Individual Resident Member Table when single flat is selected */}
        {selectedFlatId !== 'ALL_VILAASA' && currentFlat.residents && (
          <div>
            <h3 className="text-sm font-bold text-white print:text-black uppercase tracking-wider mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-400" />
              <span>Flat {selectedFlatId} Individual Member Breakdown ({currentFlat.occupants} Residents)</span>
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-800 print:border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-950 print:bg-slate-100 text-slate-400 uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Flat Member</th>
                    <th className="py-2.5 px-3 text-right">Bathing</th>
                    <th className="py-2.5 px-3 text-right">Flushing</th>
                    <th className="py-2.5 px-3 text-right">Clothes</th>
                    <th className="py-2.5 px-3 text-right">Utensils</th>
                    <th className="py-2.5 px-3 text-right">Cleaning</th>
                    <th className="py-2.5 px-3 text-right">Daily Total</th>
                    <th className="py-2.5 px-3 text-right">30-Day Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 font-mono">
                  {currentFlat.residents.map((res) => (
                    <tr key={res.resident_unit}>
                      <td className="py-2.5 px-3 font-sans font-semibold text-white print:text-black">{res.resident_unit}</td>
                      <td className="py-2.5 px-3 text-right text-slate-300">{res.bathing_l} L</td>
                      <td className="py-2.5 px-3 text-right text-slate-300">{res.toilet_flushing_l} L</td>
                      <td className="py-2.5 px-3 text-right text-slate-300">{res.washing_clothes_l} L</td>
                      <td className="py-2.5 px-3 text-right text-slate-300">{res.washing_utensils_l} L</td>
                      <td className="py-2.5 px-3 text-right text-slate-300">{res.house_cleaning_l} L</td>
                      <td className="py-2.5 px-3 text-right text-cyan-400 font-bold">{res.daily_total_litres} L</td>
                      <td className="py-2.5 px-3 text-right text-emerald-400">{res.monthly_total_litres_30d.toLocaleString()} L</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Prioritized Conservation Roadmap */}
        <div>
          <h3 className="text-sm font-bold text-white print:text-black uppercase tracking-wider mb-3 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-emerald-400" />
            <span>Prioritized Conservation Remediation Checklist</span>
          </h3>
          <div className="space-y-2">
            {[
              {
                title: 'Retrofit 6 L/min Bathroom Aerators & Low-Flow Showerheads',
                cat: 'Bathing Optimization (18% savings)',
                litersMo: Math.round(currentFlat.end_use.bathing_l * 0.18 * 30),
              },
              {
                title: 'Dual-Flush Toilet Tank Calibration (3L/6L Mode)',
                cat: 'Toilet Flushing Efficiency (22% savings)',
                litersMo: Math.round(currentFlat.end_use.toilet_flushing_l * 0.22 * 30),
              },
              {
                title: 'Full-Load Laundry Cycles & RO Reject Mopping Reuse',
                cat: 'Appliance & Greywater Reuse (15-45% savings)',
                litersMo: Math.round((currentFlat.end_use.washing_clothes_l * 0.15 + currentFlat.end_use.house_cleaning_l * 0.45) * 30),
              }
            ].map((act, index) => (
              <div
                key={index}
                className="p-3 bg-slate-950 print:bg-slate-50 border border-slate-800 print:border-slate-200 rounded-xl flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                    {index + 1}
                  </span>
                  <div>
                    <span className="font-bold text-white print:text-black block">{act.title}</span>
                    <span className="text-[11px] text-slate-400 print:text-slate-600">{act.cat}</span>
                  </div>
                </div>

                <div className="text-right font-mono shrink-0">
                  <span className="font-bold text-emerald-400 block">
                    ₹{Math.round(act.litersMo * 0.028).toLocaleString()} / month
                  </span>
                  <span className="text-[10px] text-slate-400 print:text-slate-600">
                    Saves {act.litersMo.toLocaleString()} L/mo
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Footer */}
        <div className="pt-6 border-t border-slate-800 print:border-slate-300 flex flex-col sm:flex-row justify-between text-[11px] text-slate-500 print:text-slate-600 font-mono">
          <span>Migsun Vilaasa Audit • MoEFCC Form-1A Compliance (86.0 LPCD)</span>
          <span>AquaPulse Water Intelligence Platform • 20 Flats / 100 Residents</span>
        </div>

      </div>

    </div>
  );
};
