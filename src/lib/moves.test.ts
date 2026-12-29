import { describe, expect, it } from "vitest";
import { calculate, parseForm, SAMPLE_FORM } from "./calc";
import { checklist } from "./checklist";
import { MOVES, nightsYouCanLose } from "./moves";

const x = parseForm(SAMPLE_FORM);
const gain = (a = x, b = x) => calculate(b).advantage - calculate(a).advantage;

describe("moves", () => {
  it("every improvement helps and every stress hurts", () => {
    for (const m of MOVES.improve) expect(gain(x, { ...x, ...m.apply(x) })).toBeGreaterThan(0);
    for (const m of MOVES.stress) expect(gain(x, { ...x, ...m.apply(x) })).toBeLessThan(0);
  });
  it("says how many nights a price rise can cost", () => {
    const up = { ...x, night: 235 };
    const lost = nightsYouCanLose(x, up);
    const at = (n: number) => ({ ...up, occ: x.occ - (n / 365) * 100 });
    expect(lost).toBe(18);
    expect(gain(x, at(lost))).toBeGreaterThanOrEqual(0);
    expect(gain(x, at(lost + 1))).toBeLessThan(0);
  });
  it("stops at a full calendar and skips the levy on long stays", () => {
    expect(MOVES.improve[1].apply({ ...x, occ: 97 })).toEqual({ occ: 100 });
    expect(MOVES.stress[2].apply({ ...x, stay: 28 })).toEqual({});
  });
});

describe("checklist", () => {
  const ids = (p: object) => checklist({ ...x, ...p }).map((i) => i.id);
  it("adds condo bylaws only for a condo", () => {
    expect(ids({})).not.toContain("bylaws");
    expect(ids({ type: "condo" })).toContain("bylaws");
  });
  it("sets guests from bedrooms", () => {
    expect(checklist({ ...x, beds: 3 }).find((i) => i.id === "guests")?.title).toBe("No more than 6 guests");
  });
});
