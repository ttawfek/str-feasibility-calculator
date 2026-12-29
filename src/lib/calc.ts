import { RULES } from "@/config/rules";

/** Editable numbers are kept as the text the person typed, so a field can be cleared. */
export const SAMPLE_FORM = {
  goal: "5000",
  night: "220",
  rent: "2600",
  stay: "3.5",
  occ: "68",
  beds: "2",
  price: "575000",
  down: "115000",
  rate: "4.5",
  years: "25",
  value: "575000",
  equity: "115000",
  mortgage: "2550",
  cleaning: "110",
  platform: "15",
  utilities: "300",
  internet: "90",
  supplies: "75",
  furnishing: "14000",
  propertyTax: "3700",
  condoFees: "0",
  insurance: "1800",
  maintenance: "1",
  vacancy: "4",
  own: "buying" as "buying" | "owned",
  type: "house" as "house" | "condo",
  licence: "nonPrimary" as "nonPrimary" | "primary",
  application: "new" as "new" | "renewal",
};

export type Form = typeof SAMPLE_FORM;
export type ChoiceKey = "own" | "type" | "licence" | "application";
export type NumberKey = Exclude<keyof Form, ChoiceKey>;
export type Inputs = Record<NumberKey, number> & Pick<Form, ChoiceKey>;

export const CHOICES: { [K in ChoiceKey]: readonly Form[K][] } = {
  own: ["buying", "owned"],
  type: ["house", "condo"],
  licence: ["nonPrimary", "primary"],
  application: ["new", "renewal"],
};
export const NUMBER_KEYS = (Object.keys(SAMPLE_FORM) as (keyof Form)[]).filter(
  (k): k is NumberKey => !(k in CHOICES),
);
const PERCENT_KEYS: readonly NumberKey[] = ["occ", "platform", "vacancy"];

export function parseForm(form: Form): Inputs {
  const numbers = {} as Record<NumberKey, number>;
  for (const key of NUMBER_KEYS) {
    const n = Number.parseFloat(form[key]);
    const safe = Number.isFinite(n) ? Math.max(0, n) : 0;
    numbers[key] = PERCENT_KEYS.includes(key) ? Math.min(100, safe) : safe;
  }
  const { own, type, licence, application } = form;
  return { ...numbers, own, type, licence, application };
}

/** Canadian fixed-rate mortgages compound semi-annually. */
export function monthlyMortgage(loan: number, ratePercent: number, years: number): number {
  const months = years * 12;
  if (loan <= 0 || months <= 0) return 0;
  const r = (1 + ratePercent / 200) ** (1 / 6) - 1;
  return r === 0 ? loan / months : (loan * r) / (1 - (1 + r) ** -months);
}

/** What one booked night leaves after the platform fee and its share of a cleaning. */
export function netPerNight(x: Inputs): number {
  return x.night * (1 - x.platform / 100) - x.cleaning / Math.max(1, x.stay);
}

export function calculate(x: Inputs) {
  const buying = x.own === "buying";
  const homeValue = buying ? x.price : x.value;
  const cashInvested = buying ? x.down : x.equity;
  const mortgage = 12 * (buying ? monthlyMortgage(x.price - x.down, x.rate, x.years) : x.mortgage);
  const licenceFee = RULES.licenceFees[x.licence][x.application];
  const shared =
    x.propertyTax +
    x.insurance +
    (homeValue * x.maintenance) / 100 +
    (x.type === "condo" ? x.condoFees * 12 : 0);

  const nights = (365 * x.occ) / 100;
  const revenue = x.night * nights;
  const platformFee = (revenue * x.platform) / 100;
  const cleaning = (nights / Math.max(1, x.stay)) * x.cleaning;
  const household = 12 * (x.utilities + x.internet + x.supplies);
  const fixed = household + licenceFee;
  const rentIncome = x.rent * 12 * (1 - x.vacancy / 100);

  const strNoi = revenue - platformFee - cleaning - fixed - shared;
  const ltrNoi = rentIncome - shared;
  const strCash = strNoi - mortgage;
  const ltrCash = ltrNoi - mortgage;
  const perNight = netPerNight(x);
  const breakEven = perNight > 0 ? (rentIncome + fixed) / perNight / 365 : Infinity;
  const ratio = (a: number, b: number) => (b > 0 ? a / b : null);

  return {
    nights,
    revenue,
    platformFee,
    cleaning,
    household,
    licenceFee,
    shared,
    mortgage,
    rentIncome,
    strCash,
    ltrCash,
    /** How much more a year short-term makes than long-term. */
    advantage: strCash - ltrCash,
    /** Share of the year (0 to 1) that must be booked, or null if a full calendar isn't enough. */
    breakEven: breakEven <= 1 ? breakEven : null,
    /** Short-term cash flow with an empty calendar and with a full one, for the chart. */
    strCashEmpty: -fixed - shared - mortgage,
    strCashFull: -fixed - shared - mortgage + perNight * 365,
    strCapRate: ratio(strNoi, homeValue),
    ltrCapRate: ratio(ltrNoi, homeValue),
    strCashOnCash: ratio(strCash, cashInvested + x.furnishing),
    ltrCashOnCash: ratio(ltrCash, cashInvested),
  };
}
export type Result = ReturnType<typeof calculate>;

export type Winner = "short" | "long" | "even";
export function winnerOf(r: Result): Winner {
  return Math.abs(r.advantage) < 250 ? "even" : r.advantage > 0 ? "short" : "long";
}

/** Plain messages for inputs that would make the answer misleading. */
export function fieldNotes(x: Inputs): Partial<Record<NumberKey, string>> {
  const notes: Partial<Record<NumberKey, string>> = {};
  if (x.own === "buying") {
    if (x.down > x.price) notes.down = "This is more than the purchase price, so no mortgage is counted.";
    else if (x.price > x.down && x.years === 0) notes.years = "Enter the years, or the mortgage is counted as $0.";
  }
  if (x.stay < 1) notes.stay = "Counted as one night, the shortest stay.";
  else if (x.stay > RULES.cityShortTermUpToDays)
    notes.stay = `Over ${RULES.cityShortTermUpToDays} days isn’t a short-term rental under City rules.`;
  return notes;
}
