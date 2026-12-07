"""Cut Stephen and Daisy out of the cover photos so the title can sit behind them.

Development only: run it from a throwaway virtual environment with rembg installed,
never inside the repo's Docker image.

    python -m venv /tmp/rembg && /tmp/rembg/bin/pip install "rembg[cpu]"
    /tmp/rembg/bin/python scripts/cutouts.py <Daisy source directory> <output directory>

It writes one transparent PNG per cover slide, at the source photo's upright size.
`pnpm media:stage` picks them up when CUTOUT_DIR points at the output directory.
"""

import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageOps
from rembg import new_session, remove

SLIDES = {
    "cover-1": "932c91b8-1ba5-4223-bc74-638d4a67e521.JPG",
    "cover-2": "2fd2e8c2-6df9-4455-a3d6-4d2d526cb7c4.JPG",
    "cover-3": "WhatsApp Image 2026-12-07 at 13.27.11.jpeg",
}

# Cover 2 is a dark bedroom shot: the general model keeps the headboard. Intersect it
# with a person-only mask, then erase two leftover patches (fractions of width, height).
CLEANUP = {
    "cover-2": [
        [(0.37, 0), (0.56, 0), (0.56, 0.3), (0.48, 0.21), (0.44, 0.15), (0.39, 0.12), (0.37, 0.11)],
        [(0, 0.38), (0.235, 0.38), (0.235, 0.62), (0, 0.62)],
    ],
}


def clean(name: str, photo: Image.Image, cut: Image.Image, people) -> Image.Image:
    patches = CLEANUP.get(name)
    if not patches:
        return cut
    person = remove(photo, session=people, post_process_mask=True).getchannel("A")
    alpha = ImageChops.darker(cut.getchannel("A"), person)
    draw = ImageDraw.Draw(alpha)
    for patch in patches:
        draw.polygon([(x * cut.width, y * cut.height) for x, y in patch], fill=0)
    cut.putalpha(alpha)
    return cut


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit("Usage: cutouts.py <source directory> <output directory>")

    source = Path(sys.argv[1])
    output = Path(sys.argv[2])
    output.mkdir(parents=True, exist_ok=True)
    session = new_session("isnet-general-use")
    people = new_session("u2net_human_seg")

    for name, file in SLIDES.items():
        photo = ImageOps.exif_transpose(Image.open(source / file)).convert("RGB")
        cut = clean(name, photo, remove(photo, session=session, post_process_mask=True), people)
        cut.save(output / f"{name}-cut.png")
        print(f"{name}: {photo.width}x{photo.height}")


if __name__ == "__main__":
    main()
