import { MONTHS } from '../../../composables/useTreasury'

const pad = (n) => String(n).padStart(2, '0')
const lastDay = (y, m) => new Date(y, m, 0).getDate() // m is 1-12

/** period: 'year' | 'q1'..'q4' | 'm1'..'m12' */
export function periodRange(period, year) {
  if (period?.startsWith('q')) {
    const q = Number(period.slice(1))
    const m1 = (q - 1) * 3 + 1
    const m3 = m1 + 2
    return {
      from: `${year}-${pad(m1)}-01`,
      to: `${year}-${pad(m3)}-${lastDay(year, m3)}`,
      label: `Quarter ${q} (${MONTHS[m1 - 1]}–${MONTHS[m3 - 1]}) ${year}`
    }
  }
  if (period?.startsWith('m')) {
    const m = Number(period.slice(1))
    return { from: `${year}-${pad(m)}-01`, to: `${year}-${pad(m)}-${lastDay(year, m)}`, label: `${MONTHS[m - 1]} ${year}` }
  }
  return { from: `${year}-01-01`, to: `${year}-12-31`, label: `Calendar Year ${year}` }
}
