#!/usr/bin/env python3
"""Convert VoltSentinel JSONL CAN logs to CSV, ASC, or MF4."""

from __future__ import annotations

import argparse
import csv
import json
import sys
from pathlib import Path
from typing import Any


def load_entries(path: Path) -> list[dict[str, Any]]:
    entries: list[dict[str, Any]] = []
    with path.open("r", encoding="utf-8") as handle:
        for line in handle:
            line = line.strip()
            if not line:
                continue
            entries.append(json.loads(line))
    return entries


def export_csv(entries: list[dict[str, Any]], output: Path) -> None:
    batches = [entry for entry in entries if entry.get("type") == "decoded_batch"]
    columns: set[str] = set()
    for batch in batches:
        columns.update(batch.get("signals", {}).keys())

    sorted_columns = sorted(columns)
    with output.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(["timestamp", *sorted_columns])
        for batch in batches:
            signals = batch.get("signals", {})
            row = [batch.get("t", "")]
            row.extend(signals.get(column, "") for column in sorted_columns)
            writer.writerow(row)


def export_asc(entries: list[dict[str, Any]], output: Path, session_id: str) -> None:
    raw_frames = [entry for entry in entries if entry.get("type") == "raw_frame"]
    lines = [
        "date Wed Jan 01 12:00:00 am 1970",
        "base hex timestamps absolute",
        "internal events logged",
        "// VoltSentinel CAN Log Export",
        f"// session {session_id}",
        "// version 11.0.0",
    ]

    for frame in raw_frames:
        frame_id = int(frame.get("id", 0))
        data = str(frame.get("data", ""))
        bytes_list = [data[i : i + 2] for i in range(0, len(data), 2)]
        dlc = frame.get("dlc", len(bytes_list))
        timestamp = float(frame.get("t", 0.0))
        id_hex = format(frame_id, "X").rjust(3)
        lines.append(
            f"   {timestamp:.6f} 1  {id_hex}             Rx   d {dlc} {' '.join(bytes_list)}"
        )

    output.write_text("\n".join(lines) + "\n", encoding="utf-8")


def export_mf4(entries: list[dict[str, Any]], output: Path) -> None:
    try:
        import asammdf  # type: ignore
        import numpy as np  # type: ignore
    except ImportError as exc:
        raise SystemExit(
            "MF4 export requires `pip install asammdf numpy`"
        ) from exc

    batches = [entry for entry in entries if entry.get("type") == "decoded_batch"]
    if not batches:
        raise SystemExit("No decoded_batch entries found for MF4 export")

    timestamps = np.array([float(batch.get("t", 0.0)) for batch in batches])
    signals: dict[str, Any] = {}
    keys: set[str] = set()
    for batch in batches:
        keys.update(batch.get("signals", {}).keys())

    for key in sorted(keys):
        values = []
        for batch in batches:
            signal_map = batch.get("signals", {})
            values.append(signal_map.get(key, np.nan))
        signals[key] = np.array(values, dtype=float)

    mdf = asammdf.MDF()
    mdf.append(asammdf.Signal(samples=signals, timestamps=timestamps))
    mdf.save(output, overwrite=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="Path to session.jsonl")
    parser.add_argument(
        "--format",
        choices=["csv", "asc", "mf4", "jsonl"],
        default="csv",
        help="Output format",
    )
    parser.add_argument(
        "--output",
        type=Path,
        help="Output file path (defaults beside input)",
    )
    args = parser.parse_args()

    if not args.input.exists():
        raise SystemExit(f"Input not found: {args.input}")

    entries = load_entries(args.input)
    session_id = args.input.parent.name
    default_stem = args.input.stem

    output = args.output
    if output is None:
        suffix = {
            "csv": ".csv",
            "asc": ".asc",
            "mf4": ".mf4",
            "jsonl": ".jsonl",
        }[args.format]
        output = args.input.with_name(f"{default_stem}_export{suffix}")

    if args.format == "jsonl":
        output.write_text(args.input.read_text(encoding="utf-8"), encoding="utf-8")
    elif args.format == "csv":
        export_csv(entries, output)
    elif args.format == "asc":
        export_asc(entries, output, session_id)
    elif args.format == "mf4":
        export_mf4(entries, output)

    print(f"Wrote {output}")


if __name__ == "__main__":
    main()