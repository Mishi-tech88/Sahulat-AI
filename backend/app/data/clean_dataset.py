import pandas as pd
import json
from pathlib import Path

RAW = Path(__file__).resolve().parents[3] / "data" / "raw"
CLEAN = Path(__file__).resolve().parents[3] / "data" / "cleaned"
CLEAN.mkdir(parents=True, exist_ok=True)

VALID_STATUSES = {"pending", "confirmed", "completed", "cancelled", "no_show"}

def clean_providers():
    # Reconcile providers.csv and providers.json
    csv_path = RAW / "providers.csv"
    json_path = RAW / "providers.json"
    df_csv = pd.read_csv(csv_path) if csv_path.exists() else pd.DataFrame()
    df_json = pd.json_normalize(json.load(open(json_path))) if json_path.exists() else pd.DataFrame()

    if not df_csv.empty and not df_json.empty:
        key = "provider_id" if "provider_id" in df_csv.columns else df_csv.columns[0]
        merged = pd.concat([df_csv, df_json], ignore_index=True).drop_duplicates(subset=[key])
    elif not df_csv.empty:
        merged = df_csv.drop_duplicates()
    else:
        merged = df_json.drop_duplicates()

    # Standardize category
    if "category" in merged.columns:
        merged["category"] = merged["category"].str.strip().str.title()

    # Validate rating 0-5
    if "rating" in merged.columns:
        merged.loc[(merged["rating"] < 0) | (merged["rating"] > 5), "rating"] = None

    merged.to_csv(CLEAN / "providers_clean.csv", index=False)
    return len(df_csv) + len(df_json), len(merged)

def clean_bookings():
    path = RAW / "bookings.csv"
    if not path.exists():
        return 0, 0
    df = pd.read_csv(path)
    n0 = len(df)
    if "status" in df.columns:
        df["status"] = df["status"].str.lower().str.strip()
        df.loc[~df["status"].isin(VALID_STATUSES), "status"] = "pending"
    # Remove duplicate booking IDs
    id_col = "booking_id" if "booking_id" in df.columns else df.columns[0]
    df = df.drop_duplicates(subset=[id_col])
    df.to_csv(CLEAN / "bookings_clean.csv", index=False)
    return n0, len(df)

def clean_payments():
    path = RAW / "payments.csv"
    if not path.exists():
        return 0, 0
    df = pd.read_csv(path)
    n0 = len(df)
    # Preserve fraud flags
    if "fraud_flag" in df.columns:
        df["fraud_flag"] = df["fraud_flag"].fillna(False).astype(bool)
    if "amount" in df.columns:
        df.loc[df["amount"] < 0, "amount"] = None
    df.to_csv(CLEAN / "payments_clean.csv", index=False)
    return n0, len(df)

def main():
    rp = clean_providers()
    rb = clean_bookings()
    rpay = clean_payments()
    report = {
        "providers": {"original": rp[0], "cleaned": rp[1]},
        "bookings": {"original": rb[0], "cleaned": rb[1]},
        "payments": {"original": rpay[0], "cleaned": rpay[1]},
    }
    (CLEAN / "cleaning_summary.json").write_text(json.dumps(report, indent=2))
    print("Cleaning complete:", report)

if __name__ == "__main__":
    main()