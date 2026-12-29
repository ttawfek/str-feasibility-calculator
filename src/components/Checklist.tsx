import { RULES } from "@/config/rules";
import type { Inputs } from "@/lib/calc";
import { checklist } from "@/lib/checklist";
import { update } from "@/lib/store";

export function Checklist({ inputs, done }: { inputs: Inputs; done: Record<string, boolean> }) {
  const items = checklist(inputs);
  return (
    <section id="checklist" className="py-[clamp(64px,8vw,120px)]">
      <div className="wrap split items-start">
        <div className="[&>p]:mt-4.5 [&>p]:max-w-[42ch]">
          <h2>Licence checklist</h2>
          <p aria-live="polite">
            {items.filter((i) => done[i.id]).length} of {items.length} done.
          </p>
          <p>
            <strong className="font-medium">Unlicensed days cost you at tax time.</strong> For rentals of under{" "}
            {RULES.craShortTermUnderDays} days, CRA denies expenses for the days you weren’t licensed. Half a year
            unlicensed means about half your deductions are gone.
          </p>
          {inputs.licence === "nonPrimary" && (
            <p>
              The City can pause new non-primary licences if Calgary’s rental vacancy rate falls below{" "}
              {RULES.pauseBelowVacancy}%. Its rules page showed no pause when we last checked.
            </p>
          )}
        </div>
        <ul>
          {items.map((i) => (
            <li key={i.id}>
              <label className="group grid cursor-pointer grid-cols-[28px_minmax(0,1fr)] gap-4 border-t border-line py-3.5">
                <input
                  type="checkbox"
                  className="check group-hover:border-accent"
                  checked={done[i.id] ?? false}
                  onChange={(e) => {
                    const { checked } = e.target;
                    update((s) => ({ ...s, done: { ...s.done, [i.id]: checked } }));
                  }}
                />
                <span>
                  {i.title}
                  <span className="block text-muted">{i.detail}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
