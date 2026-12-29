# Stay or Lease Implementation Plan

**Goal:** Ship the approved calculator as a static Next.js page.
**Architecture:** Pure TypeScript functions do the math; a small browser store holds state; client components render it. Rules live in one config file.
**Tech Stack:** Next.js 16 App Router, TypeScript, Tailwind 4, Vitest.
**Spec:** `docs/superpowers/specs/2026-12-29-stay-or-lease-design.md`

## Global constraints
- Every fee, rate, day limit and source URL comes from `src/config/rules.ts`.
- No network calls at runtime, no accounts, no database.
- Works at 360px wide; inputs 16px or larger; targets 44px or larger; keyboard usable; respects reduced motion.

## Review focus
- Blank or cleared inputs: treated as 0, never `NaN` on screen.
- Zero interest rate, zero amortization, down payment above price: sensible result or a message by the field.
- A nightly rate too low to ever match rent: "can't match", not a break-even over 100%.
- Corrupt or old browser storage: ignored, page loads with sample numbers.
- Zero cash invested or zero price: returns read "n/a".

## Tasks
- [x] 1. `src/config/rules.ts`: `RULES`
- [x] 2. `src/lib/calc.ts`: `parseForm(form): Inputs`, `calculate(inputs): Result`, `fieldNotes(inputs)`, tests first
- [x] 3. `src/lib/moves.ts`: `MOVES`, `nightsYouCanLose(a, b)`; `src/lib/checklist.ts`: `checklist(inputs)`; tests first
- [x] 4. `src/lib/store.ts`: `decode(raw)`, `useStore()`, actions with undo; tests first
- [x] 5. Components and styles, ported from the approved mockup
- [x] 6. Check desktop, tablet, phone, light, dark, keyboard, storage; production build
- [ ] 7. Push to GitHub, Vercel preview
