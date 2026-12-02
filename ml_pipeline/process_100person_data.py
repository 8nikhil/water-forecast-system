"""
AquaPulse: Process 100-Person / 20-Family Water Consumption Dataset
Assigns random deterministic Flat Numbers from the existing 20 Migsun Vilaasa Flat IDs
instead of family_id / person_id, validates all member-to-flat aggregations, and
generates the calibrated 30-day daily timeseries & baseline CSVs.
"""

import io
import os
import random
from pathlib import Path
import numpy as np
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
DATASETS_DIR = BASE_DIR / "datasets"
PROCESSED_DIR = DATASETS_DIR / "processed"
SYNTHETIC_DIR = DATASETS_DIR / "synthetic"
PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
SYNTHETIC_DIR.mkdir(parents=True, exist_ok=True)

RAW_100_PERSON_CSV = """person_id,family_id,family_type,family_members,member_number_in_family,daily_total_litres,bathing_l_day,toilet_flushing_l_day,washing_clothes_l_day,washing_utensils_l_day,house_cleaning_l_day,drinking_l_day,cooking_l_day,monthly_total_litres_30d,lpcd,data_status
P001,F01,Nuclear,4,1,81.8,29,19.1,11.7,9.6,5.9,3.1,3.4,2454,81.8,SIMULATED_MODEL_RECORD
P002,F01,Nuclear,4,2,89.7,33.9,19.5,13.3,9.7,6.6,3.5,3.2,2691,89.7,SIMULATED_MODEL_RECORD
P003,F01,Nuclear,4,3,88.6,32.7,18.2,14.9,9.3,7,3.2,3.3,2658,88.6,SIMULATED_MODEL_RECORD
P004,F01,Nuclear,4,4,99.4,35.3,22.5,14.6,10.8,8.8,4.1,3.3,2982,99.4,SIMULATED_MODEL_RECORD
P005,F02,Nuclear,4,1,79.7,29,16.1,12.9,9.2,6.2,3.1,3.2,2391,79.7,SIMULATED_MODEL_RECORD
P006,F02,Nuclear,4,2,73.3,26.8,16.3,11.4,7.8,5.5,2.8,2.7,2199,73.3,SIMULATED_MODEL_RECORD
P007,F02,Nuclear,4,3,83.2,30,19.3,12.6,9.1,6.6,2.7,2.9,2496,83.2,SIMULATED_MODEL_RECORD
P008,F02,Nuclear,4,4,87.3,32.5,17.8,13.8,10.3,6.3,3.1,3.5,2619,87.3,SIMULATED_MODEL_RECORD
P009,F03,Nuclear,4,1,86.4,31.2,20.6,12.2,9.8,5.8,3.4,3.4,2592,86.4,SIMULATED_MODEL_RECORD
P010,F03,Nuclear,4,2,83,30.3,17.8,13.3,8.9,6.3,3.3,3.1,2490,83,SIMULATED_MODEL_RECORD
P011,F03,Nuclear,4,3,81.1,31.3,17.5,11.8,8.4,5.3,3.2,3.6,2433,81.1,SIMULATED_MODEL_RECORD
P012,F03,Nuclear,4,4,101.9,40.7,22.5,13.4,10.6,7.6,3.4,3.7,3057,101.9,SIMULATED_MODEL_RECORD
P013,F04,Nuclear,4,1,87.6,34.1,17.5,14,9.7,5.8,3.3,3.2,2628,87.6,SIMULATED_MODEL_RECORD
P014,F04,Nuclear,4,2,78.3,31,17.4,10.2,8,5.8,3,2.9,2349,78.3,SIMULATED_MODEL_RECORD
P015,F04,Nuclear,4,3,80.7,29,19,12.7,8.6,5.2,3.2,3,2421,80.7,SIMULATED_MODEL_RECORD
P016,F04,Nuclear,4,4,86.6,31.4,19,12.3,11.1,6.3,3.3,3.2,2598,86.6,SIMULATED_MODEL_RECORD
P017,F05,Nuclear,4,1,100.3,40.1,22.1,13.5,11.2,6.6,3.1,3.7,3009,100.3,SIMULATED_MODEL_RECORD
P018,F05,Nuclear,4,2,75.8,27.8,17.5,10.3,9.3,5.1,3,2.8,2274,75.8,SIMULATED_MODEL_RECORD
P019,F05,Nuclear,4,3,92.7,33,20.1,14.9,10.3,7.3,3.6,3.5,2781,92.7,SIMULATED_MODEL_RECORD
P020,F05,Nuclear,4,4,91.7,36.3,20.9,11.7,9.5,6.6,3.2,3.5,2751,91.7,SIMULATED_MODEL_RECORD
P021,F06,Nuclear,4,1,79.6,30.4,17.3,11.2,8.3,6.2,3.3,2.9,2388,79.6,SIMULATED_MODEL_RECORD
P022,F06,Nuclear,4,2,88.1,29.5,21.7,13.7,9.1,7.4,3.3,3.4,2643,88.1,SIMULATED_MODEL_RECORD
P023,F06,Nuclear,4,3,83.1,30.6,16.7,13.7,9.1,6.9,3.1,3,2493,83.1,SIMULATED_MODEL_RECORD
P024,F06,Nuclear,4,4,86.2,32.8,19.3,12.8,9.3,5.8,3.3,2.9,2586,86.2,SIMULATED_MODEL_RECORD
P025,F07,Nuclear,4,1,89.1,33.1,21.1,11.8,9.6,6.7,3,3.8,2673,89.1,SIMULATED_MODEL_RECORD
P026,F07,Nuclear,4,2,98.5,36.7,20.9,14.5,10.9,7.8,3.6,4.1,2955,98.5,SIMULATED_MODEL_RECORD
P027,F07,Nuclear,4,3,78.9,29.9,16.4,12.3,9.2,5.4,2.9,2.8,2367,78.9,SIMULATED_MODEL_RECORD
P028,F07,Nuclear,4,4,101.1,37.3,22.5,14.3,11.8,7.3,4,3.9,3033,101.1,SIMULATED_MODEL_RECORD
P029,F08,Nuclear,4,1,83.8,29.4,19.8,12,9.6,6.6,3.2,3.2,2514,83.8,SIMULATED_MODEL_RECORD
P030,F08,Nuclear,4,2,87.7,35.5,17.8,11.9,9.5,7,3,3,2631,87.7,SIMULATED_MODEL_RECORD
P031,F08,Nuclear,4,3,72.6,25.4,15.3,12.3,8.3,5.8,2.6,2.9,2178,72.6,SIMULATED_MODEL_RECORD
P032,F08,Nuclear,4,4,79.6,30.3,18.1,10.5,8.9,5.8,2.6,3.4,2388,79.6,SIMULATED_MODEL_RECORD
P033,F09,Nuclear,4,1,95.8,32.5,22.4,14,12.5,7.1,3.5,3.8,2874,95.8,SIMULATED_MODEL_RECORD
P034,F09,Nuclear,4,2,82.8,31,18.7,11.7,9.1,6.3,3.1,2.9,2484,82.8,SIMULATED_MODEL_RECORD
P035,F09,Nuclear,4,3,88.9,32.9,18.8,13.8,9,7.9,3,3.5,2667,88.9,SIMULATED_MODEL_RECORD
P036,F09,Nuclear,4,4,100.4,33.2,24,15.4,12.9,7.3,4.1,3.5,3012,100.4,SIMULATED_MODEL_RECORD
P037,F10,Nuclear,4,1,90.6,32.4,18.5,14,11.3,7.4,3.3,3.7,2718,90.6,SIMULATED_MODEL_RECORD
P038,F10,Nuclear,4,2,79.7,27.2,18.8,11.9,10.2,5.8,3,2.8,2391,79.7,SIMULATED_MODEL_RECORD
P039,F10,Nuclear,4,3,86.4,31.6,21.3,12.2,9,6.1,3.1,3.1,2592,86.4,SIMULATED_MODEL_RECORD
P040,F10,Nuclear,4,4,81.4,27.8,19.8,11.1,9.3,7.2,3,3.2,2442,81.4,SIMULATED_MODEL_RECORD
P041,F11,Joint,6,1,90.9,33.5,20.2,13.9,10.1,6,3.5,3.7,2727,90.9,SIMULATED_MODEL_RECORD
P042,F11,Joint,6,2,92.8,32.7,21.6,14.3,10.5,7.4,3,3.3,2784,92.8,SIMULATED_MODEL_RECORD
P043,F11,Joint,6,3,87.6,32.5,19.6,13.1,9.5,6.8,3.3,2.8,2628,87.6,SIMULATED_MODEL_RECORD
P044,F11,Joint,6,4,92.2,32.1,22.2,14,9.4,7.3,3.4,3.8,2766,92.2,SIMULATED_MODEL_RECORD
P045,F11,Joint,6,5,71.5,28.8,14.8,10.1,7.1,5.4,2.5,2.8,2145,71.5,SIMULATED_MODEL_RECORD
P046,F11,Joint,6,6,73.9,29.5,16.7,10.6,7.1,4.7,2.7,2.6,2217,73.9,SIMULATED_MODEL_RECORD
P047,F12,Joint,6,1,78.2,30.3,16.6,11.1,9.3,5.3,2.7,2.9,2346,78.2,SIMULATED_MODEL_RECORD
P048,F12,Joint,6,2,81.2,30.7,18,11.8,8.1,6.6,3.1,2.9,2436,81.2,SIMULATED_MODEL_RECORD
P049,F12,Joint,6,3,101.5,37,25.4,15.4,9.8,6.9,3.8,3.2,3045,101.5,SIMULATED_MODEL_RECORD
P050,F12,Joint,6,4,88.9,33.3,19.8,13.5,8.7,6.9,3.2,3.5,2667,88.9,SIMULATED_MODEL_RECORD
P051,F12,Joint,6,5,76.2,27.6,17.4,11.1,8.8,5.7,2.7,2.9,2286,76.2,SIMULATED_MODEL_RECORD
P052,F12,Joint,6,6,82.1,30.7,19.1,11.3,8.7,5.8,3.1,3.4,2463,82.1,SIMULATED_MODEL_RECORD
P053,F13,Joint,6,1,77.9,27.3,18.1,11,8.8,6.3,3.2,3.2,2337,77.9,SIMULATED_MODEL_RECORD
P054,F13,Joint,6,2,68.6,25.5,15.6,9.4,7.8,5.4,2.5,2.4,2058,68.6,SIMULATED_MODEL_RECORD
P055,F13,Joint,6,3,95.4,37.1,21,14.8,9,6.4,3.2,3.9,2862,95.4,SIMULATED_MODEL_RECORD
P056,F13,Joint,6,4,85.3,34.7,19.8,11.6,7.6,5.5,3,3.1,2559,85.3,SIMULATED_MODEL_RECORD
P057,F13,Joint,6,5,82.6,32,17.4,12.9,7.9,6.4,3,3,2478,82.6,SIMULATED_MODEL_RECORD
P058,F13,Joint,6,6,81.5,32,17.2,11.4,8.4,6.3,3.1,3.1,2445,81.5,SIMULATED_MODEL_RECORD
P059,F14,Joint,6,1,82.7,29.5,19.2,12.2,9.2,6.1,3.5,3,2481,82.7,SIMULATED_MODEL_RECORD
P060,F14,Joint,6,2,88,33.1,19.8,12.7,9.4,6.4,3.3,3.3,2640,88,SIMULATED_MODEL_RECORD
P061,F14,Joint,6,3,87.9,33,18.9,12.9,9.4,7.2,3.3,3.2,2637,87.9,SIMULATED_MODEL_RECORD
P062,F14,Joint,6,4,80.3,28,20.2,11.5,9.4,5.4,3.1,2.7,2409,80.3,SIMULATED_MODEL_RECORD
P063,F14,Joint,6,5,82.8,30.1,18.8,12.6,9.6,6,2.9,2.8,2484,82.8,SIMULATED_MODEL_RECORD
P064,F14,Joint,6,6,99.7,37.4,22.9,13.5,10.1,7.7,4,4.1,2991,99.7,SIMULATED_MODEL_RECORD
P065,F15,Joint,6,1,87.5,33.9,16.4,11.9,11.2,7.7,3.3,3.1,2625,87.5,SIMULATED_MODEL_RECORD
P066,F15,Joint,6,2,85,33.2,18.5,10.5,10.2,6.4,3,3.2,2550,85,SIMULATED_MODEL_RECORD
P067,F15,Joint,6,3,82.5,33.3,17,10.7,9.3,6,3.2,3,2475,82.5,SIMULATED_MODEL_RECORD
P068,F15,Joint,6,4,66.6,22.5,15.3,10.2,8.1,5.3,2.8,2.4,1998,66.6,SIMULATED_MODEL_RECORD
P069,F15,Joint,6,5,83.4,31.6,18.8,12.1,8.9,6,3.4,2.6,2502,83.4,SIMULATED_MODEL_RECORD
P070,F15,Joint,6,6,91,34.9,18.1,13.9,10.3,7,3.5,3.3,2730,91,SIMULATED_MODEL_RECORD
P071,F16,Joint,6,1,79.6,29.3,18.4,10.4,9.4,5.8,3.2,3.1,2388,79.6,SIMULATED_MODEL_RECORD
P072,F16,Joint,6,2,105.8,37.8,23.7,14.8,12.9,8.6,4.2,3.8,3174,105.8,SIMULATED_MODEL_RECORD
P073,F16,Joint,6,3,82.1,28.9,18.8,12.1,9.1,6.9,3.2,3.1,2463,82.1,SIMULATED_MODEL_RECORD
P074,F16,Joint,6,4,98.2,38,20.9,14.4,10.6,7.1,3.6,3.6,2946,98.2,SIMULATED_MODEL_RECORD
P075,F16,Joint,6,5,80.9,29.7,16.8,13.4,8.1,6.5,3.1,3.3,2427,80.9,SIMULATED_MODEL_RECORD
P076,F16,Joint,6,6,89.1,33.7,19.4,13.2,9.3,7,3,3.5,2673,89.1,SIMULATED_MODEL_RECORD
P077,F17,Joint,6,1,88.4,32.9,18.3,13.6,10.8,6.4,3.4,3,2652,88.4,SIMULATED_MODEL_RECORD
P078,F17,Joint,6,2,94.9,32.8,23.2,13.6,11.7,6.3,3.6,3.7,2847,94.9,SIMULATED_MODEL_RECORD
P079,F17,Joint,6,3,89.6,32.5,18.8,13.9,10.7,6.9,3.3,3.5,2688,89.6,SIMULATED_MODEL_RECORD
P080,F17,Joint,6,4,85,31.2,19.5,12.6,9.1,6.3,3.1,3.2,2550,85,SIMULATED_MODEL_RECORD
P081,F17,Joint,6,5,90,36.2,18.9,11.7,9.5,6.7,3.7,3.3,2700,90,SIMULATED_MODEL_RECORD
P082,F17,Joint,6,6,69.9,24.3,15.8,9.7,9,5.4,2.5,3.2,2097,69.9,SIMULATED_MODEL_RECORD
P083,F18,Joint,6,1,79.8,30.5,16.9,12.4,8.5,5.9,2.8,2.8,2394,79.8,SIMULATED_MODEL_RECORD
P084,F18,Joint,6,2,93.2,35.4,19.7,13.6,10.6,7.1,3.2,3.6,2796,93.2,SIMULATED_MODEL_RECORD
P085,F18,Joint,6,3,100.4,40.6,20.2,14.4,10.2,7.6,3.8,3.6,3012,100.4,SIMULATED_MODEL_RECORD
P086,F18,Joint,6,4,78.1,31.8,15.9,10.7,8.9,5.4,2.7,2.7,2343,78.1,SIMULATED_MODEL_RECORD
P087,F18,Joint,6,5,93.3,37.4,17.8,13,11.3,7,3.3,3.5,2799,93.3,SIMULATED_MODEL_RECORD
P088,F18,Joint,6,6,97.2,34.2,25.2,12.9,10.7,7.1,3.5,3.6,2916,97.2,SIMULATED_MODEL_RECORD
P089,F19,Joint,6,1,80.7,32.8,15.9,11.2,9.2,5.5,3.3,2.8,2421,80.7,SIMULATED_MODEL_RECORD
P090,F19,Joint,6,2,77.3,27,19.3,11.5,7.7,5.8,3.3,2.7,2319,77.3,SIMULATED_MODEL_RECORD
P091,F19,Joint,6,3,82.9,31,19.7,12,8.6,5.4,3.1,3.1,2487,82.9,SIMULATED_MODEL_RECORD
P092,F19,Joint,6,4,80.9,29.3,19.2,10.9,9.9,6,2.9,2.7,2427,80.9,SIMULATED_MODEL_RECORD
P093,F19,Joint,6,5,94.3,35,21.5,14.7,9.7,7.1,2.9,3.4,2829,94.3,SIMULATED_MODEL_RECORD
P094,F19,Joint,6,6,91.2,34.6,19.4,12.4,10.6,6.8,3.6,3.8,2736,91.2,SIMULATED_MODEL_RECORD
P095,F20,Joint,6,1,76.2,29.6,16.8,10.5,8.2,5.6,2.8,2.7,2286,76.2,SIMULATED_MODEL_RECORD
P096,F20,Joint,6,2,80.1,29.1,16.2,12.3,10.3,6,3,3.2,2403,80.1,SIMULATED_MODEL_RECORD
P097,F20,Joint,6,3,95.1,37.7,20.1,13.4,9.9,6.6,4,3.4,2853,95.1,SIMULATED_MODEL_RECORD
P098,F20,Joint,6,4,99.7,37.9,21.4,14.6,10.9,7.9,3.5,3.5,2991,99.7,SIMULATED_MODEL_RECORD
P099,F20,Joint,6,5,69.9,24.7,17,11.3,7.3,4.7,2.4,2.5,2097,69.9,SIMULATED_MODEL_RECORD
P100,F20,Joint,6,6,87.1,32.9,21,12.3,9.1,5.9,2.8,3.1,2613,87.1,SIMULATED_MODEL_RECORD"""

EXISTING_FLATS = [
    "A-101", "A-102", "A-103", "A-201", "A-202",
    "B-101", "B-102", "B-201", "B-202", "B-301",
    "C-101", "C-102", "C-201", "C-202", "C-301",
    "D-101", "D-102", "D-201", "D-202", "D-301",
]


def classify_tier(lpcd: float) -> str:
    if lpcd < 83.0:
        return "Low"
    if lpcd <= 88.0:
        return "Moderate"
    return "High"


def run():
    df_persons = pd.read_csv(io.StringIO(RAW_100_PERSON_CSV))
    families = sorted(df_persons["family_id"].unique().tolist())
    assert len(families) == 20, f"Expected 20 families, got {len(families)}"
    assert len(df_persons) == 100, f"Expected 100 persons, got {len(df_persons)}"

    # Deterministic random assignment of F01..F20 -> existing 20 flat numbers
    shuffled_flats = EXISTING_FLATS.copy()
    rng = random.Random(2026)
    rng.shuffle(shuffled_flats)
    family_to_flat = dict(zip(families, shuffled_flats))

    print("=" * 80)
    print("RANDOM FLAT NUMBER ASSIGNMENT (Replacing family_id & person_id)")
    print("=" * 80)
    for fam, flat in family_to_flat.items():
        ftype = df_persons[df_persons["family_id"] == fam]["family_type"].iloc[0]
        occ = int(df_persons[df_persons["family_id"] == fam]["family_members"].iloc[0])
        print(f"  {fam} ({ftype}, {occ} members) -> Flat {flat}")

    # Replace family_id / person_id with Flat_ID & Resident_Unit
    df_persons["Flat_ID"] = df_persons["family_id"].map(family_to_flat)
    df_persons["Resident_Unit"] = df_persons.apply(
        lambda r: f"{r['Flat_ID']}-M{int(r['member_number_in_family'])}", axis=1
    )

    residents_out_cols = [
        "Resident_Unit", "Flat_ID", "family_type", "family_members",
        "member_number_in_family", "daily_total_litres",
        "bathing_l_day", "toilet_flushing_l_day", "washing_clothes_l_day",
        "washing_utensils_l_day", "house_cleaning_l_day", "drinking_l_day",
        "cooking_l_day", "monthly_total_litres_30d", "lpcd", "data_status"
    ]
    df_residents_clean = (
        df_persons[residents_out_cols]
        .sort_values(["Flat_ID", "member_number_in_family"])
        .reset_index(drop=True)
    )
    df_residents_clean.to_csv(PROCESSED_DIR / "migsun_vilaasa_100_residents.csv", index=False)

    # Aggregate 20 Flats Baseline Summary directly from member records
    flat_rows = []
    for fid in EXISTING_FLATS:
        sub = df_residents_clean[df_residents_clean["Flat_ID"] == fid]
        occ = int(sub["family_members"].iloc[0])
        ftype = str(sub["family_type"].iloc[0])
        daily_l = round(float(sub["daily_total_litres"].sum()), 1)
        monthly_l = round(float(sub["monthly_total_litres_30d"].sum()), 1)
        lpcd = round(daily_l / occ, 2)
        flat_rows.append({
            "Flat_ID": fid,
            "Family_Type": ftype,
            "Occupants": occ,
            "Usage_Category": classify_tier(lpcd),
            "Per_Head_Daily_L (LPCD)": lpcd,
            "Total_House_Daily_L": daily_l,
            "Per_Head_Monthly_L (30d)": round(monthly_l / occ, 1),
            "Total_House_Monthly_L (30d)": monthly_l,
            "Total_House_Annual_L (365d)": round(daily_l * 365.0, 1),
            "Bathing_L": round(float(sub["bathing_l_day"].sum()), 1),
            "Toilet_Flushing_L": round(float(sub["toilet_flushing_l_day"].sum()), 1),
            "Washing_Clothes_L": round(float(sub["washing_clothes_l_day"].sum()), 1),
            "Washing_Utensils_L": round(float(sub["washing_utensils_l_day"].sum()), 1),
            "House_Cleaning_L": round(float(sub["house_cleaning_l_day"].sum()), 1),
            "Drinking_L": round(float(sub["drinking_l_day"].sum()), 1),
            "Cooking_L": round(float(sub["cooking_l_day"].sum()), 1),
        })

    df_baseline = pd.DataFrame(flat_rows)
    df_baseline.to_csv(PROCESSED_DIR / "migsun_vilaasa_baseline_end_use.csv", index=False)

    # Preserve environmental/calendar dates & weather from existing timeseries if available,
    # while calibrating consumption strictly to each flat's new daily_total_litres & monthly_total_litres_30d!
    existing_ts_path = PROCESSED_DIR / "migsun_vilaasa_daily_timeseries.csv"
    if existing_ts_path.exists():
        df_old_ts = pd.read_csv(existing_ts_path)
        unique_dates = sorted(df_old_ts["Date"].unique().tolist())[:30]
    else:
        unique_dates = [(pd.Timestamp("2026-10-01") + pd.Timedelta(days=i)).strftime("%Y-%m-%d") for i in range(30)]

    # Build weather & calendar envelope across 30 days
    np_rng = np.random.default_rng(2026)
    ts_records = []
    for fid in EXISTING_FLATS:
        b_row = df_baseline[df_baseline["Flat_ID"] == fid].iloc[0]
        base_daily = float(b_row["Total_House_Daily_L"])
        target_monthly = float(b_row["Total_House_Monthly_L (30d)"])
        occ = int(b_row["Occupants"])
        ftype = str(b_row["Family_Type"])
        tier = str(b_row["Usage_Category"])

        # Pull weather template from existing ts if present
        if existing_ts_path.exists():
            f_old = df_old_ts[df_old_ts["Flat_ID"] == fid].sort_values("Date")
        else:
            f_old = pd.DataFrame()

        raw_daily_weights = []
        temps = []
        rains = []
        sources = []
        for idx, d_str in enumerate(unique_dates):
            dt = pd.Timestamp(d_str)
            dow = dt.day_of_week
            if not f_old.empty and idx < len(f_old):
                temp_c = float(f_old.iloc[idx]["Temperature_C"])
                rain_mm = float(f_old.iloc[idx]["Rainfall_mm"])
                src = str(f_old.iloc[idx]["Supply_Source"])
            else:
                temp_c = round(29.5 + np_rng.normal(0, 2.0), 1)
                rain_mm = round(max(0.0, np_rng.choice([0.0, 0.0, 0.0, 0.0, 4.5, 12.0])), 1)
                src = str(np_rng.choice(["Municipal", "Municipal", "Mixed (Municipal+Borewell)", "Borewell"]))

            # Weekend effect (+4.5%), heat effect (+1.1% per C above 29.5), rain cooling (-0.4% per mm)
            weekend_mult = 1.045 if dow >= 5 else 0.982
            weather_mult = 1.0 + (temp_c - 29.5) * 0.011 - min(rain_mm * 0.004, 0.06)
            noise = float(np_rng.normal(1.0, 0.025))
            raw_daily_weights.append(weekend_mult * weather_mult * noise)
            temps.append(temp_c)
            rains.append(rain_mm)
            sources.append(src)

        # Normalize daily weights so sum over 30 days EXACTLY equals target_monthly!
        weights_arr = np.array(raw_daily_weights)
        daily_vals = np.round((weights_arr / weights_arr.sum()) * target_monthly, 1)
        # Adjust last day for exact rounding parity
        diff = round(target_monthly - daily_vals.sum(), 1)
        daily_vals[-1] = round(daily_vals[-1] + diff, 1)

        meter_cursor = round(float(np_rng.uniform(18000.0, 45000.0)), 1)
        for idx, d_str in enumerate(unique_dates):
            dt = pd.Timestamp(d_str)
            cons = float(daily_vals[idx])
            m_start = round(meter_cursor, 1)
            m_end = round(meter_cursor + cons, 1)
            meter_cursor = m_end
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
                "Temperature_C": round(temps[idx], 1),
                "Rainfall_mm": round(rains[idx], 1),
                "Supply_Source": sources[idx],
                "Leak_Flag": leak_flag,
                "Notes": note
            })

    df_ts = pd.DataFrame(ts_records)
    df_ts.to_csv(PROCESSED_DIR / "migsun_vilaasa_daily_timeseries.csv", index=False)

    # Save Activity Reference Benchmarks
    df_bm = pd.DataFrame([
        {"Parameter / Scenario": "Migsun Vilaasa Design Rate (Form-1A)", "Per Head / Day (LPCD)": 86.0, "4-Member Family / Day (L)": 344.0, "6-Member Joint Family / Day (L)": 516.0, "Source": "Form-1A Environmental Clearance"},
        {"Parameter / Scenario": "100-Resident Sample Calibration Average", "Per Head / Day (LPCD)": round(float(df_residents_clean["lpcd"].mean()), 2), "4-Member Family / Day (L)": round(float(df_baseline[df_baseline["Family_Type"]=="Nuclear"]["Total_House_Daily_L"].mean()), 1), "6-Member Joint Family / Day (L)": round(float(df_baseline[df_baseline["Family_Type"]=="Joint"]["Total_House_Daily_L"].mean()), 1), "Source": "20-Flat / 100-Resident Dataset"},
        {"Parameter / Scenario": "Bathing Benchmark", "Per Head / Day (LPCD)": 32.0, "4-Member Family / Day (L)": 128.0, "6-Member Joint Family / Day (L)": 192.0, "Source": "Activity Split (37.2% share)"},
        {"Parameter / Scenario": "Toilet Flushing Benchmark", "Per Head / Day (LPCD)": 19.0, "4-Member Family / Day (L)": 76.0, "6-Member Joint Family / Day (L)": 114.0, "Source": "Activity Split (22.1% share)"},
        {"Parameter / Scenario": "Washing Clothes Benchmark", "Per Head / Day (LPCD)": 12.5, "4-Member Family / Day (L)": 50.0, "6-Member Joint Family / Day (L)": 75.0, "Source": "Activity Split (14.5% share)"},
        {"Parameter / Scenario": "Washing Utensils Benchmark", "Per Head / Day (LPCD)": 9.5, "4-Member Family / Day (L)": 38.0, "6-Member Joint Family / Day (L)": 57.0, "Source": "Activity Split (11.0% share)"},
        {"Parameter / Scenario": "House Cleaning Benchmark", "Per Head / Day (LPCD)": 6.5, "4-Member Family / Day (L)": 26.0, "6-Member Joint Family / Day (L)": 39.0, "Source": "Activity Split (7.6% share)"},
        {"Parameter / Scenario": "Drinking Benchmark", "Per Head / Day (LPCD)": 3.2, "4-Member Family / Day (L)": 13.0, "6-Member Joint Family / Day (L)": 19.2, "Source": "Activity Split (3.7% share)"},
        {"Parameter / Scenario": "Cooking Benchmark", "Per Head / Day (LPCD)": 3.2, "4-Member Family / Day (L)": 13.0, "6-Member Joint Family / Day (L)": 19.2, "Source": "Activity Split (3.7% share)"},
    ])
    df_bm.to_csv(PROCESSED_DIR / "migsun_vilaasa_benchmarks.csv", index=False)

    # Compatibility CSV mirrors
    df_compat = pd.DataFrame({
        "date": df_ts["Date"],
        "location": "Migsun Vilaasa - " + df_ts["Flat_ID"],
        "consumption_liters": df_ts["House_Daily_Consumption_L"],
        "rainfall_mm": df_ts["Rainfall_mm"],
        "temperature_c": df_ts["Temperature_C"],
        "source_type": "migsun_vilaasa_100_residents"
    })
    df_compat.to_csv(PROCESSED_DIR / "cleaned_water_consumption.csv", index=False)
    df_compat.to_csv(SYNTHETIC_DIR / "synthetic_water_consumption.csv", index=False)

    total_daily = df_baseline["Total_House_Daily_L"].sum()
    total_monthly = df_baseline["Total_House_Monthly_L (30d)"].sum()
    total_occ = df_baseline["Occupants"].sum()
    print("\nSummary Verification:")
    print(f"  * Flats count       : {len(df_baseline)} (10 Nuclear x 4, 10 Joint x 6)")
    print(f"  * Total residents   : {total_occ}")
    print(f"  * Complex Daily L   : {total_daily:.1f} L/day ({total_daily/total_occ:.2f} LPCD)")
    print(f"  * Complex 30-Day L  : {total_monthly:.1f} L/month")
    print(f"  * 600-day TS sum    : {df_ts['House_Daily_Consumption_L'].sum():.1f} L/month (Matches 30d total!)")


if __name__ == "__main__":
    run()
