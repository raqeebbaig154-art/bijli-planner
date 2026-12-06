# Bijli Planner

Electricity bill predictor for Pakistan. Add your appliances and see your monthly units, your estimated bill and how close you are to the next slab.

## The problem
Residential bills use slab rates, and every unit is billed at the rate of the slab you land in. One extra unit over a limit (for example 200 for protected consumers) can add thousands of rupees. Most people only find out when the bill arrives.

## Features
- Appliance list with presets, units and bill predicted live
- Warning when you are close to the next slab, with the exact extra cost
- Bill against units chart (SVG) showing the slab jumps
- Biggest savings: which appliance to cut by one hour a day
- Match your real bill: adjusts for fixed charges, FCA and taxes
- Saves in the browser, mobile friendly, dark mode

## Tech
React 18, Vite, plain CSS, Vitest. Tariff data is in `src/tariff.js`, bill logic with tests in `src/logic.js`. Custom `useLocalStorage` hook, hand drawn SVG chart.

## Disclaimer
Estimate only. Rates change, so check your DISCO bill and update `src/tariff.js`.

## Run
```
npm install
npm run dev
npm test
```
