import { useEffect, useRef } from "react";
import { money } from "@/lib/format";
import { motionOn } from "@/lib/motion";

const ARCH = "M10 120C70 -30 330 -30 390 120";

export function GoalArch({ progress, advantage, goal }: { progress: number; advantage: number; goal: number }) {
  const reached = progress >= 1;
  const line = useRef<SVGPathElement>(null);
  const was = useRef(reached);

  useEffect(() => {
    if (reached && !was.current && motionOn())
      line.current?.animate([{ strokeWidth: "9px" }, { strokeWidth: "16px", offset: 0.35 }, { strokeWidth: "9px" }], {
        duration: 500,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)",
      });
    was.current = reached;
  }, [reached]);

  const big = reached ? "Goal reached" : `${money(goal - advantage)} to go`;
  const small = reached ? `${money(advantage)} a year more than rent` : `Goal: ${money(goal)} a year more than rent`;
  return (
    <svg viewBox="0 0 400 128" role="img" aria-label={`${big}. ${small}`} className="mt-5 max-h-[150px] w-full overflow-visible">
      <path d={`${ARCH}Z`} fill="var(--wash)" className="transition-opacity duration-300" style={{ opacity: reached ? 1 : 0 }} />
      <g fill="none" strokeWidth="9" strokeLinecap="round">
        <path d={ARCH} stroke="var(--line)" />
        <path
          ref={line}
          d={ARCH}
          className="arch-fill"
          stroke="var(--accent)"
          pathLength={100}
          strokeDasharray="100 200"
          style={{ strokeDashoffset: 100 - progress * 100, opacity: progress > 0.004 ? 1 : 0 }}
        />
      </g>
      <g textAnchor="middle">
        <text x="200" y="84" fontSize="30" letterSpacing="-0.9" fill={reached ? "var(--accent)" : "var(--ink)"}>
          {big}
        </text>
        <text x="200" y="110" fontSize="15" fill="var(--muted)">
          {small}
        </text>
      </g>
    </svg>
  );
}
