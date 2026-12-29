import { useEffect, useRef } from "react";
import { fieldNotes, SAMPLE_FORM, type Form, type Inputs, type NumberKey } from "@/lib/calc";
import { setMotion } from "@/lib/motion";
import { edit, sameForm, update } from "@/lib/store";

const ROWS: { id: NumberKey; label: string; step: number; dollars: boolean }[] = [
  { id: "goal", label: "Yearly goal over rent", step: 500, dollars: true },
  { id: "night", label: "Nightly rate", step: 5, dollars: true },
  { id: "rent", label: "Long-term monthly rent", step: 50, dollars: true },
  { id: "stay", label: "Average stay, nights", step: 0.5, dollars: false },
];

export function StarterInputs({ form, inputs }: { form: Form; inputs: Inputs }) {
  const notes = fieldNotes(inputs);
  return (
    <div className="mt-auto pt-7">
      {ROWS.map(({ id, label, step, dollars }) => (
        <div key={id} className="grid grid-cols-[minmax(0,1fr)_192px] items-center gap-x-4 border-t border-line py-1.5">
          <label htmlFor={id}>{label}</label>
          <div className="flex h-12 items-center rounded-md border border-transparent bg-surface focus-within:border-accent">
            <StepButton id={id} by={-step} label={`Lower ${label.toLowerCase()}`} />
            {dollars && <span className="text-[15px] text-muted">$</span>}
            <input
              id={id}
              className="number text-center"
              type="number"
              inputMode="decimal"
              enterKeyHint="done"
              min={0}
              step="any"
              value={form[id]}
              aria-describedby={notes[id] ? `${id}-note` : undefined}
              onChange={(e) => update((s) => edit(s, { [id]: e.target.value }))}
            />
            <StepButton id={id} by={step} label={`Raise ${label.toLowerCase()}`} />
          </div>
          {notes[id] && (
            <p id={`${id}-note`} className="col-span-2 pt-1 text-sm text-muted">
              {notes[id]}
            </p>
          )}
        </div>
      ))}
      <p className="min-h-6 pt-2 text-sm text-muted">
        {sameForm(form, SAMPLE_FORM) && "These are sample numbers, not market data. Change them to yours."}
      </p>
    </div>
  );
}

/** One tap is one step. Holding repeats. */
function StepButton({ id, by, label }: { id: NumberKey; by: number; label: string }) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const held = useRef(false);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => () => clearTimeout(timer.current), []);

  const step = () =>
    update((s) => {
      const now = Number.parseFloat(s.form[id]) || 0;
      return edit(s, { [id]: String(Math.max(0, Math.round((now + by) * 100) / 100)) });
    });
  const repeat = () => {
    held.current = true;
    setMotion(false);
    step();
    timer.current = setTimeout(repeat, 80);
  };

  return (
    <button
      type="button"
      aria-label={label}
      className="h-full w-11 flex-none text-[22px] leading-none text-accent transition-transform duration-120 ease-out active:scale-88"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        held.current = false;
        stop();
        timer.current = setTimeout(repeat, 380);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => {
        if (!held.current) step();
        held.current = false;
      }}
    >
      {by < 0 ? "\u2212" : "+"}
    </button>
  );
}
