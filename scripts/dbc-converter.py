#!/usr/bin/env python3
"""
Convert .dbc file → VoltSentinel JSON registry
Compatible with both old and new cantools versions
"""

import argparse
import json
from datetime import datetime, timezone

import cantools


def get_signal_attr(sig, old_name, new_name, default=None):
    """Compatibility helper for cantools attribute name changes"""
    return getattr(sig, new_name, getattr(sig, old_name, default))


def convert_dbc_to_voltsentinel(dbc_path, output_path="voltsentinel-registry.json", default_category="Imported"):
    print(f"Loading DBC: {dbc_path}")

    try:
        db = cantools.database.load_file(dbc_path, strict=False)
    except Exception as e:
        print(f"❌ Failed to load DBC: {e}")
        return

    messages = []

    for msg in db.messages:
        signals = []
        for sig in msg.signals:
            if getattr(sig, 'is_multiplexer', False) or getattr(sig, 'multiplexer_signal', None):
                continue

            # Handle both old and new cantools attribute names
            start_bit = get_signal_attr(sig, 'start_bit', 'start')
            byte_order = get_signal_attr(sig, 'byte_order', 'byte_order')

            byte_order_str = "intel" if byte_order == "little_endian" else "motorola"

            signal_dict = {
                "name": sig.name,
                "startBit": start_bit,
                "bitLength": sig.length,
                "isSigned": bool(get_signal_attr(sig, 'is_signed', 'is_signed')),
                "byteOrder": byte_order_str,
                "scale": float(sig.scale),
                "offset": float(sig.offset),
                "unit": getattr(sig, 'unit', '') or ""
            }
            signals.append(signal_dict)

        if signals:
            messages.append({
                "id": msg.frame_id,
                "name": msg.name,
                "dlc": msg.length,
                "category": default_category,
                "signals": signals
            })

    messages.sort(key=lambda x: x["id"])

    registry = {
        "version": "1.0",
        "app": "VoltSentinel",
        "exportedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "description": f"Converted from {dbc_path} (strict=False, cantools compatible)",
        "messages": messages
    }

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(registry, f, indent=2)

    print(f"✅ Converted {len(messages)} messages → {output_path}")
    print(f"   Total signals: {sum(len(m['signals']) for m in messages)}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="DBC to VoltSentinel JSON converter")
    parser.add_argument("dbc_file", help="Path to .dbc file")
    parser.add_argument("-o", "--output", default="voltsentinel-registry.json")
    parser.add_argument("--category", default="Imported")
    args = parser.parse_args()

    convert_dbc_to_voltsentinel(args.dbc_file, args.output, args.category)