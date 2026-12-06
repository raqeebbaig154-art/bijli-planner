import { useEffect, useState } from 'react'
import { bill, nextCliff, savings, totalUnits, monthlyUnits, calibrate, fmt } from './logic'

const PRESETS = [
  ['Ceiling fan', 75, 10], ['LED bulb', 10, 6], ['Refrigerator', 150, 10], ['AC 1.5 ton', 1400, 8],
  ['TV', 100, 4], ['Iron', 1000, 0.5], ['Washing machine', 500, 1], ['Water motor', 750, 1],
]
const START = [
  { id: 1, name: 'Ceiling fan', watts: 75, qty: 3, hours: 10 },
  { id: 2, name: 'Refrigerator', watts: 150, qty: 1, hours: 10 },
  { id: 3, name: 'LED bulb', watts: 10, qty: 6, hours: 6 },
]

function useLocalStorage(key, initial) {
  const [v, setV] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial } catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* blocked */ } }, [key, v])
  return [v, setV]
}

const Bolt = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z" fill="var(--accent)" /></svg>
)

function Gauge({ units, edge, left }) {
  const R = 74, C = 2 * Math.PI * R
  const pct = edge ? Math.min(units / edge, 1) : 1
  const color = !edge || left > 50 ? 'var(--pos)' : left > 20 ? 'var(--accent)' : 'var(--neg)'
  return (
    <svg className="gauge" viewBox="0 0 180 180" role="img" aria-label={`${units} units`}>
      <circle cx="90" cy="90" r={R} className="track" />
      <circle cx="90" cy="90" r={R} className="arc" stroke={color} strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 90 90)" />
      <text x="90" y="92" textAnchor="middle" className="g-num">{units}</text>
      <text x="90" y="114" textAnchor="middle" className="g-sub">{edge ? `of ${edge} units` : 'units / month'}</text>
    </svg>
  )
}

function Chart({ units, isProtected, factor }) {
  const W = 600, H = 200, MAX = 700, top = 1.1 * bill(MAX, false).energy * factor
  const x = (u) => 30 + (u / MAX) * (W - 40)
  const y = (r) => H - 20 - (r / top) * (H - 40)
  const pts = []
  for (let u = 1; u <= MAX; u++) pts.push(`${x(u)},${y(bill(u, isProtected).energy * factor)}`)
  const u0 = Math.min(units, MAX), cx = x(u0), cy = y(bill(u0, isProtected).energy * factor)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Bill against units used">
      <defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity=".35" /><stop offset="1" stopColor="var(--accent)" stopOpacity="0" /></linearGradient></defs>
      <polygon points={`${x(1)},${H - 20} ${pts.join(' ')} ${x(MAX)},${H - 20}`} fill="url(#fill)" />
      <polyline points={pts.join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2.5" />
      {[100, 200, 300, 400, 500, 600, 700].map((u) => <text key={u} x={x(u)} y={H - 4} fontSize="11" fill="var(--mute)" textAnchor="middle">{u}</text>)}
      <line x1={cx} x2={cx} y1={10} y2={H - 20} stroke="var(--neg)" strokeDasharray="4" />
      <circle cx={cx} cy={cy} r="6" fill="var(--neg)" />
    </svg>
  )
}

export default function App() {
  const [list, setList] = useLocalStorage('bijli-list', START)
  const [isProtected, setProtected] = useLocalStorage('bijli-protected', false)
  const [last, setLast] = useLocalStorage('bijli-last', { units: '', amount: '', prot: false })

  const factor = calibrate(+last.units, +last.amount, !!last.prot)
  const units = totalUnits(list)
  const { rate, energy } = bill(units, isProtected)
  const cliff = nextCliff(units, isProtected)
  const tips = savings(list, isProtected, factor).slice(0, 3)
  const edit = (id, k, v) => setList(list.map((a) => (a.id === id ? { ...a, [k]: k === 'name' ? v : Math.max(+v, 0) } : a)))
  const add = ([name, watts, hours]) => setList([...list, { id: Date.now(), name, watts, qty: 1, hours }])

  return (
    <main>
      <header>
        <div className="brand"><Bolt /><span>BIJLI PLANNER</span></div>
        <h1>Know your bill <em>before</em> it arrives.</h1>
        <p>One extra unit can reprice every unit you use. See exactly where you stand against your slab limit.</p>
      </header>

      <div className="layout">
        <div className="col">
          <section className="card" style={{ '--d': '0.05s' }}>
            <h2><span>01</span> Your appliances</h2>
            {list.map((a) => {
              const u = monthlyUnits(a)
              return (
                <div key={a.id} className="app">
                  <input value={a.name} onChange={(e) => edit(a.id, 'name', e.target.value)} aria-label="Name" />
                  <label>Watts<input type="number" value={a.watts} onChange={(e) => edit(a.id, 'watts', e.target.value)} /></label>
                  <label>Qty<input type="number" value={a.qty} onChange={(e) => edit(a.id, 'qty', e.target.value)} /></label>
                  <label>Hrs/day<input type="number" value={a.hours} onChange={(e) => edit(a.id, 'hours', e.target.value)} /></label>
                  <button className="x" onClick={() => setList(list.filter((z) => z.id !== a.id))} aria-label={`Remove ${a.name}`}>×</button>
                  <div className="share"><i style={{ width: `${(u / (units || 1)) * 100}%` }} /><span className="num">{Math.round(u)} units/month</span></div>
                </div>
              )
            })}
            <div className="chips">{PRESETS.map((p) => <button key={p[0]} className="chip" onClick={() => add(p)}>+ {p[0]}</button>)}</div>
            <small>Watts and hours are typical values. Edit them to match your home.</small>
          </section>

          <section className="card" style={{ '--d': '0.15s' }}>
            <h2><span>02</span> Match your real bill <em>optional</em></h2>
            <p className="mute">Real bills add fixed charges, fuel adjustments and taxes. Enter your last bill to adjust the estimate.</p>
            <div className="row">
              <input type="number" placeholder="Units on last bill" value={last.units} onChange={(e) => setLast({ ...last, units: e.target.value })} />
              <input type="number" placeholder="Amount paid (Rs)" value={last.amount} onChange={(e) => setLast({ ...last, amount: e.target.value })} />
            </div>
            <label className="switch"><input type="checkbox" checked={!!last.prot} onChange={(e) => setLast({ ...last, prot: e.target.checked })} /> That bill used protected rates</label>
            <small>Estimate only, not an official bill. Rates were checked in Dec 2026 and live in <code>src/tariff.js</code>.</small>
          </section>
        </div>

        <div className="col sticky">
          <section className="card meter" style={{ '--d': '0.1s' }}>
            <Gauge units={units} edge={cliff?.edge} left={cliff?.left} />
            <div className="bill">
              <span className="mute">Predicted monthly bill</span>
              <b className="num">{fmt(energy * factor)}</b>
              <span className="mute">Rs {rate} per unit on every unit{factor !== 1 && ', adjusted to your last bill'}</span>
            </div>
            <label className="switch"><input type="checkbox" checked={isProtected} onChange={(e) => setProtected(e.target.checked)} /> Protected consumer (200 units or less for 6 months)</label>
            {cliff && (
              <div className={cliff.left <= 20 ? 'note warn' : 'note ok'}>
                {cliff.left} units left before the {cliff.edge} unit limit. Crossing it adds <b className="num">{fmt(cliff.jump * factor)}</b> for one extra unit.
              </div>
            )}
          </section>

          <section className="card" style={{ '--d': '0.2s' }}>
            <h2><span>03</span> Bill against units</h2>
            <Chart units={units} isProtected={isProtected} factor={factor} />
            <small>Red dot is you. The steep jumps are slab limits.</small>
          </section>

          <section className="card" style={{ '--d': '0.25s' }}>
            <h2><span>04</span> Biggest savings</h2>
            {tips.length === 0 ? <p className="mute">Add appliances to see tips.</p> : tips.map((t) => (
              <div key={t.name} className="tip"><span>Use <b>{t.name}</b> 1 hour less per day</span><b className="num pos">−{fmt(t.rupees)}</b></div>
            ))}
          </section>
        </div>
      </div>
    </main>
  )
}
