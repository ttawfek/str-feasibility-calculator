import { describe, expect, it } from "vitest";
import { SAMPLE_FORM } from "./calc";
import { decode, edit, INITIAL, jump, saveSetup, toForm, undo } from "./store";

describe("decode", () => {
  it("round-trips what we save", () => {
    const s = saveSetup(edit(INITIAL, { night: "300" }));
    const back = decode(JSON.stringify({ form: s.form, saved: s.saved, done: { licence: true } }));
    expect(back?.form.night).toBe("300");
    expect(back?.saved).toHaveLength(2);
    expect(back?.done).toEqual({ licence: true });
  });
  it("ignores missing, broken or outdated storage", () => {
    for (const raw of [null, "", "{", "[]", "null", "{}", '{"form":{"night":"1"}}']) expect(decode(raw)).toBeNull();
    expect(decode(JSON.stringify({ form: { ...SAMPLE_FORM, type: "castle" } }))).toBeNull();
    expect(decode(JSON.stringify({ form: SAMPLE_FORM, saved: [1, { id: 2 }], done: 4 }))).toEqual(INITIAL);
  });
});

describe("actions", () => {
  it("undoes taps exactly, one at a time", () => {
    const a = jump(INITIAL, toForm(INITIAL.form, { night: 235 }));
    const b = jump(a, toForm(a.form, { stay: 4.5 }));
    expect(b.form).toMatchObject({ night: "235", stay: "4.5" });
    expect(undo(b).form).toEqual(a.form);
    expect(undo(undo(b)).form).toEqual(SAMPLE_FORM);
    expect(undo(INITIAL)).toBe(INITIAL);
  });
  it("saves a setup once and keeps the starting numbers when full", () => {
    expect(saveSetup(INITIAL)).toBe(INITIAL);
    let s = INITIAL;
    for (let i = 0; i < 8; i++) s = saveSetup(edit(s, { night: String(300 + i) }));
    expect(s.saved).toHaveLength(5);
    expect(s.saved[0].name).toBe("Starting numbers");
    expect(new Set(s.saved.map((q) => q.id)).size).toBe(5);
  });
});
