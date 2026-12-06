import { test, expect } from 'vitest'
import { bill, nextCliff, savings, totalUnits, calibrate } from './logic'

test('units from appliances', () => {
  expect(totalUnits([{ watts: 1000, qty: 1, hours: 1 }])).toBe(30)
})
test('protected customers pay the cheap rate up to 200 units', () => {
  expect(bill(200, true).energy).toBeCloseTo(200 * 13.01)
})
test('one unit over 200 loses protection and reprices every unit', () => {
  expect(bill(201, true).energy).toBeCloseTo(201 * 33.1)
  expect(nextCliff(200, true).jump).toBeGreaterThan(4000)
})
test('slab edge info', () => {
  expect(nextCliff(180, false)).toMatchObject({ left: 20, edge: 200 })
})
test('savings are sorted, biggest first', () => {
  const s = savings([{ name: 'AC', watts: 1400, qty: 1, hours: 8 }, { name: 'Fan', watts: 75, qty: 2, hours: 12 }], false)
  expect(s[0].name).toBe('AC')
})
test('calibration factor', () => {
  expect(calibrate(100, 2244 * 1.2, false)).toBeCloseTo(1.2)
})
