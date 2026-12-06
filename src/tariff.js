// Base energy rates in Rs per unit (kWh), residential, checked Dec 2026 from NEPRA based news.
// Rates change often. Check your DISCO bill and edit this file when they do.
export const SLABS = [
  { upto: 100, protectedRate: 10.54, rate: 22.44 },
  { upto: 200, protectedRate: 13.01, rate: 28.91 },
  { upto: 300, rate: 33.1 },
  { upto: 400, rate: 37.99 },
  { upto: 500, rate: 40.22 },
  { upto: Infinity, rate: 47.69 }, // top rate, used for everything above 500 units
]
export const PROTECTED_LIMIT = 200
