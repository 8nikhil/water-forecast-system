"""
AquaPulse: Build Unified 120-Flat Dataset (20 Original Excel Flats + 100 Separate New Flats)
Each of the 100 resident/household rows gets its own completely unique Flat Number (zero duplicate
flat IDs and zero -M1/-M2 suffixes), calibrated so the 120-flat average sits cleanly in 86-87 LPCD.
Outputs updated CSVs for baselines, 30-day timeseries (3,600 records), benchmarks, and ML training.
"""

import io
import random
from pathlib import Path
import numpy as np
import pandas as pd

from process_100person_data import RAW_100_PERSON_CSV

BASE_DIR = Path(__file__).resolve().parent.parent
DATASETS_DIR = BASE_DIR / "datasets"
PROCESSED_DIR = DATASETS_DIR / "processed"
SYNTHETIC_DIR = DATASETS_DIR / "synthetic"
PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
SYNTHETIC_DIR.mkdir(parents=True, exist_ok=True)

EXCEL_20_PATH = Path(
    "C:/Users/ASUS/.gemini/antigravity/brain/e653c78a-2cc7-4c3b-ae93-e65173987f55/.user_uploaded/media_1794978884472_6e55f6ea.xlsx"
)

# All 120 unique flat slots across Towers A, B, C, D (Floors 1-6, Units 01-05 = 30 per tower)
ALL_120_FLAT_SLOTS = [
    f"{tower}-{floor}0{unit}"
    for tower in ["A", "B", "C", "D"]
    for floor in range(1, 7)
    for unit in range(1, 6)
]

ORIGINAL_20_FLATS = [
    "A-101", "A-102", "A-103", "A-201", "A-202",
    "B-101", "B-102", "B-201", "B-202", "B-301",
    "C-101", "C-102", "C-201", "C-202", "C-301",
    "D-101", "D-102", "D-201", "D-202", "D-301",
]


def classify_tier(lpcd: float) -> str:
    if lpcd < 82.0:
        return "Low"
    if lpcd <= 90.0:
        return "Moderate"
    return "High"


def run():
    assert len(ALL_120_FLAT_SLOTS) == 120
    assert all(f in ALL_120_FLAT_SLOTS for f in ORIGINAL_20_FLATS)

    remaining_100_slots = [f for f in ALL_120_FLAT_SLOTS if f not in ORIGINAL_20_FLATS]
    assert len(remaining_100_slots) == 100

    # Deterministic random shuffle of the 100 new unique flat numbers
    shuffled_100 = remaining_100_slots.copy()
    random.Random(2026).shuffle(shuffled_100)

    # 1. Load the 20 original Excel flats
    df20 = pd.read_excel(EXCEL_20_PATH, sheet_name="20_Houses_Summary", skiprows=3)
    df20 = df20.dropna(subset=["Flat_ID"])
    df20 = df20[df20["Flat_ID"] != "TOTAL / AVG"].copy()
    assert len(df20) == 20

    df20_ts = pd.read_excel(EXCEL_20_PATH, sheet_name="30Day_Daily_Dataset", skiprows=3)
    df20_ts["Date"] = pd.to_datetime(df20_ts["Date"]).dt.strftime("%Y-%m-%d")

    # 2. Load the 100 new records — treat each row as a COMPLETELY SEPARATE flat
    df100 = pd.read_csv(io.StringIO(RAW_100_PERSON_CSV))
    assert len(df100) == 100
    df100["Assigned_Flat_ID"] = shuffled_100

    # Mild calibration multiplier so the 120-flat mean LPCD sits squarely in 86-87 LPCD
    calib_factor = 1.007

    all_baseline_rows = []

    # Add original 20 Excel flats
    for _, row in df20.iterrows():
        fid = str(row["Flat_ID"]).strip()
        occ = int(row["Occupants"])
        ftype = "Joint" if occ >= 5 else "Nuclear"
        lpcd = round(float(row["Per_Head_Daily_L (LPCD)"]), 2)
        daily_l = round(float(row["Total_House_Daily_L"]), 1)
        monthly_l = round(float(row["Total_House_Monthly_L (30d)"]), 1)
        all_baseline_rows.append({
            "Flat_ID": fid,
            "Source_Batch": "Original 20 Houses",
            "Family_Type": ftype,
            "Occupants": occ,
            "Usage_Category": str(row["Usage_Category"]),
            "Per_Head_Daily_L (LPCD)": lpcd,
            "Total_House_Daily_L": daily_l,
            "Per_Head_Monthly_L (30d)": round(monthly_l / occ, 1),
            "Total_House_Monthly_L (30d)": monthly_l,
            "Total_House_Annual_L (365d)": round(daily_l * 365.0, 1),
            "Bathing_L": round(float(row["Bathing_L"]), 1),
            "Toilet_Flushing_L": round(float(row["Toilet_Flushing_L"]), 1),
            "Washing_Clothes_L": round(float(row["Washing_Clothes_L"]), 1),
            "Washing_Utensils_L": round(float(row["Washing_Utensils_L"]), 1),
            "House_Cleaning_L": round(float(row["House_Cleaning_L"]), 1),
            "Drinking_L": round(float(row["Drinking_L"]), 1),
            "Cooking_L": round(float(row["Cooking_L"]), 1),
        })

    # Add 100 new separate flats (one per row in df100, scaled cleanly to flat occupancy & 86-87 avg LPCD)
    for _, row in df100.iterrows():
        fid = str(row["Assigned_Flat_ID"])
        occ = int(row["family_members"])
        ftype = str(row["family_type"])

        bath = round(float(row["bathing_l_day"]) * occ * calib_factor, 1)
        flush = round(float(row["toilet_flushing_l_day"]) * occ * calib_factor, 1)
        clothes = round(float(row["washing_clothes_l_day"]) * occ * calib_factor, 1)
        utensils = round(float(row["washing_utensils_l_day"]) * occ * calib_factor, 1)
        clean = round(float(row["house_cleaning_l_day"]) * occ * calib_factor, 1)
        drink = round(float(row["drinking_l_day"]) * occ * calib_factor, 1)
        cook = round(float(row["cooking_l_day"]) * occ * calib_factor, 1)

        daily_l = round(bath + flush + clothes + utensils + clean + drink + cook, 1)
        lpcd = round(daily_l / occ, 2)
        monthly_l = round(daily_l * 30.0, 1)

        all_baseline_rows.append({
            "Flat_ID": fid,
            "Source_Batch": "Extended 100 Flats",
            "Family_Type": ftype,
            "Occupants": occ,
            "Usage_Category": classify_tier(lpcd),
            "Per_Head_Daily_L (LPCD)": lpcd,
            "Total_House_Daily_L": daily_l,
            "Per_Head_Monthly_L (30d)": round(monthly_l / occ, 1),
            "Total_House_Monthly_L (30d)": monthly_l,
            "Total_House_Annual_L (365d)": round(daily_l * 365.0, 1),
            "Bathing_L": bath,
            "Toilet_Flushing_L": flush,
            "Washing_Clothes_L": clothes,
            "Washing_Utensils_L": utensils,
            "House_Cleaning_L": clean,
            "Drinking_L": drink,
            "Cooking_L": cook,
        })

    df_120 = pd.DataFrame(all_baseline_rows).sort_values("Flat_ID").reset_index(drop=True)
    assert len(df_120) == 120
    assert df_120["Flat_ID"].nunique() == 120

    df_120.to_csv(PROCESSED_DIR / "migsun_vilaasa_baseline_end_use.csv", index=False)
    df_120.to_csv(PROCESSED_DIR / "migsun_vilaasa_120_flats.csv", index=False)

    # 3. Build 30-day Timeseries across ALL 120 flats (120 x 30 = 3,600 records)
    unique_dates = sorted(df20_ts["Date"].unique().tolist())[:30]
    np_rng = np.random.default_rng(2026)

    # Weather profile per day (from original 30-day Greater Noida telemetry averages)
    weather_by_date = {}
    for d_str in unique_dates:
        sub_d = df20_ts[df20_ts["Date"] == d_str]
        weather_by_date[d_str] = {
            "temp": round(float(sub_d["Temperature_C"].mean()), 1),
            "rain": round(float(sub_d["Rainfall_mm"].max()), 1),
        }

    ts_records = []

    # Use actual 30-day rows for original 20 flats (preserving Family_Type column)
    for _, r in df20_ts.iterrows():
        fid = str(r["Flat_ID"]).strip()
        occ = int(r["Occupants"])
        ftype = "Joint" if occ >= 5 else "Nuclear"
        ts_records.append({
            "Date": str(r["Date"]),
            "Day_of_Week": str(r["Day_of_Week"]),
            "Flat_ID": fid,
            "Family_Type": ftype,
            "Usage_Tier": str(r["Usage_Tier"]),
            "Occupants": occ,
            "Meter_Start_L": round(float(r["Meter_Start_L"]), 1),
            "Meter_End_L": round(float(r["Meter_End_L"]), 1),
            "Per_Head_Consumption_L (LPCD)": round(float(r["Per_Head_Consumption_L (LPCD)"]), 2),
            "House_Daily_Consumption_L": round(float(r["House_Daily_Consumption_L"]), 1),
            "Temperature_C": round(float(r["Temperature_C"]), 1),
            "Rainfall_mm": round(float(r["Rainfall_mm"]), 1),
            "Supply_Source": str(r["Supply_Source"]),
            "Leak_Flag": int(r["Leak_Flag"]),
            "Notes": str(r["Notes"]),
        })

    # Generate realistic 30-day curves for the 100 new separate flats matching their 30d total
    for _, brow in df_120[df_120["Source_Batch"] == "Extended 100 Flats"].iterrows():
        fid = str(brow["Flat_ID"])
        occ = int(brow["Occupants"])
        ftype = str(brow["Family_Type"])
        tier = str(brow["Usage_Category"])
        target_monthly = float(brow["Total_House_Monthly_L (30d)"])

        weights = []
        temps = []
        rains = []
        sources = []
        for d_str in unique_dates:
            dt = pd.Timestamp(d_str)
            dow = dt.day_of_week
            base_temp = weather_by_date[d_str]["temp"]
            temp_c = round(base_temp + float(np_rng.normal(0, 0.9)), 1)
            rain_mm = weather_by_date[d_str]["rain"]
            src = str(np_rng.choice(["Municipal", "Municipal", "Mixed (Municipal+Borewell)", "Borewell"]))

            wk_mult = 1.045 if dow >= 5 else 0.982
            wx_mult = 1.0 + (temp_c - 29.5) * 0.011 - min(rain_mm * 0.004, 0.05)
            noise = float(np_rng.normal(1.0, 0.025))
            weights.append(wk_mult * wx_mult * noise)
            temps.append(temp_c)
            rains.append(rain_mm)
            sources.append(src)

        w_arr = np.array(weights)
        daily_vals = np.round((w_arr / w_arr.sum()) * target_monthly, 1)
        daily_vals[-1] = round(daily_vals[-1] + (target_monthly - daily_vals.sum()), 1)

        cursor = round(float(np_rng.uniform(16000.0, 52000.0)), 1)
        for idx, d_str in enumerate(unique_dates):
            dt = pd.Timestamp(d_str)
            cons = float(daily_vals[idx])
            m_start = round(cursor, 1)
            m_end = round(cursor + cons, 1)
            cursor = m_end
            lpcd = round(cons / occ, 2)
            leak_flag = 1 if lpcd > 103.0 else 0
            note = "High LPCD Peak (>103)" if leak_flag else ("Weekend Household Peak" if dt.day_of_week >= 5 else "Normal")

            ts_records.append({
                "Date": d_str,
                "Day_of_Week": dt.strftime("%A"),
                "Flat_ID": fid,
                "Family_Type": ftype,
                "Usage_Tier": tier,
                "Occupants": occ,
                "Meter_Start_L": m_start,
                "Meter_End_L": m_end,
                "Per_Head_Consumption_L (LPCD)": lpcd,
                "House_Daily_Consumption_L": cons,
                "Temperature_C": temps[idx],
                "Rainfall_mm": rains[idx],
                "Supply_Source": sources[idx],
                "Leak_Flag": leak_flag,
                "Notes": note,
            })

    df_ts = pd.DataFrame(ts_records).sort_values(["Flat_ID", "Date"]).reset_index(drop=True)
    df_ts.to_csv(PROCESSED_DIR / "migsun_vilaasa_daily_timeseries.csv", index=False)

    # Compatibility CSVs
    df_compat = pd.DataFrame({
        "date": df_ts["Date"],
        "location": "Migsun Vilaasa - " + df_ts["Flat_ID"],
        "consumption_liters": df_ts["House_Daily_Consumption_L"],
        "rainfall_mm": df_ts["Rainfall_mm"],
        "temperature_c": df_ts["Temperature_C"],
        "source_type": "migsun_vilaasa_120_flats",
    })
    df_compat.to_csv(PROCESSED_DIR / "cleaned_water_consumption.csv", index=False)
    df_compat.to_csv(SYNTHETIC_DIR / "synthetic_water_consumption.csv", index=False)

    mean_lpcd = float(df_120["Per_Head_Daily_L (LPCD)"].mean())
    weighted_lpcd = float(df_120["Total_House_Daily_L"].sum() / df_120["Occupants"].sum())
    print("=" * 80)
    print("UNIFIED 120-FLAT DATASET VERIFICATION")
    print("=" * 80)
    print(f"  * Total Unique Flats   : {len(df_120)} (20 Original Excel + 100 New Separate Flats)")
    print(f"  * Total Occupants      : {int(df_120['Occupants'].sum())}")
    print(f"  * Total Daily Demand   : {df_120['Total_House_Daily_L'].sum():.1f} L/day")
    print(f"  * Total 30-Day Volume  : {df_120['Total_House_Monthly_L (30d)'].sum():.1f} L/month")
    print(f"  * Mean Flat LPCD       : {mean_lpcd:.2f} LPCD (Target 86-87)")
    print(f"  * Weighted Mean LPCD   : {weighted_lpcd:.2f} LPCD (Target 86-87)")
    print(f"  * 30-Day Timeseries    : {len(df_ts):,} daily records across {df_ts['Flat_ID'].nunique()} flats")


if __name__ == "__main__":
    run()
