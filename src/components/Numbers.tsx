import { useState } from "react";
import { fieldNotes, type Form, type Inputs, type NumberKey, type Result } from "@/lib/calc";
import { money, percent } from "@/lib/format";
import { edit, update } from "@/lib/store";
import { Choice, Tabs } from "./Segmented";

type Field = { id: NumberKey; label: string; unit?: string; hint?: string };
const BUYING: Field[] = [
  { id: "price", label: "Purchase price" },
  { id: "down", label: "Down payment" },
  { id: "rate", label: "Interest rate", unit: "%" },
  { id: "years", label: "Amortization", unit: "years" },
];
const OWNED: Field[] = [
  { id: "value", label: "Home value today", hint: "Used for cap rate and maintenance." },
  { id: "equity", label: "Cash you put in", hint: "Used for cash-on-cash return." },
  { id: "mortgage", label: "Monthly mortgage" },
];
const SHORT: Field[] = [
  { id: "cleaning", label: "Cleaning per stay" },
  { id: "platform", label: "Platform fee", unit: "%" },
  { id: "utilities", label: "Utilities, monthly" },
  { id: "internet", label: "Internet, monthly" },
  { id: "supplies", label: "Supplies, monthly" },
  { id: "furnishing", label: "Furnishing, one time" },
];
const SHARED: Field[] = [
  { id: "propertyTax", label: "Property tax, yearly" },
  { id: "insurance", label: "Insurance, yearly" },
  { id: "maintenance", label: "Maintenance, yearly", unit: "%", hint: "Percent of the home’s value." },
  {
    id: "vacancy",
    label: "Long-term vacancy",
    unit: "%",
    hint: "The long-term tenant is assumed to pay utilities and internet.",
  },
];
const CONDO: Field = { id: "condoFees", label: "Condo fees, monthly" };
const change = (patch: Partial<Form>) => update((s) => edit(s, patch));

export function Numbers({ form, inputs, result }: { form: Form; inputs: Inputs; result: Result }) {
  const [tab, setTab] = useState(0);
  const notes = fieldNotes(inputs);
  const fields = (list: Field[]) =>
    list.map((f) => <NumberField key={f.id} {...f} value={form[f.id]} hint={notes[f.id] ?? f.hint} />);

  return (
    <section id="numbers" className="py-[clamp(64px,8vw,120px)]">
      <div className="wrap">
        <h2 className="mb-10">Income and costs, side by side</h2>
        <div className="split items-start">
          <div>
            <Tabs
              id="numbers"
              label="Edit numbers"
              tabs={["Property", "Short-term", "Shared costs"]}
              active={tab}
              onChange={setTab}
              className="mb-5"
            >
              {tab === 0 && (
                <>
                  <Choice
                    name="own"
                    legend="Are you buying it?"
                    value={form.own}
                    options={[["buying", "Buying"], ["owned", "Already own"]]}
                    onChange={(own) => change({ own })}
                  />
                  <Choice
                    name="type"
                    legend="Property type"
                    value={form.type}
                    options={[["house", "House"], ["condo", "Condo"]]}
                    onChange={(type) => change({ type })}
                  />
                  {fields([{ id: "beds", label: "Bedrooms", unit: "" }, ...(form.own === "buying" ? BUYING : OWNED)])}
                </>
              )}
              {tab === 1 && (
                <>
                  <Choice
                    name="licence"
                    legend="City licence"
                    value={form.licence}
                    options={[["nonPrimary", "Non-primary"], ["primary", "Primary residence"]]}
                    onChange={(licence) => change({ licence })}
                  />
                  <Choice
                    name="application"
                    legend="Application"
                    value={form.application}
                    options={[["new", "New"], ["renewal", "Renewal"]]}
                    onChange={(application) => change({ application })}
                  />
                  {fields(SHORT)}
                </>
              )}
              {tab === 2 && fields(form.type === "condo" ? [CONDO, ...SHARED] : SHARED)}
            </Tabs>
          </div>
          <Results inputs={inputs} r={result} />
        </div>
      </div>
    </section>
  );
}

function NumberField({ id, label, unit, hint, value }: Field & { value: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_136px] items-center gap-x-4 border-t border-line py-2">
      <label htmlFor={id}>{label}</label>
      <div className="flex h-12 items-center gap-1 rounded-md border border-transparent bg-surface px-3 focus-within:border-accent">
        {unit === undefined && <span className="text-muted">$</span>}
        <input
          id={id}
          className="number text-right"
          type="number"
          inputMode="decimal"
          enterKeyHint="done"
          min={0}
          step="any"
          value={value}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(e) => change({ [id]: e.target.value })}
        />
        {unit && <span className="text-muted">{unit}</span>}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="col-span-2 pt-1 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

function Results({ inputs, r }: { inputs: Inputs; r: Result }) {
  const cost = (n: number) => (Math.round(n) === 0 ? <span className="text-muted">$0</span> : money(-n));
  const rows: [string, React.ReactNode, React.ReactNode][] = [
    ["Income", money(r.revenue), money(r.rentIncome)],
    ["Platform fee", cost(r.platformFee), cost(0)],
    ["Cleaning", cost(r.cleaning), cost(0)],
    ["Utilities, internet, supplies", cost(r.household), cost(0)],
    ["City licence, with fire fee", cost(r.licenceFee), cost(0)],
    ["Tax, insurance, upkeep", cost(r.shared), cost(r.shared)],
    ["Mortgage", cost(r.mortgage), cost(r.mortgage)],
    ["Cap rate", percent(r.strCapRate), percent(r.ltrCapRate)],
    ["Cash-on-cash return", percent(r.strCashOnCash), percent(r.ltrCashOnCash)],
  ];
  const cell = "border-t border-line py-2.5 pl-2 text-right whitespace-nowrap max-sm:text-[15px]";
  const big = `${cell} py-3.5 text-[clamp(19px,2.6vw,36px)] leading-[1.1] tracking-tight max-sm:text-[19px]`;
  const months = Math.ceil((inputs.furnishing / r.advantage) * 12);
  return (
    <div className="lg:sticky lg:top-6">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <td />
            <th scope="col" className="pb-3 pl-2 text-right font-medium whitespace-nowrap text-accent">
              Short-term
            </th>
            <th scope="col" className="pb-3 pl-2 text-right font-medium whitespace-nowrap">
              Long-term
            </th>
          </tr>
        </thead>
        <tbody>
          {[
            ["Cash flow a year", r.strCash, r.ltrCash] as const,
            ["Cash flow a month", r.strCash / 12, r.ltrCash / 12] as const,
          ].map(([label, a, b]) => (
            <tr key={label}>
              <th scope="row" className="border-t border-line text-left font-normal max-sm:text-[15px]">
                {label}
              </th>
              <td className={`${big} text-accent`}>{money(a)}</td>
              <td className={big}>{money(b)}</td>
            </tr>
          ))}
          {rows.map(([label, a, b]) => (
            <tr key={label}>
              <th scope="row" className="border-t border-line py-2.5 text-left font-normal max-sm:text-[15px]">
                {label}
              </th>
              <td className={cell}>{a}</td>
              <td className={cell}>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {inputs.furnishing > 0 && (
        <p className="mt-5 max-w-[62ch]">
          {r.advantage > 0 ? (
            <>
              <strong className="font-medium">
                Furnishing takes about {months} {months === 1 ? "month" : "months"} to earn back.
              </strong>{" "}
              The {money(inputs.furnishing)} is one-time, so it’s left out of yearly cash flow and counted in
              cash-on-cash return.
            </>
          ) : (
            <>
              <strong className="font-medium">Furnishing never earns itself back here.</strong> Short-term makes less
              than long-term, before counting the {money(inputs.furnishing)}.
            </>
          )}
        </p>
      )}
    </div>
  );
}
