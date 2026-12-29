# Stay or Lease

Does a short-term rental beat a long-term tenant for one Calgary property, after City fees, costs and local rules?

A static Next.js page. All the math runs in the browser. No accounts, database or paid data.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # calculator, moves, storage
npm run typecheck && npm run lint && npm run build
```

## Updating fees each January

Everything lives in [`src/config/rules.ts`](src/config/rules.ts). Check each link under `sources`, update the numbers, then change `feeYear` and `lastChecked`.

## Where things are

| Path | What |
|---|---|
| `src/config/rules.ts` | Fees, levy, day limits, source links |
| `src/lib/calc.ts` | The calculator |
| `src/lib/moves.ts` | "Improve it" and "Stress test it" |
| `src/lib/store.ts` | Page state, undo, browser storage |
| `src/components/` | The interface |
| `docs/superpowers/` | Design doc and plan |

Estimates only. Not tax or legal advice.
