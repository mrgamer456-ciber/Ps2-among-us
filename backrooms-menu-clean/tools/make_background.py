from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
source = root.parent / "DATA" / "menu_bg.bmp"
out = root / "src" / "background.h"

if not source.is_file():
    raise SystemExit(f"Missing background image: {source}")

# Convert the supplied BMP to the PS2 menu's 512x512 CT32 texture.
im = Image.open(source).convert("RGB")
im = ImageOps.fit(im, (512, 512), method=Image.Resampling.LANCZOS)

pixels = []
for y in range(512):
    for x in range(512):
        r, g, b = im.getpixel((x, y))
        pixels.append(f"0x{(0x80000000 | (b << 16) | (g << 8) | r):08X}u")

rows = ["    " + ", ".join(pixels[i:i + 8]) for i in range(0, len(pixels), 8)]
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(
    "#pragma once\n#include <stdint.h>\n"
    "static const uint32_t cleanMenuPixels[512*512] = {\n"
    + ",\n".join(rows)
    + "\n};\n"
)
print(f"Generated PS2 menu background from {source}")
