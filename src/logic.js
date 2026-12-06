import { SLABS, PROTECTED_LIMIT } from './tariff'

export const fmt = (n) => 'Rs ' + Math.round(n).toLocaleString('en-PK')
export const monthlyUnits = (a, days = 30) => (a.watts * a.qty * a.hours * days) / 1000

export const totalUnits = (list) => Math.round(list.reduce((t, a) => t + monthlyUnits(a), 0))

// Pakistan bills ALL units at the rate of the slab you land in (not step by step).
export function bill(units, isProtected) {
  const slab = SLABS.find((s) => units <= s.upto)
  const rate = isProtected && units <= PROTECTED_LIMIT ? slab.protectedRate : slab.rate
  return { rate, energy: units * rate, slab }
}

// How far is the next slab, and how much extra does crossing it cost?
export function nextCliff(units, isProtected) {
  const edge = SLABS.map((s) => s.upto).find((u) => u >= units && u !== Infinity)
  if (edge === undefined) return null
  return { left: edge - units, edge, jump: bill(edge + 1, isProtected).energy - bill(edge, isProtected).energy }
}

// Biggest savings from cutting one hour a day per appliance
export function savings(list, isProtected, factor = 1) {
  const units = totalUnits(list)
  const now = bill(units, isProtected).energy
  return list
    .filter((a) => a.hours >= 1)
    .map((a) => {
      const less = Math.round(units - (a.watts * a.qty * 30) / 1000)
      return { name: a.name, units: units - less, rupees: (now - bill(Math.max(less, 0), isProtected).energy) * factor }
    })
    .sort((x, y) => y.rupees - x.rupees)
}

// Real bills add fixed charges, FCA and taxes. Compare your last bill with our base estimate.
export const calibrate = (units, amount, isProtected) => {
  const base = bill(units, isProtected).energy
  return units > 0 && amount > 0 ? amount / base : 1
}
