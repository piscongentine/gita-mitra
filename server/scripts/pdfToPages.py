"""Turns a scanned book (PDF) into numbered page images for buildKnowledge.js.

    pip install pymupdf
    python scripts/pdfToPages.py <book.pdf> <output folder> [first-last]
"""
import sys
from pathlib import Path

import pymupdf

DPI = 110  # enough for Devanagari to stay readable while the images stay small


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    book = pymupdf.open(sys.argv[1])
    folder = Path(sys.argv[2])
    folder.mkdir(parents=True, exist_ok=True)
    first, last = (int(n) for n in sys.argv[3].split("-")) if len(sys.argv) > 3 else (1, len(book))
    for number in range(first, min(last, len(book)) + 1):
        page = book[number - 1].get_pixmap(dpi=DPI, colorspace=pymupdf.csGRAY)
        page.save(folder / f"{number:03d}.png")
    print(f"Saved pages {first}-{min(last, len(book))} to {folder}")


if __name__ == "__main__":
    main()
