#!/usr/bin/env python3
"""
Turn a photograph into the console banner's ASCII silhouette.

    python3 tools/image-to-ascii.py octopus.jpg --cols 148 > /tmp/octopus.txt

Why the pipeline looks like this, all of it learned from renders that failed:

  * **Crop to the subject first.** A stock photo puts the animal in the middle of two enormous black
    margins; at 74 columns half the characters are blank and the subject has a quarter of the resolution.
    Taking the bounding box of the mask is what turned mush into an octopus.
  * **Threshold, do not map luminance.** A detailed photo at console width becomes speckle: suckers and
    skin become noise. A silhouette reads at 10px where detail does not.
  * **Median filter before resizing.** It removes the grain without eating the edges.
  * **Blocks, not punctuation.** ` ░▒▓█` survives the console's fixed line height; `.:-=+*#%@` does not
    at this size.

Requires Pillow.
"""
import argparse
import sys

from PIL import Image, ImageFilter

RAMP = " ░▒▓█"


def silhouette(path, cols=148, aspect=0.50, thresh=40, blur=1.2):
    img = Image.open(path).convert("L")
    mask = img.point(lambda v: 255 if v > thresh else 0)
    mask = mask.filter(ImageFilter.MedianFilter(3))
    bbox = mask.getbbox()
    if not bbox:
        raise SystemExit("nothing above the threshold: is the subject dark on a light background?")
    img, mask = img.crop(bbox), mask.crop(bbox)

    w, h = mask.size
    rows = max(1, round(cols * (h / w) * aspect))
    small = mask.resize((cols, rows), Image.LANCZOS)
    px = list(small.get_flattened_data()) if hasattr(small, "get_flattened_data") else list(small.getdata())

    lines = []
    for r in range(rows):
        lines.append("".join(RAMP[min(len(RAMP) - 1, px[r * cols + c] * len(RAMP) // 256)]
                             for c in range(cols)).rstrip())
    return "\n".join(lines), bbox, rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("--cols", type=int, default=148)
    ap.add_argument("--threshold", type=int, default=40)
    ap.add_argument("--aspect", type=float, default=0.50,
                    help="character height / width; 0.5 suits most monospace consoles")
    args = ap.parse_args()

    art, bbox, rows = silhouette(args.image, cols=args.cols, aspect=args.aspect, thresh=args.threshold)
    print(art)
    print(f"# {rows} rows x {args.cols} cols, crop {bbox}", file=sys.stderr)


if __name__ == "__main__":
    main()
