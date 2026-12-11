"""Genera data/calendars.js a partir de las reglas de peso y los calendarios del BOE."""
import json
from datetime import date
from pathlib import Path

FRIDAY_WEIGHT = 0.875
SPECIAL_WEIGHTS = {"12-24": 0.5, "12-31": 0.5}

# Referencia provisional hasta publicar el calendario de cada territorio.
FIXED_NATIONAL_HOLIDAYS = {
    "01-01": "Año Nuevo",
    "01-06": "Epifanía del Señor",
    "05-01": "Fiesta del Trabajo",
    "08-15": "Asunción de la Virgen",
    "10-12": "Fiesta Nacional de España",
    "11-01": "Todos los Santos",
    "12-06": "Día de la Constitución",
    "12-08": "Inmaculada Concepción",
    "12-25": "Navidad",
}


def build_calendars(data):
    calendars = {}
    for year, calendar in data["years"].items():
        regions = {region: {} for region in data["regions"]}
        for day, name, kind, territories in calendar["holidays"]:
            iso = date.fromisoformat(f"{year}-{day}").isoformat()
            display_kind = kind if territories is None else "regional"
            for region in regions if territories is None else territories:
                if iso in regions[region]:
                    raise ValueError(f"Duplicate date: {iso}, {region}")
                regions[region][iso] = {"name": name, "type": display_kind}
        calendars[year] = {"source": calendar["source"], "regions": regions}
    return calendars


def main():
    directory = Path(__file__).parent
    data = json.loads((directory / "public_holidays.json").read_text(encoding="utf-8"))
    calendars = build_calendars(data)
    exports = {
        "REGIONS": data["regions"],
        "FRIDAY_WEIGHT": FRIDAY_WEIGHT,
        "SPECIAL_WEIGHTS": SPECIAL_WEIGHTS,
        "FIXED_NATIONAL_HOLIDAYS": FIXED_NATIONAL_HOLIDAYS,
        "CALENDARS": calendars,
    }
    output = directory / "calendars.js"
    with output.open("w", encoding="utf-8") as file:
        file.write("// Generado por data/generate_calendars.py. No editar a mano.\n")
        for name, value in exports.items():
            serialized = json.dumps(value, ensure_ascii=False, indent=2)
            file.write(f"const {name} = {serialized};\n")

    print(f"OK -> {output}")
    for year, calendar in calendars.items():
        total = sum(len(holidays) for holidays in calendar["regions"].values())
        print(f"  {year}: {len(calendar['regions'])} regions · {total} holiday entries")


if __name__ == "__main__":
    main()
