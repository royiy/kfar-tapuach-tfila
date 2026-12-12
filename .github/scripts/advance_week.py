"""מעביר את data.json לשבת הבאה.

השבת המוצגת היא השבת הקרובה, ובשבת עצמה מ-18:00 (שעון ישראל) – השבת שאחריה.
הזמנים נלקחים מ-weeks/YYYY-MM-DD.json. אם data.json כבר מעודכן, לא נעשה כלום.
"""
import json
import os
import shutil
import sys
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

SWITCH_HOUR = 18


def target_shabbat(now):
    days_to_sat = (5 - now.weekday()) % 7  # weekday(): שני=0 ... שבת=5
    if days_to_sat == 0 and now.hour >= SWITCH_HOUR:
        days_to_sat = 7
    return (now + timedelta(days=days_to_sat)).date().isoformat()


def main():
    override = os.environ.get("NOW")  # לבדיקות: NOW=2026-12-12T18:05
    now = datetime.fromisoformat(override) if override else datetime.now(ZoneInfo("Asia/Jerusalem"))
    target = target_shabbat(now)

    with open("data.json", encoding="utf-8") as f:
        current = json.load(f).get("shabbat_date")
    if current == target:
        print(f"data.json already on {target}")
        return

    week_file = f"weeks/{target}.json"
    if not os.path.exists(week_file):
        sys.exit(f"Missing {week_file}: add next week's times")
    with open(week_file, encoding="utf-8") as f:
        json.load(f)  # לא מעתיקים קובץ שבור

    shutil.copyfile(week_file, "data.json")
    print(f"data.json: {current} -> {target}")


if __name__ == "__main__":
    main()
