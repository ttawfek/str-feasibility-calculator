/**
 * Every fee, rate, day limit and source used on the site.
 * City licence fees change each January: update the numbers, `feeYear` and `lastChecked` together.
 */
export const RULES = {
  lastChecked: "2026-12-29",
  feeYear: 2026,
  /** CAD totals. Each already includes `fireFee`. */
  licenceFees: {
    nonPrimary: { new: 627, renewal: 377 },
    primary: { new: 289, renewal: 248 },
  },
  fireFee: 117,
  /** Applies to bookings made after March 31, 2026, including cleaning and booking fees. */
  tourismLevy: { rate: 0.06, exemptFromDays: 28 },
  /** Expenses are denied for unlicensed days when stays are under this many days. */
  craShortTermUnderDays: 90,
  cityShortTermUpToDays: 180,
  guestsPerBedroom: 2,
  liabilityInsurance: 2_000_000,
  /** The City may pause new non-primary licences below this rental vacancy rate (%). */
  pauseBelowVacancy: 2.5,
  /** Stays under one month at more than `overPerNight` count; threshold is over four quarters. */
  gst: { smallSupplierThreshold: 30_000, underDays: 30, overPerNight: 20 },
  sources: {
    fees: {
      label: "City licence fees",
      url: "https://www.calgary.ca/content/dam/www/pda/pd/documents/fees/business-licence-fee-schedule.pdf",
    },
    cityRules: {
      label: "City operating rules",
      url: "https://www.calgary.ca/for-business/licences/short-term-rentals/rules-and-regulations.html",
    },
    levy: { label: "Alberta tourism levy", url: "https://www.alberta.ca/tourism-levy" },
    cra: {
      label: "CRA expense rules",
      url: "https://www.canada.ca/en/revenue-agency/news/newsroom/tax-tips/tax-tips-2025/changes-rules-eligible-deductions-short-term-rental-income.html",
    },
    gst: {
      label: "CRA GST registration",
      url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/when-register-charge.html",
    },
  },
} as const;
