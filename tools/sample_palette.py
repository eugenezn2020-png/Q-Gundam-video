"""Read the seven physical swatches from 01's current model sheet at native resolution."""
import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageStat


ROOT = Path(__file__).resolve().parents[1]
SHEET = ROOT / "reference" / "gmini_sheet.png"
OUTPUT = ROOT / "palette.json"
# Original pixel coordinates, measured from the upper left of the model sheet.
SAMPLES = (
    ("Armor White", 91),
    ("Cobalt Blue", 250),
    ("Signal Red", 407),
    ("Soft Yellow", 562),
    ("Graphite", 717),
    ("Dusty Brown", 872),
    ("Mint Blue", 1031),
)


def extract():
    colors = {}
    with Image.open(SHEET) as sheet:
        if sheet.size != (1122, 1402) or sheet.mode != "RGB":
            raise ValueError("Different sheet layout or mode. Remeasure the swatches first.")
        for name, x in SAMPLES:
            # Median keeps slight variations in the painted swatch from biasing its value.
            patch = sheet.crop((x - 16, 1317, x + 17, 1350))
            stats = ImageStat.Stat(patch)
            if any(hi - lo > 12 for lo, hi in stats.extrema):
                raise ValueError(f"{name} sample crosses a boundary. Check the source.")
            rgb = tuple(stats.median)
            if not any(value == rgb for _, value in patch.getcolors(maxcolors=33 * 33)):
                raise ValueError(f"{name} median is absent from the patch.")
            colors[name] = {
                "hex": "#%02X%02X%02X" % rgb,
                "rgb": list(rgb),
                "center_px": [x, 1333],
                "center_rgb": list(sheet.getpixel((x, 1333))),
            }
    return {
        "source": SHEET.relative_to(ROOT).as_posix(),
        "sha256": hashlib.sha256(SHEET.read_bytes()).hexdigest(),
        "encoding": "sRGB assumed for untagged RGB, 8 bits per channel",
        "method": "33x33 native pixels at center_px (top-left origin, zero indexed), channel medians. center_rgb is the raw center pixel.",
        "colors": colors,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare against palette.json without writing.")
    args = parser.parse_args()
    sample = extract()
    if args.check:
        if json.loads(OUTPUT.read_text(encoding="utf-8")) != sample:
            raise SystemExit("Sheet or palette changed. Inspect before re-sampling.")
    else:
        OUTPUT.write_text(json.dumps(sample, indent=2) + "\n", encoding="utf-8")
    for label, color in sample["colors"].items():
        print(f"{label:12} {color['hex']}  {color['rgb']}")
