#!/usr/bin/env python3
"""Regression tests for fail-closed TIRÓN candidate classification."""
import csv
import importlib.util
import tempfile
from pathlib import Path

SCRIPT = Path(__file__).with_name("tiron.py")
SPEC = importlib.util.spec_from_file_location("tiron_under_test", SCRIPT)
TIRON = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(TIRON)


def row(date, time, amount, state, frame):
    return {
        "fecha": date, "hora": time, "tipo": "Express", "tipo_canon": "express",
        "detalle": "", "monto_raw": str(amount), "monto_num": str(amount),
        "conf_ocr": "1.0", "fecha_confiable": "si", "frame": frame,
        "y": "100", "estado": state,
    }


def main():
    review_new = row("2026-12-20", "19:30", 7800, "revisar", "review-new")
    review_duplicate = row("2026-12-18", "16:50", 7100, "revisar", "review-duplicate")
    review_discrepancy = row("2026-12-11", "20:49", 900, "revisar", "review-discrepancy")
    ambiguous = row("2026-12-11", "18:10", 4300, "ambiguous", "ambiguous")
    discarded = row("2026-12-04", "22:18", 900, "descartado_fecha_inferida", "discarded")
    discrepant = row("2026-12-02", "08:00", 1200, "ok", "discrepant")
    new = row("2026-12-03", "08:00", 2100, "ok", "new")
    duplicate = row("2026-12-01", "08:00", 3200, "ok", "duplicate")
    unclassified = row("2026-12-02", "09:00", 4300, "ok", "unclassified")
    rows = [review_new, review_duplicate, review_discrepancy, ambiguous, discarded,
            discrepant, new, duplicate, unclassified]
    delta = {
        "nuevos": {
            ("2026-12-20", "19:30", 7800),
            ("2026-12-11", "20:49", 900),
            ("2026-12-11", "18:10", 4300),
            ("2026-12-04", "22:18", 900),
            ("2026-12-02", "08:00", 1200),
            ("2026-12-03", "08:00", 2100),
        },
        "dup": {
            ("2026-12-18", "16:50", 7100),
            ("2026-12-01", "08:00", 3200),
        },
        "discr_fh": {("2026-12-11", "20:49"), ("2026-12-02", "08:00")},
    }
    with tempfile.TemporaryDirectory(prefix="tiron-candidates-") as temp:
        out = Path(temp) / "out"
        out.mkdir()
        TIRON.escribir_candidatos(Path(temp), rows, delta)
        with (out / "candidatos.csv").open(encoding="utf-8-sig", newline="") as handle:
            candidates = list(csv.DictReader(handle))
    observed = {item["frame"]: item["clasificacion"] for item in candidates}
    expected = {
        "review-new": "revisar",
        "review-duplicate": "revisar",
        "review-discrepancy": "revisar",
        "ambiguous": "ambiguous",
        "discarded": "descartado",
        "discrepant": "discrepancia",
        "new": "nuevo",
        "duplicate": "duplicado",
        "unclassified": "sin_comparar",
    }
    assert observed == expected, f"classification mismatch: {observed!r}"
    print("PASS: review/ambiguous/discarded states never enter the new/duplicate handoff")


if __name__ == "__main__":
    main()
