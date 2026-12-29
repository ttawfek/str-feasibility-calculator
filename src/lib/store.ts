import { useSyncExternalStore } from "react";
import { CHOICES, NUMBER_KEYS, SAMPLE_FORM, type ChoiceKey, type Form, type Inputs } from "./calc";

export type Setup = { id: number; name: string; form: Form };
export type State = {
  form: Form;
  saved: Setup[];
  done: Record<string, boolean>;
  history: Form[];
};

const KEY = "stay-or-lease:v1";
const MAX_SAVED = 5;
const START: Setup = { id: 1, name: "Starting numbers", form: SAMPLE_FORM };
export const INITIAL: State = { form: SAMPLE_FORM, saved: [START], done: {}, history: [] };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function readForm(v: unknown): Form | null {
  if (!isRecord(v)) return null;
  const okNumbers = NUMBER_KEYS.every((k) => typeof v[k] === "string");
  const okChoices = (Object.keys(CHOICES) as ChoiceKey[]).every((k) =>
    (CHOICES[k] as readonly unknown[]).includes(v[k]),
  );
  if (!okNumbers || !okChoices) return null;
  return Object.fromEntries(Object.keys(SAMPLE_FORM).map((k) => [k, v[k]])) as Form;
}

/** Reads browser storage. Anything unexpected is ignored rather than trusted. */
export function decode(raw: string | null): State | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (!isRecord(v)) return null;
    const form = readForm(v.form);
    if (!form) return null;
    const saved = (Array.isArray(v.saved) ? v.saved : []).flatMap((s: unknown): Setup[] => {
      const f = isRecord(s) ? readForm(s.form) : null;
      return f && isRecord(s) && typeof s.id === "number" && typeof s.name === "string"
        ? [{ id: s.id, name: s.name, form: f }]
        : [];
    });
    const done = isRecord(v.done)
      ? Object.fromEntries(Object.entries(v.done).filter((e): e is [string, boolean] => typeof e[1] === "boolean"))
      : {};
    return { form, saved: saved.length ? saved.slice(0, MAX_SAVED) : [START], done, history: [] };
  } catch {
    return null;
  }
}

export const sameForm = (a: Form, b: Form) =>
  (Object.keys(SAMPLE_FORM) as (keyof Form)[]).every((k) => a[k] === b[k]);

/** Edits typed or dragged by the person. Not added to undo. */
export const edit = (s: State, patch: Partial<Form>): State => ({ ...s, form: { ...s.form, ...patch } });

/** One-tap changes. Added to undo. */
export function jump(s: State, form: Form): State {
  return sameForm(s.form, form) ? s : { ...s, form, history: [...s.history, s.form].slice(-50) };
}
export function undo(s: State): State {
  const form = s.history.at(-1);
  return form ? { ...s, form, history: s.history.slice(0, -1) } : s;
}
export function saveSetup(s: State): State {
  if (s.saved.some((q) => sameForm({ ...q.form, goal: s.form.goal }, s.form))) return s;
  const id = Math.max(...s.saved.map((q) => q.id)) + 1;
  const saved = [...s.saved, { id, name: `Setup ${id}`, form: s.form }];
  if (saved.length > MAX_SAVED) saved.splice(1, 1);
  return { ...s, saved };
}
export function toForm(form: Form, patch: Partial<Inputs>): Form {
  const next = Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, String(v)]));
  return { ...form, ...next } as Form;
}

let state = INITIAL;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!loaded) {
    loaded = true;
    try {
      const stored = decode(localStorage.getItem(KEY));
      if (stored) {
        state = stored;
        emit();
      }
    } catch {
      // Storage can be blocked. The page works without it.
    }
  }
  return () => {
    listeners.delete(listener);
  };
}

export function update(change: (s: State) => State) {
  const next = change(state);
  if (next === state) return;
  state = next;
  emit();
  try {
    const { form, saved, done } = state;
    localStorage.setItem(KEY, JSON.stringify({ form, saved, done }));
  } catch {
    // Same: carry on without saving.
  }
}

export const useStore = () => useSyncExternalStore(subscribe, () => state, () => INITIAL);
