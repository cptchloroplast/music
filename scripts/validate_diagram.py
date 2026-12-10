#!/usr/bin/env python3
"""Validate the KiCad schematic and its rendered artifacts."""

import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HARDWARE = ROOT / "hardware"
SCHEMATIC = HARDWARE / "four-gang.kicad_sch"
PDF = HARDWARE / "four-gang.pdf"
SVG = HARDWARE / "four-gang.svg"
PNG = HARDWARE / "four-gang.png"

PNG_WIDTH = 3508
ERC_OK = "ERC messages: 0  Errors 0  Warnings 0"


def fail(message):
    print(f"validate-diagram: {message}", file=sys.stderr)
    raise SystemExit(1)


def run(command):
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode:
        detail = (result.stdout + result.stderr).strip()
        fail(f"command failed: {' '.join(str(part) for part in command)}\n{detail}")


def normalize_pdf(data):
    return re.sub(rb"/CreationDate \(D:[^)]*\)", b"/CreationDate (D:STAMP)", data)


def normalize_svg(data):
    return re.sub(rb"date \d{4}/\d{2}/\d{2} \d{2}:\d{2}:\d{2}", b"date STAMP", data)


def compare(label, stored, generated, normalize=None):
    expected = stored.read_bytes()
    actual = generated.read_bytes()
    if normalize is not None:
        expected = normalize(expected)
        actual = normalize(actual)
    if expected != actual:
        fail(f"{label} does not match the schematic; regenerate and commit it")


def main():
    for tool in ("kicad-cli", "rsvg-convert"):
        if shutil.which(tool) is None:
            fail(f"{tool} is not on PATH")
    if not SCHEMATIC.exists():
        fail(f"missing {SCHEMATIC}")
    missing = [path for path in (PDF, SVG, PNG) if not path.exists()]
    if missing:
        fail("missing rendered docs: " + ", ".join(str(path) for path in missing))

    with tempfile.TemporaryDirectory(prefix="four-gang-validate-") as temp:
        temp = Path(temp)

        report = temp / "erc.rpt"
        run(["kicad-cli", "sch", "erc", "--severity-all", "-o", report, SCHEMATIC])
        contents = report.read_text()
        if ERC_OK not in contents:
            fail("electrical rules check failed:\n" + contents)

        pdf = temp / "four-gang.pdf"
        svg_dir = temp / "svg"
        svg_dir.mkdir()
        png = temp / "four-gang.png"
        run(["kicad-cli", "sch", "export", "pdf", "-o", pdf, SCHEMATIC])
        run(["kicad-cli", "sch", "export", "svg", "-o", svg_dir, SCHEMATIC])
        run(["rsvg-convert", "-w", str(PNG_WIDTH), "-f", "png", "-o", png,
             svg_dir / "four-gang.svg"])

        compare("PDF", PDF, pdf, normalize_pdf)
        compare("SVG", SVG, svg_dir / "four-gang.svg", normalize_svg)
        compare("PNG", PNG, png)

    print("validate-diagram: schematic and rendered docs match")


if __name__ == "__main__":
    main()
