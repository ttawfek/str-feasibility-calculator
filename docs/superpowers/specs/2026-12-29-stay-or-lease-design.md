# Stay or Lease: v1 design

Status: approved on 2026-12-29 (third clickable mockup, "playground").

## Why
Answer one question for one Calgary property: after Calgary costs and rules, does a short-term rental beat renting it long-term? For owners and buyers deciding before they list or purchase.

## Goals
- A plain verdict that updates live as inputs change, on desktop and phone.
- Fun to explore: set a goal, tap a move, see the gap close. A stress test balances the optimism.
- Every fee and rule in one file with its source link and the date it was checked.

## Not in v1
Database, accounts, paid data APIs, a custom domain, income tax estimates.

## Must never
- Show a number without the assumption behind it being findable on the page.
- Use streaks, pop-ups or nagging to hold attention.
- Hide that both options lose money when they do.

## Approaches considered
1. **One static page, math in the browser (chosen).** Instant updates, nothing to host or secure.
2. Server-side calculation. Adds delay to every keystroke for no benefit.
3. A step-by-step wizard. Hides the live trade-offs that make the tool useful.

## Page
1. **First screen:** verdict, goal arch, four stepper inputs (goal, nightly rate, rent, stay), and a draggable break-even chart with an occupancy slider.
2. **Ways to reach your goal:** saved setups as bars against the goal; "Improve it" and "Stress test it" moves showing their yearly effect before you tap; undo and start over.
3. **Income and costs:** tabbed inputs beside a live comparison table with cap rate and cash-on-cash return.
4. **Rules by length of stay:** levy (28), CRA (90), City (180); levy effect on price; GST note.
5. **Licence checklist**, CRA warning, non-primary pause note.
6. **Footer:** sources and date checked, how it is worked out, disclaimer.

Look: near-black and sky blue in dark mode, white and blue in light mode, Chivo, one accent. Motion only on press, tab changes, checkmarks, bars after a tap, and the verdict when the winner flips. None on keyboard use, dragging or typing.

## Calculation rules
- Mortgage: Canadian semi-annual compounding, monthly payments.
- Short-term revenue = nightly rate x 365 x occupancy. Cleaning = booked nights / average stay x cost.
- Furnishing is one-time: left out of yearly cash flow, shown as a payback time, counted in short-term cash-on-cash.
- Maintenance is a yearly percent of home value. The long-term tenant pays utilities and internet.
- Cap rate = income after operating costs, before mortgage / home value.
- Break-even occupancy = (long-term income + fixed short-term costs) / net income per booked night / 365.
- "Already own" asks for home value and cash invested so both returns can be worked out.

## Facts checked against the sources on 2026-12-29
- City fees match the brief. The City wording is two people per *room*; egress is required in rented rooms, with multi-storey apartment and condo buildings exempt.
- The levy also applies to cleaning and booking fees; the 28-day exemption needs the same person staying continuously.
- The City can pause new non-primary licences if rental vacancy falls below 2.5%. No pause is shown now.
- GST (added): CRA treats stays under one month at more than $20 a night as short-term accommodation; the small supplier threshold is $30,000 over four consecutive quarters.

## Builder's calls
Numbers, saved setups and checklist ticks are kept in the visitor's browser only.
