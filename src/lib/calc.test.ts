import { describe, expect, it } from "vitest";
import { calculate, fieldNotes, monthlyMortgage, parseForm, SAMPLE_FORM, winnerOf, type Form } from "./calc";

const run = (patch: Partial<Form> = {}) => calculate(parseForm({ ...SAMPLE_FORM, ...patch }));

describe("monthlyMortgage", () => {
  it("compounds semi-annually, as Canadian mortgages do", () => {
    // $100,000 at 6% over 25 years is $639.81 in Canada ($644.30 with US monthly compounding).
    expect(monthlyMortgage(100_000, 6, 25)).toBeCloseTo(639.81, 1);
  });
  it("handles no interest, no term and no loan", () => {
    expect(monthlyMortgage(120_000, 0, 10)).toBe(1000);
    expect(monthlyMortgage(120_000, 5, 0)).toBe(0);
    expect(monthlyMortgage(-5, 5, 25)).toBe(0);
  });
});

describe("calculate", () => {
  it("matches the worked sample", () => {
    const r = run();
    expect(r.revenue).toBeCloseTo(220 * 365 * 0.68, 6);
    expect(r.platformFee).toBeCloseTo(8190.6, 1);
    expect(r.cleaning).toBeCloseTo((248.2 / 3.5) * 110, 6);
    expect(r.licenceFee).toBe(627);
    expect(r.shared).toBe(3700 + 1800 + 5750);
    expect(r.rentIncome).toBeCloseTo(29_952, 6);
    expect(Math.round(r.strCash)).toBe(-9396);
    expect(Math.round(r.ltrCash)).toBe(-11_850);
    expect(Math.round(r.advantage)).toBe(2454);
    expect(winnerOf(r)).toBe("short");
  });
  it("breaks even exactly where the two options match", () => {
    const { breakEven } = run();
    expect(breakEven).not.toBeNull();
    expect(run({ occ: String(breakEven! * 100) }).advantage).toBeCloseTo(0, 4);
  });
  it("has no break-even when a full calendar can't match rent", () => {
    expect(run({ night: "40" }).breakEven).toBeNull();
    expect(run({ night: "20" }).breakEven).toBeNull();
    expect(winnerOf(run({ night: "40" }))).toBe("long");
  });
  it("uses each licence fee", () => {
    expect(run({ licence: "nonPrimary", application: "renewal" }).licenceFee).toBe(377);
    expect(run({ licence: "primary", application: "new" }).licenceFee).toBe(289);
    expect(run({ licence: "primary", application: "renewal" }).licenceFee).toBe(248);
  });
  it("counts condo fees only for a condo", () => {
    expect(run({ condoFees: "450" }).shared).toBe(run().shared);
    expect(run({ condoFees: "450", type: "condo" }).shared).toBe(run().shared + 5400);
  });
  it("uses the entered mortgage and value when already owned", () => {
    const r = run({ own: "owned", mortgage: "3450", value: "750000", equity: "100000" });
    expect(r.mortgage).toBe(41_400);
    expect(r.ltrCashOnCash).toBeCloseTo(r.ltrCash / 100_000, 10);
  });
  it("counts furnishing in short-term cash-on-cash only", () => {
    const r = run();
    expect(r.strCashOnCash).toBeCloseTo(r.strCash / 129_000, 10);
    expect(r.ltrCashOnCash).toBeCloseTo(r.ltrCash / 115_000, 10);
  });
  it("never produces NaN from blank, negative or silly input", () => {
    const blank = Object.fromEntries(
      Object.entries(SAMPLE_FORM).map(([k, v]) => [k, /^[\d.]+$/.test(v) ? "" : v]),
    ) as Form;
    for (const r of [calculate(parseForm(blank)), run({ stay: "0" }), run({ occ: "900" }), run({ night: "-5" })])
      for (const v of Object.values(r)) expect(v === null || Number.isFinite(v)).toBe(true);
    expect(calculate(parseForm(blank)).ltrCapRate).toBeNull();
    expect(run({ occ: "900" }).nights).toBe(365);
  });
});

describe("fieldNotes", () => {
  const notes = (p: Partial<Form>) => fieldNotes(parseForm({ ...SAMPLE_FORM, ...p }));
  it("is quiet for normal numbers", () => expect(notes({})).toEqual({}));
  it("flags input that would mislead", () => {
    expect(notes({ years: "" }).years).toContain("$0");
    expect(notes({ down: "600000" }).down).toBeDefined();
    expect(notes({ stay: "200" }).stay).toContain("180");
    expect(notes({ stay: "" }).stay).toBeDefined();
  });
});
