import { Calculator } from "@/components/Calculator";
import { RULES } from "@/config/rules";

const NAV = [
  ["#ways", "Goal"],
  ["#numbers", "Numbers"],
  ["#rules", "Rules"],
  ["#checklist", "Checklist"],
  ["#sources", "Sources"],
];
const checked = new Intl.DateTimeFormat("en-CA", { dateStyle: "long", timeZone: "UTC" }).format(
  new Date(`${RULES.lastChecked}T00:00:00Z`),
);

export default function Home() {
  return (
    <>
      <header className="border-b border-line">
        <div className="wrap flex min-h-14 items-center justify-between gap-6 lg:min-h-18">
          <p className="flex items-center gap-2.5 text-xl tracking-tight">
            <svg viewBox="0 0 28 20" className="w-7 text-accent" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
              <path d="M2 18C4 6 9 2 14 2s10 4 12 16M9 18h10" />
            </svg>
            Stay or Lease
          </p>
          <nav aria-label="Page" className="hidden gap-7 lg:flex">
            {NAV.map(([href, label]) => (
              <a key={href} href={href} className="py-3 text-[15px] font-medium underline-offset-4 hover:underline">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main>
        <Calculator />
      </main>
      <footer id="sources" className="border-t border-line pt-12 pb-28 lg:pb-12">
        <div className="wrap grid gap-x-18 gap-y-8 lg:grid-cols-3">
          <div>
            <h3>Sources and rules last checked</h3>
            <p className="mt-2.5">
              {checked}. Licence fees are the City’s {RULES.feeYear} schedule and can change each January.
            </p>
            <ul className="mt-1">
              {Object.values(RULES.sources).map((s) => (
                <li key={s.url}>
                  <a href={s.url} className="inline-block py-2.5 underline underline-offset-4 hover:text-accent">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>How it’s worked out</h3>
            <p className="mt-2.5">
              Mortgage payments use Canadian semi-annual compounding. Maintenance is a yearly percent of the home’s
              value. The long-term tenant pays utilities and internet. Cap rate leaves out the mortgage. GST and income
              tax aren’t included.
            </p>
            <p className="mt-2.5">Your numbers stay in this browser. Nothing is sent to us.</p>
          </div>
          <div>
            <h3>This isn’t tax or legal advice</h3>
            <p className="mt-2.5">
              These are estimates from the numbers you enter. Confirm the rules with the City, Alberta and CRA, and talk
              to an accountant or lawyer before you buy or list.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
