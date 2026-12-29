"use client";

import { useEffect, useRef, useState } from "react";
import { calculate, parseForm, winnerOf } from "@/lib/calc";
import { money, roughMoney } from "@/lib/format";
import { setMotion } from "@/lib/motion";
import { useStore } from "@/lib/store";
import { BreakEvenChart } from "./BreakEvenChart";
import { Checklist } from "./Checklist";
import { GoalArch } from "./GoalArch";
import { GoalMoves } from "./GoalMoves";
import { Numbers } from "./Numbers";
import { StarterInputs } from "./StarterInputs";
import { StayRules } from "./StayRules";
import { Verdict } from "./Verdict";

export function Calculator() {
  const state = useStore();
  const inputs = parseForm(state.form);
  const result = calculate(inputs);
  const winner = winnerOf(result);
  const heroRef = useRef<HTMLDivElement>(null);
  const [heroGone, setHeroGone] = useState(false);

  useEffect(() => {
    const off = () => setMotion(false);
    const on = () => setMotion(true);
    addEventListener("keydown", off, true);
    addEventListener("pointerdown", on, true);
    const seen = new IntersectionObserver((entries) => {
      const latest = entries.at(-1);
      if (latest) setHeroGone(!latest.isIntersecting);
    });
    if (heroRef.current) seen.observe(heroRef.current);
    return () => {
      removeEventListener("keydown", off, true);
      removeEventListener("pointerdown", on, true);
      seen.disconnect();
    };
  }, []);

  const toGo = inputs.goal - result.advantage;
  const progress = inputs.goal ? Math.min(1, Math.max(0, result.advantage / inputs.goal)) : toGo <= 0 ? 1 : 0;

  return (
    <>
      <section className="py-7 lg:grid lg:min-h-[calc(100svh-73px)] lg:py-14">
        <div className="wrap split">
          <div className="flex flex-col">
            <div ref={heroRef}>
              <Verdict result={result} winner={winner} />
            </div>
            <GoalArch progress={progress} advantage={result.advantage} goal={inputs.goal} />
            <StarterInputs form={state.form} inputs={inputs} />
          </div>
          <BreakEvenChart inputs={inputs} result={result} />
        </div>
      </section>
      <GoalMoves state={state} inputs={inputs} result={result} />
      <Numbers form={state.form} inputs={inputs} result={result} />
      <StayRules inputs={inputs} result={result} />
      <Checklist inputs={inputs} done={state.done} />

      <div
        aria-hidden
        className={`fixed inset-x-0 bottom-0 z-10 flex justify-between gap-3 bg-ink px-5 pt-4 pb-[calc(16px+env(safe-area-inset-bottom))] text-[15px] font-medium whitespace-nowrap text-bg transition-transform duration-240 ease-out lg:hidden ${heroGone ? "" : "translate-y-full"}`}
      >
        <span className="absolute inset-x-0 top-0 h-1 origin-left bg-accent" style={{ transform: `scaleX(${progress})` }} />
        <span>
          {winner === "even"
            ? "About even"
            : `${winner === "short" ? "Short-term" : "Long-term"} +${roughMoney(Math.abs(result.advantage))} a year`}
        </span>
        <span>{toGo <= 0 ? "Goal reached" : `${money(toGo)} to go`}</span>
      </div>
    </>
  );
}
