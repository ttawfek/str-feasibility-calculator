import { useEffect, useRef } from "react";
import type { Result, Winner } from "@/lib/calc";
import { roughMoney } from "@/lib/format";
import { motionOn } from "@/lib/motion";

export function Verdict({ result, winner }: { result: Result; winner: Winner }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const last = useRef(winner);

  useEffect(() => {
    if (last.current === winner) return;
    last.current = winner;
    if (motionOn())
      heading.current?.animate(
        [
          { opacity: 0.35, filter: "blur(2px)" },
          { opacity: 1, filter: "blur(0)" },
        ],
        { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
      );
  }, [winner]);

  const amount = roughMoney(Math.abs(result.advantage));
  const { strCash, ltrCash } = result;
  return (
    <>
      <p className="text-muted">Short-term or long-term rent for one Calgary property</p>
      <h1
        ref={heading}
        aria-live="polite"
        className="mt-3 text-[clamp(38px,4.3vw,62px)] leading-[1.02] tracking-[-0.04em] text-balance"
      >
        {winner === "even"
          ? "It’s about even"
          : winner === "short"
            ? `Short-term earns about ${amount} more a year`
            : `Long-term rent wins by about ${amount} a year`}
      </h1>
      <p className="mt-4.5 max-w-[44ch] text-lg">
        {strCash < 0 && ltrCash < 0
          ? "Neither one covers the mortgage and costs at these numbers. You would top it up either way."
          : strCash >= 0 && ltrCash >= 0
            ? "Both cover the mortgage and costs at these numbers."
            : `Only ${strCash >= 0 ? "short-term" : "long-term"} covers the mortgage and costs at these numbers.`}
      </p>
    </>
  );
}
