import pandas as pd
import json
from pathlib import Path

RAW = Path(__file__).resolve().parents[3] / "data" / "raw"
REPORTS = Path(__file__).resolve().parents[3] / "data" / "reports"
REPORTS.mkdir(parents=True, exist_ok=True)


def inspect_csv(path: Path):
    df = pd.read_csv(path)
    return {
        "file": path.name,
        "type": "csv",
        "rows": len(df),
        "columns": list(df.columns),
        "dtypes": {c: str(df[c].dtype) for c in df.columns},
        "null_counts": df.isna().sum().to_dict(),
        "duplicate_rows": int(df.duplicated().sum()),
        "sample_head": df.head(3).to_dict(orient="records"),
    }, df


def inspect_json(path: Path):
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    if isinstance(data, list):
        df = pd.json_normalize(data)
    elif isinstance(data, dict):
        # Try common wrappers; else treat as single record
        for key in ("providers", "data", "items", "records"):
            if key in data and isinstance(data[key], list):
                df = pd.json_normalize(data[key])
                break
        else:
            df = pd.json_normalize([data])
    else:
        df = pd.DataFrame()
    return {
        "file": path.name,
        "type": "json",
        "rows": len(df),
        "columns": list(df.columns),
        "null_counts": df.isna().sum().to_dict(),
        "duplicate_rows": int(df.duplicated().sum()),
        "sample_head": df.head(3).to_dict(orient="records"),
    }, df


def inspect_xlsx(path: Path):
    df = pd.read_excel(path)
    return {
        "file": path.name,
        "type": "xlsx",
        "rows": len(df),
        "columns": list(df.columns),
        "null_counts": df.isna().sum().to_dict(),
        "duplicate_rows": int(df.duplicated().sum()),
        "sample_head": df.head(3).to_dict(orient="records"),
    }, df


def main():
    summaries = []
    for p in sorted(RAW.iterdir()):
        try:
            if p.suffix == ".csv":
                r, _ = inspect_csv(p)
            elif p.suffix == ".json":
                r, _ = inspect_json(p)
            elif p.suffix == ".xlsx":
                r, _ = inspect_xlsx(p)
            elif p.suffix in (".md", ".txt"):
                r = {"file": p.name, "type": "text", "size_bytes": p.stat().st_size}
            else:
                continue
            summaries.append(r)
        except Exception as e:
            summaries.append({"file": p.name, "error": str(e)})

    (REPORTS / "inspection_summary.json").write_text(
        json.dumps(summaries, indent=2, default=str), encoding="utf-8"
    )

    # Data dictionary
    lines = ["# Data Dictionary\n"]
    for s in summaries:
        if "columns" in s:
            lines.append(f"## {s['file']}  ({s['rows']} rows, type={s['type']})\n")
            for col in s["columns"]:
                dtype = s.get("dtypes", {}).get(col, "unknown")
                nulls = s.get("null_counts", {}).get(col, 0)
                lines.append(f"- `{col}` : {dtype}  (nulls: {nulls})\n")
            lines.append("\n")
    (REPORTS / "DATA_DICTIONARY.md").write_text("".join(lines), encoding="utf-8")

    print(f"✅ Inspection complete → {REPORTS}")
    print(f"Files inspected: {len(summaries)}")


if __name__ == "__main__":
    main()