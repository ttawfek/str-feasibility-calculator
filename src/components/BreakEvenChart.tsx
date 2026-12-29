import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Inputs, Result } from "@/lib/calc";
import { money, wholePercent } from "@/lib/format";
import { setMotion } from "@/lib/motion";
import { edit, update } from "@/lib/store";

const EDGE = 6;
const LABEL_ROOM = 165;
const setOccupancy = (percent: number) => update((s) => edit(s, { occ: String(percent) }));

export function BreakEvenChart({ inputs, result }: { inputs: Inputs; result: Result }) {
  const occ = inputs.occ / 100;
  const { breakEven, nights } = result;
  return (
    <div className="flex flex-col rounded-lg bg-surface p-[clamp(16px,2vw,28px)]">
      <div className="flex items-baseline justify-between gap-4">
        <h3>
          <label htmlFor="occ">Nights booked</label>
        </h3>
        <output htmlFor="occ" className="text-[28px] leading-none tracking-tight text-accent">
          {wholePercent(occ)}
        </output>
      </div>
      <Plot occ={occ} result={result} />
      <input
        id="occ"
        className="occupancy"
        type="range"
        min={0}
        max={100}
        value={Math.round(inputs.occ)}
        aria-valuetext={`${wholePercent(occ)} booked`}
        style={{ "--fill": `calc(12px + ${occ} * (100% - 24px))` } as CSSProperties}
        onChange={(e) => {
          setMotion(false);
          setOccupancy(Number(e.target.value));
        }}
      />
      <p>
        {breakEven === null
          ? "At this nightly rate, short-term can’t match the long-term rent even when fully booked."
          : `Short-term needs about ${Math.round(breakEven * 365)} booked nights a year to match your long-term rent. You’re planning on ${Math.round(nights)}.`}
      </p>
    </div>
  );
}

function Plot({ occ, result }: { occ: number; result: Result }) {
  const svg = useRef<SVGSVGElement>(null);
  const pointer = useRef<number | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const drag = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const at = (e.clientX - box.left - EDGE) / (box.width - 2 * EDGE);
    setMotion(false);
    setOccupancy(Math.round(Math.min(1, Math.max(0, at)) * 100));
  };
  const release = (e: PointerEvent) => {
    if (e.pointerId === pointer.current) pointer.current = null;
  };

  const { breakEven, ltrCash, strCash } = result;
  return (
    <svg
      ref={svg}
      role="img"
      aria-label={`Yearly cash flow by nights booked. Short-term ${money(strCash)} at ${wholePercent(occ)} booked, long-term ${money(ltrCash)}.${breakEven === null ? "" : ` They match at ${wholePercent(breakEven)}.`}`}
      className="plot mt-2 block h-[300px] w-full flex-none cursor-grab touch-pan-y select-none active:cursor-grabbing lg:h-[clamp(290px,46vh,440px)] lg:flex-1"
      onPointerDown={(e) => {
        if (pointer.current !== null || e.button !== 0) return;
        pointer.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag(e);
      }}
      onPointerMove={(e) => {
        if (e.pointerId === pointer.current) drag(e);
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      {size && size.w > 0 && <Lines {...size} occ={occ} result={result} />}
    </svg>
  );
}

function Lines({ w, h, occ, result }: { w: number; h: number; occ: number; result: Result }) {
  const { breakEven, ltrCash, strCash, strCashEmpty, strCashFull } = result;
  const left = EDGE;
  const right = w - EDGE;
  const top = 34;
  const bottom = h - 50;
  const low = Math.min(strCashEmpty, strCashFull, ltrCash);
  const span = Math.max(strCashEmpty, strCashFull, ltrCash) - low || 1;
  const x = (share: number) => left + share * (right - left);
  const y = (cash: number) => bottom - ((cash - low) / span) * (bottom - top);

  const px = x(occ);
  const py = y(strCash);
  const ly = y(ltrCash);
  // The short-term label goes above its line when ahead and below when behind, clear of the other label.
  const ahead = strCash >= ltrCash;
  const fits = ahead ? px - 14 - LABEL_ROOM >= left : px + 14 + LABEL_ROOM <= right;
  const label = ahead
    ? { x: fits ? px - 14 : left, y: Math.max(16, py - 16), textAnchor: fits ? "end" : "start" }
    : { x: fits ? px + 14 : right, y: Math.min(bottom - 6, py + (fits ? 24 : 34)), textAnchor: fits ? "start" : "end" };
  const rentLabelLeft = breakEven === null || breakEven > 0.4;

  return (
    <>
      {breakEven !== null && (
        <>
          <path d={`M${x(breakEven)} ${ly}L${right} ${y(strCashFull)}V${ly}Z`} fill="var(--wash)" />
          <path d={`M${x(breakEven)} ${ly}V${bottom + 4}`} stroke="var(--ink)" strokeDasharray="3 4" />
        </>
      )}
      <path d={`M${left} ${bottom + 4}H${right}`} stroke="var(--line)" />
      <path d={`M${left} ${ly}H${right}`} stroke="var(--ink)" strokeWidth="2" />
      <path d={`M${left} ${y(strCashEmpty)}L${right} ${y(strCashFull)}`} stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
      {[0, 0.25, 0.5, 0.75, 1].map((s) => (
        <text key={s} x={x(s)} y={bottom + 22} textAnchor={s === 0 ? "start" : s === 1 ? "end" : "middle"}>
          {s * 100}%
        </text>
      ))}
      {breakEven !== null && (
        <>
          <circle cx={x(breakEven)} cy={ly} r="5" fill="var(--surface)" stroke="var(--ink)" strokeWidth="2" />
          <text className="plot-ink" x={Math.min(right - 60, Math.max(left + 60, x(breakEven)))} y={bottom + 44} textAnchor="middle">
            Break-even {wholePercent(breakEven)}
          </text>
        </>
      )}
      <text className="plot-ink" x={rentLabelLeft ? left : right} y={ly + 22} textAnchor={rentLabelLeft ? "start" : "end"}>
        Long-term {money(ltrCash)}
      </text>
      <circle className="plot-dot" cx={px} cy={py} r="9" fill="var(--accent)" stroke="var(--surface)" strokeWidth="3" />
      <text className="plot-accent" x={label.x} y={label.y} textAnchor={label.textAnchor as "start" | "end"}>
        Short-term {money(strCash)}
      </text>
    </>
  );
}
