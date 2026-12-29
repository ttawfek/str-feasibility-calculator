import { RULES } from "@/config/rules";
import { netPerNight, type Inputs } from "./calc";
import { price } from "./format";

export type Move = {
  title: string;
  apply: (x: Inputs) => Partial<Inputs>;
  note: (before: Inputs, after: Inputs) => string;
};
export type Mode = "improve" | "stress";
const cents = (n: number) => Math.round(n * 100) / 100;

/** Booked nights a price rise can cost before it stops paying off. */
export function nightsYouCanLose(before: Inputs, after: Inputs): number {
  const a = netPerNight(before);
  const b = netPerNight(after);
  return a > 0 && b > 0 ? Math.floor(((365 * before.occ) / 100) * (1 - a / b)) : 0;
}

export const MOVES: Record<Mode, Move[]> = {
  improve: [
    {
      title: "Charge $15 more a night",
      apply: (x) => ({ night: cents(x.night + 15) }),
      note: (a, b) => `Worth it unless you lose more than ${nightsYouCanLose(a, b)} booked nights a year.`,
    },
    {
      title: "Book about two more nights a month",
      apply: (x) => ({ occ: Math.min(100, x.occ + 7) }),
      note: (a, b) => `Takes you from ${a.occ}% to ${b.occ}% booked.`,
    },
    {
      title: "Host guests one night longer",
      apply: (x) => ({ stay: cents(x.stay + 1) }),
      note: (_, b) => `Fewer cleanings at a ${b.stay}-night average.`,
    },
    {
      title: "Trim $20 off each cleaning",
      apply: (x) => ({ cleaning: Math.max(0, cents(x.cleaning - 20)) }),
      note: (a, b) => `From ${price(a.cleaning)} to ${price(b.cleaning)} a stay.`,
    },
  ],
  stress: [
    {
      title: "Lose about two nights a month",
      apply: (x) => ({ occ: Math.max(0, x.occ - 7) }),
      note: (a, b) => `Drops you from ${a.occ}% to ${b.occ}% booked.`,
    },
    {
      title: "Drop your rate by $15 a night",
      apply: (x) => ({ night: Math.max(0, cents(x.night - 15)) }),
      note: (a, b) => `From ${price(a.night)} to ${price(b.night)}, to stay competitive.`,
    },
    {
      title: "Guests won’t pay the tourism levy",
      apply: (x) =>
        x.stay >= RULES.tourismLevy.exemptFromDays ? {} : { night: cents(x.night / (1 + RULES.tourismLevy.rate)) },
      note: (_, b) => `You lower your rate to $${Math.round(b.night)} so their total stays the same.`,
    },
    {
      title: "Cleaning goes up $20 a stay",
      apply: (x) => ({ cleaning: cents(x.cleaning + 20) }),
      note: (a, b) => `From ${price(a.cleaning)} to ${price(b.cleaning)} a stay.`,
    },
  ],
};
