import { useState } from "react";
import { calculate, parseForm, SAMPLE_FORM, type Inputs, type Result } from "@/lib/calc";
import { money, nightsWord, price, signedMoney } from "@/lib/format";
import { MOVES } from "@/lib/moves";
import { jump, sameForm, saveSetup, toForm, undo, update, type State } from "@/lib/store";
import { Tabs } from "./Segmented";

const summary = (x: Inputs) => `${price(x.night)}, ${x.occ}% booked, ${nightsWord(x.stay)}`;

export function GoalMoves({ state, inputs, result }: { state: State; inputs: Inputs; result: Result }) {
  const [stress, setStress] = useState(false);
  const { goal } = inputs;
  const setups = state.saved.map((s) => {
    const x = parseForm(s.form);
    return { ...s, x, advantage: calculate(x).advantage };
  });
  const scale = Math.max(goal, result.advantage, 1, ...setups.map((s) => s.advantage)) * 1.04;
  const mark = `${Math.min(99.4, (goal / scale) * 100)}%`;

  return (
    <section id="ways" className="bg-surface py-[clamp(64px,8vw,120px)]">
      <div className="wrap split">
        <div>
          <h2>Ways to reach your goal</h2>
          <p className="mt-3 mb-5 text-muted">The mark on each bar is your {money(goal)} goal.</p>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5 border-t border-line py-3 font-medium">
            <span>
              Now
              <small className="block text-sm font-normal text-muted">{summary(inputs)}</small>
            </span>
            <span className="text-[28px] leading-none font-normal tracking-tight text-accent" aria-live="polite">
              {signedMoney(result.advantage)}
            </span>
            <Bar share={result.advantage / scale} mark={mark} accent />
          </div>
          {setups.map((s) => (
            <button
              key={s.id}
              type="button"
              className="press-row group grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5 border-t border-line py-3 text-left"
              onClick={() => update((st) => jump(st, { ...s.form, goal: st.form.goal }))}
            >
              <span>
                <span className="underline-offset-4 group-hover:underline">{s.name}</span>
                <small className="block text-sm text-muted">{summary(s.x)}</small>
              </span>
              <span>{signedMoney(s.advantage)}</span>
              <Bar share={s.advantage / scale} mark={mark} />
            </button>
          ))}
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              type="button"
              className="press min-h-12 rounded-md bg-accent px-5.5 font-medium text-on-accent"
              onClick={() => update(saveSetup)}
            >
              Save this setup
            </button>
            {state.history.length > 0 && (
              <button type="button" className="press min-h-12 rounded-md bg-line px-5.5 font-medium" onClick={() => update(undo)}>
                Undo
              </button>
            )}
            {!sameForm(state.form, SAMPLE_FORM) && (
              <button
                type="button"
                className="press min-h-12 rounded-md bg-line px-5.5 font-medium"
                onClick={() => update((s) => jump(s, SAMPLE_FORM))}
              >
                Start over
              </button>
            )}
          </div>
        </div>
        <div>
          <Tabs
            id="moves"
            label="Moves"
            tabs={["Improve it", "Stress test it"]}
            active={stress ? 1 : 0}
            onChange={(i) => setStress(i === 1)}
            className="mb-3 bg-bg"
          >
            <ul>
              {MOVES[stress ? "stress" : "improve"].map((move) => {
                const after = { ...inputs, ...move.apply(inputs) };
                const change = calculate(after).advantage - result.advantage;
                const none = Math.round(change) === 0;
                return (
                  <li key={move.title}>
                    <button
                      type="button"
                      aria-disabled={none}
                      className="press-row group grid w-full grid-cols-[minmax(0,1fr)_auto_32px] items-center gap-x-4.5 border-b border-line py-4 text-left text-lg aria-disabled:cursor-default aria-disabled:text-muted"
                      onClick={() => {
                        if (!none) update((s) => jump(s, toForm(s.form, move.apply(parseForm(s.form)))));
                      }}
                    >
                      <span>
                        {move.title}
                        <small className="mt-0.5 block text-[15px] text-muted">
                          {none ? "No effect at these numbers." : move.note(inputs, after)}
                        </small>
                      </span>
                      <span className={`text-[22px] tracking-tight whitespace-nowrap ${none || stress ? "" : "text-accent"}`}>
                        {none ? "$0" : signedMoney(change)}
                      </span>
                      <span
                        aria-hidden
                        className={`grid size-8 place-items-center rounded-full text-xl leading-none transition-transform duration-150 ease-out group-aria-disabled:opacity-40 ${stress ? "bg-ink text-bg" : "bg-accent text-on-accent"} ${none ? "" : "group-hover:scale-110"}`}
                      >
                        {stress ? "\u2212" : "+"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Tabs>
        </div>
      </div>
    </section>
  );
}

function Bar({ share, mark, accent = false }: { share: number; mark: string; accent?: boolean }) {
  return (
    <span className="relative col-span-2 h-2.5 overflow-hidden rounded-[3px] bg-line" aria-hidden>
      <span
        className={`bar-fill absolute inset-0 ${accent ? "bg-accent" : "bg-muted"}`}
        style={{ transform: `scaleX(${Math.max(0, share)})` }}
      />
      <span className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: mark }} />
    </span>
  );
}
