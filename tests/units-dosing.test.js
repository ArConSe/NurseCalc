/**
 * Units-based drips. Vasopressin is ordered in units/min (0.03–0.04 units/min,
 * per the reference and FDA labeling), so it needs the units/min engine:
 * 20 units / 100 mL = 0.2 units/mL → 0.03 units/min × 60 ÷ 0.2 = 9 mL/hr.
 * Running it through the units/hr engine gave 0.15 mL/hr (60× too low).
 */
import { describe, it, expect } from "vitest";
import {
  unitsMinToRate,
  rateToUnitsMin,
  rateToUnits,
} from "../src/lib/calc-engine.js";
import presets from "../src/data/drug-presets.json";

const VASO_BAG = { totalUnits: 20, totalVolumeMl: 100 };

describe("vasopressin, units/min", () => {
  it("0.03 units/min at 0.2 units/mL = 9 mL/hr", () => {
    const r = unitsMinToRate({ unitsPerMin: 0.03, ...VASO_BAG });
    expect(r.concUnitsMl).toBe(0.2);
    expect(r.value).toBe(9);
    expect(r.unit).toBe("mL/hr");
  });
  it("0.04 units/min at 0.2 units/mL = 12 mL/hr", () => {
    expect(unitsMinToRate({ unitsPerMin: 0.04, ...VASO_BAG }).value).toBe(12);
  });
  it("reverse: 9 mL/hr at 0.2 units/mL = 0.03 units/min", () => {
    const r = rateToUnitsMin({ rateMlHr: 9, ...VASO_BAG });
    expect(r.value).toBe(0.03);
    expect(r.unit).toBe("units/min");
  });
  it("is 60× the units/hr answer (guards against the units mix-up)", () => {
    // same number treated as units/hr: 0.03 ÷ 0.2 = 0.15 mL/hr (displays as 0.2)
    const asUnitsHr = 0.03 / VASO_BAG.totalUnits * VASO_BAG.totalVolumeMl;
    expect(asUnitsHr).toBeCloseTo(0.15, 10);
    expect(unitsMinToRate({ unitsPerMin: 0.03, ...VASO_BAG }).value).toBeCloseTo(asUnitsHr * 60, 10);
  });
  it("worked steps show enough concentration digits to match the answer", () => {
    // custom bag 20 units / 60 mL: 1.8 ÷ 0.33 would read 5.5, the answer is 5.4
    const r = unitsMinToRate({ unitsPerMin: 0.03, totalUnits: 20, totalVolumeMl: 60 });
    expect(r.value).toBe(5.4);
    expect(r.steps.join(" ")).toContain("0.3333");
  });
  it("the preset uses the units/min mode", () => {
    const vaso = presets.drugs.find((d) => d.id === "vasopressin");
    expect(vaso.doseMode).toBe("unitsMin");
    expect(vaso.doseRange.unit).toBe("units/min");
  });
});

describe("units/hr keeps fractions", () => {
  it("insulin 0.5 mL/hr at 1 unit/mL = 0.5 units/hr, not 1", () => {
    const r = rateToUnits({ rateMlHr: 0.5, totalUnits: 100, totalVolumeMl: 100 });
    expect(r.value).toBe(0.5);
    expect(r.rawValue).toBe(0.5);
  });
  it("heparin 11 mL/hr at 100 units/mL is still 1100 units/hr", () => {
    expect(rateToUnits({ rateMlHr: 11, totalUnits: 25000, totalVolumeMl: 250 }).value).toBe(1100);
  });
});

describe("every preset's dose range matches the unit its calculator uses", () => {
  const MODE_UNIT = {
    mcgKgMin: "mcg/kg/min",
    mcgMin: "mcg/min",
    mgMin: "mg/min",
    mgHr: "mg/hr",
    unitsHr: "units/hr",
    unitsMin: "units/min",
  };
  for (const drug of presets.drugs) {
    it(`${drug.id}: range unit fits ${drug.doseMode}`, () => {
      const modeUnit = MODE_UNIT[drug.doseMode];
      expect(modeUnit).toBeDefined();
      const rangeUnit = drug.doseRange.unit.split(" ")[0];
      // a per-kg range (heparin/insulin nomograms) is shown for reference only
      const perKg = modeUnit.replace(/\/(hr|min)$/, "/kg/$1");
      expect([modeUnit, perKg]).toContain(rangeUnit);
    });
  }
});
