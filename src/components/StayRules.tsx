import { RULES } from "@/config/rules";
import type { Inputs, Result } from "@/lib/calc";
import { money, nightsWord } from "@/lib/format";

const { tourismLevy, craShortTermUnderDays: CRA, cityShortTermUpToDays: CITY, gst } = RULES;
const LEVY = tourismLevy.exemptFromDays;

/** The scale is stretched so all three limits are readable. */
function position(days: number): number {
  if (days <= LEVY) return (days / LEVY) * 25;
  if (days <= CRA) return 25 + ((days - LEVY) / (CRA - LEVY)) * 30;
  if (days <= CITY) return 55 + ((days - CRA) / (CITY - CRA)) * 35;
  return Math.min(97, 90 + ((days - CITY) / CITY) * 7);
}

export function StayRules({ inputs, result }: { inputs: Inputs; result: Result }) {
  const { stay, night } = inputs;
  const lanes = [
    { name: "Alberta tourism levy", limit: `Under ${LEVY} days`, days: LEVY, on: stay < LEVY },
    { name: "CRA licensing rule", limit: `Under ${CRA} days`, days: CRA, on: stay < CRA },
    { name: "City short-term licence", limit: `Up to ${CITY} days`, days: CITY, on: stay <= CITY },
  ];
  const held = night / (1 + tourismLevy.rate);
  const levyCost = (night - held) * result.nights * (1 - inputs.platform / 100);
  const overGst = result.revenue > gst.smallSupplierThreshold && stay < gst.underDays && night > gst.overPerNight;

  return (
    <section id="rules" className="bg-surface py-[clamp(64px,8vw,120px)]">
      <div className="wrap">
        <h2>Rules by length of stay</h2>
        <div className="mt-12">
          <p className="relative h-8.5 font-medium lg:ml-[250px]">
            <span className="whitespace-nowrap lg:absolute lg:-translate-x-1/2" style={{ left: `${position(stay)}%` }}>
              Your stay: {nightsWord(stay)}
            </span>
          </p>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 right-0 left-[250px] z-1 hidden lg:block" aria-hidden>
              <span className="absolute -inset-y-1.5 w-0.5 bg-ink ring-2 ring-surface" style={{ left: `${position(stay)}%` }} />
            </div>
            {lanes.map((l) => (
              <div
                key={l.name}
                className="grid items-center gap-x-5 gap-y-2.5 border-t border-line py-4 lg:grid-cols-[230px_minmax(0,1fr)]"
              >
                <p>
                  {l.name}
                  <span className="block text-muted">
                    {l.limit}. {l.on ? <strong className="font-medium text-accent">Applies</strong> : "Doesn’t apply"}
                  </span>
                </p>
                <div className="h-8 overflow-hidden rounded bg-bg" aria-hidden>
                  <div className={`h-full rounded ${l.on ? "bg-accent" : "bg-line"}`} style={{ width: `${position(l.days)}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="relative h-7.5 text-muted lg:ml-[250px]" aria-hidden>
            {lanes.map((l) => (
              <span key={l.days} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${position(l.days)}%` }}>
                {l.days} days
              </span>
            ))}
          </p>
        </div>
        <p className="mt-10 max-w-[62ch] text-xl tracking-tight">
          {stay >= LEVY
            ? `No tourism levy when the same guest stays ${LEVY} days or more in a row.`
            : `Guests pay the ${tourismLevy.rate * 100}% tourism levy on top, so your ${money(night)} night costs them ${money(night * (1 + tourismLevy.rate))}. The platform usually collects it. If you have to keep the total at ${money(night)}, your own rate drops to ${money(held)}, about ${money(levyCost)} less a year.`}
        </p>
        {overGst && (
          <p className="mt-5 max-w-[68ch]">
            <strong className="font-medium">You may have to register for GST.</strong> Short-term income of{" "}
            {money(result.revenue)} a year is over CRA’s {money(gst.smallSupplierThreshold)} limit, which counts any four quarters in a row.
            GST isn’t in these numbers, so ask an accountant.
          </p>
        )}
      </div>
    </section>
  );
}
