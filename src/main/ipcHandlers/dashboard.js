import { ipcMain } from 'electron'
import db from '../database'

ipcMain.handle('stats:getFamily', async (event, familyId) => {
  try {
    const stmt = db.prepare(`SELECT COUNT(*) AS count FROM residents WHERE family_id = ? `)
    const count = stmt.get(familyId)
    return { success: true, count }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('stats:votersInFamily', async (event, familyId) => {
  try {
    const stmt = db.prepare(`SELECT COUNT(*) AS count FROM residents WHERE voter = 1 AND family_id = ?`)
    const count = stmt.get(familyId)
    return { success: true, count }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// ---------------------------------------------------------------------------
// Dashboard summary: every figure on the Secretary dashboard comes from here.
// ---------------------------------------------------------------------------

// Blotter statuses that mean the case is finished.
const CLOSED_STATUSES = ['Settled/ Resolved', 'Dismissed/ Withdrawn']

// Monthly household income classes (PIDS, Albert et al. 2018), in pesos.
const INCOME_CLASSES = [
  { label: 'Poor', max: 10957 },
  { label: 'Low Income', max: 21914 },
  { label: 'Lower-Middle', max: 43828 },
  { label: 'Middle', max: 76669 },
  { label: 'Upper-Middle', max: 131484 },
  { label: 'Upper Income', max: 219140 },
  { label: 'Rich', max: Infinity }
]

const LIVELIHOOD_GROUPS = [
  { label: 'Farming', match: ['farming', 'farmer', 'agriculture'] },
  { label: 'Fishing', match: ['fishing', 'fisherman', 'fisherfolk'] },
  { label: 'Employed', match: ['employed', 'employment', 'skilled', 'ofw', 'government'] },
  { label: 'Business', match: ['business', 'self-employed', 'self employed', 'vendor'] },
  { label: 'Pension / Remittance', match: ['pension', 'retired', 'remittance'] }
]
const NOT_WORKING = ['none', 'unemployed', '']

function computeAge(dob, fallback) {
  if (dob) {
    const d = new Date(dob)
    if (!Number.isNaN(d.getTime())) {
      const now = new Date()
      let age = now.getFullYear() - d.getFullYear()
      const m = now.getMonth() - d.getMonth()
      if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--
      if (age >= 0 && age < 130) return age
    }
  }
  const n = Number(fallback)
  return Number.isFinite(n) && n >= 0 && fallback !== null && fallback !== '' ? n : null
}

// "Sitio Lasip", "lasip ", "3", "Purok 3" -> a stable key and a display name.
function normalizeSitio(raw, unitLabel) {
  let s = String(raw ?? '').trim()
  const prefix = new RegExp(`^(${unitLabel}|sitio|purok|zone)\\s*`, 'i')
  s = s.replace(prefix, '').trim()
  if (!s || /\[object/i.test(s)) return { key: '~unspecified', name: 'Unspecified' }
  const pretty = s.replace(/\b\w/g, (c) => c.toUpperCase())
  return { key: s.toLowerCase(), name: `${unitLabel} ${pretty}` }
}

function sortSitios(entries) {
  return entries.sort((a, b) => {
    if (a.key === '~unspecified') return 1
    if (b.key === '~unspecified') return -1
    const na = Number(a.key)
    const nb = Number(b.key)
    if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb
    return a.name.localeCompare(b.name)
  })
}

function buildSummary() {
  const unitLabel = (process.env.VITE_BARANGAY_UNIT || 'Sitio').trim()
  const one = (sql, ...p) => db.prepare(sql).get(...p)

  const residents = db
    .prepare(
      `SELECT resident_id, household_id, gender, dob, age, sitio, soi, income, voter, pwd, benefits,
              household_type, created_at
       FROM residents`
    )
    .all()

  // --- Headline numbers ---------------------------------------------------
  const totals = {
    residents: residents.length,
    households: one('SELECT COUNT(*) AS n FROM households').n,
    families: one('SELECT COUNT(*) AS n FROM families').n,
    newResidents30d: one(
      `SELECT COUNT(*) AS n FROM residents WHERE created_at >= datetime('now', '-30 days')`
    ).n,
    voters: residents.filter((r) => Number(r.voter) === 1).length,
    pwd: residents.filter((r) => Number(r.pwd) === 1).length,
    fourPs: residents.filter((r) => /4\s*p/i.test(r.benefits || '')).length,
    seniors: 0
  }

  const placeholders = CLOSED_STATUSES.map(() => '?').join(',')
  const blotters = {
    active: one(
      `SELECT COUNT(*) AS n FROM blotter WHERE IFNULL(case_status, '') NOT IN (${placeholders})`,
      ...CLOSED_STATUSES
    ).n,
    hearingsUpcoming: one(
      `SELECT COUNT(*) AS n FROM blotter
       WHERE hearing_datetime IS NOT NULL AND hearing_datetime != ''
         AND datetime(hearing_datetime) >= datetime('now', 'localtime')
         AND IFNULL(case_status, '') NOT IN (${placeholders})`,
      ...CLOSED_STATUSES
    ).n,
    regular: one(`SELECT COUNT(*) AS n FROM blotter WHERE blotter_type = 'Regular Blotter'`).n,
    vawc: one(`SELECT COUNT(*) AS n FROM blotter WHERE blotter_type = 'VAWC'`).n
  }

  const certificates = {
    thisMonth: one(
      `SELECT COUNT(*) AS n FROM certifications
       WHERE strftime('%Y-%m', created_at, 'localtime') = strftime('%Y-%m', 'now', 'localtime')`
    ).n,
    total: one('SELECT COUNT(*) AS n FROM certifications').n
  }

  const permits = {
    active: one(
      `SELECT COUNT(*) AS n FROM business_permit
       WHERE IFNULL(status, 'Active') = 'Active'
         AND (validity_date IS NULL OR validity_date = '' OR date(validity_date) >= date('now', 'localtime'))`
    ).n
  }

  // --- Gender -------------------------------------------------------------
  const gender = { Male: 0, Female: 0, Unspecified: 0 }
  for (const r of residents) {
    const g = String(r.gender || '').trim().toLowerCase()
    if (g === 'male' || g === 'm') gender.Male++
    else if (g === 'female' || g === 'f') gender.Female++
    else gender.Unspecified++
  }

  // --- Age groups ---------------------------------------------------------
  const ageGroups = [
    { label: 'Children (0-12)', count: 0 },
    { label: 'Youth (13-17)', count: 0 },
    { label: 'Adults (18-59)', count: 0 },
    { label: 'Seniors (60+)', count: 0 }
  ]
  let ageUnknown = 0
  for (const r of residents) {
    const age = computeAge(r.dob, r.age)
    if (age === null) ageUnknown++
    else if (age <= 12) ageGroups[0].count++
    else if (age <= 17) ageGroups[1].count++
    else if (age <= 59) ageGroups[2].count++
    else ageGroups[3].count++
  }
  totals.seniors = ageGroups[3].count

  // --- Population per sitio ------------------------------------------------
  const sitioMap = new Map()
  for (const r of residents) {
    const { key, name } = normalizeSitio(r.sitio, unitLabel)
    if (!sitioMap.has(key)) sitioMap.set(key, { key, name, count: 0 })
    sitioMap.get(key).count++
  }
  const population = sortSitios([...sitioMap.values()])

  // --- Households per sitio by tenure -------------------------------------
  const tenureGroups = ['Owned', 'Renting', 'Rent-Free', 'Informal Settler', 'Other / Not set']
  const tenureOf = (s) => {
    const v = String(s || '').toLowerCase()
    if (v.startsWith('owned') || v.includes('shared ownership')) return 'Owned'
    if (v.startsWith('renting')) return 'Renting'
    if (v.startsWith('rent-free') || v.startsWith('rent free')) return 'Rent-Free'
    if (v.includes('informal')) return 'Informal Settler'
    return 'Other / Not set'
  }
  const householdRows = db
    .prepare(
      `SELECT h.household_id, h.ownership_status, h.water_system_status, r.sitio
       FROM households h LEFT JOIN residents r ON r.resident_id = h.household_head_id`
    )
    .all()
  const tenureBySitio = new Map()
  const water = {}
  for (const h of householdRows) {
    const { key, name } = normalizeSitio(h.sitio, unitLabel)
    if (!tenureBySitio.has(key)) {
      tenureBySitio.set(key, { key, name, counts: Object.fromEntries(tenureGroups.map((g) => [g, 0])) })
    }
    tenureBySitio.get(key).counts[tenureOf(h.ownership_status)]++
    const w = (h.water_system_status || 'Not set').trim() || 'Not set'
    water[w] = (water[w] || 0) + 1
  }
  const householdTenure = {
    groups: tenureGroups,
    sitios: sortSitios([...tenureBySitio.values()])
  }

  // --- Livelihood (source of income) --------------------------------------
  const livelihood = Object.fromEntries(LIVELIHOOD_GROUPS.map((g) => [g.label, 0]))
  livelihood.Other = 0
  let notWorking = 0
  let livelihoodUnknown = 0
  for (const r of residents) {
    const soi = String(r.soi || '').trim().toLowerCase()
    if (r.soi === null || r.soi === undefined || soi === '') {
      livelihoodUnknown++
      continue
    }
    if (NOT_WORKING.includes(soi)) {
      notWorking++
      continue
    }
    const group = LIVELIHOOD_GROUPS.find((g) => g.match.some((m) => soi === m || soi.includes(m)))
    livelihood[group ? group.label : 'Other']++
  }

  // --- Household income classification ------------------------------------
  const incomeByHousehold = new Map()
  for (const r of residents) {
    if (!r.household_id) continue
    const amount = Number(String(r.income ?? '').replace(/[^0-9.]/g, ''))
    const entry = incomeByHousehold.get(r.household_id) || { total: 0, reported: false }
    if (Number.isFinite(amount) && String(r.income ?? '').trim() !== '') {
      entry.total += amount
      entry.reported = true
    }
    incomeByHousehold.set(r.household_id, entry)
  }
  const incomeClasses = INCOME_CLASSES.map((c) => ({ label: c.label, count: 0 }))
  let incomeUnknown = 0
  for (const { total, reported } of incomeByHousehold.values()) {
    if (!reported) {
      incomeUnknown++
      continue
    }
    const idx = INCOME_CLASSES.findIndex((c) => total < c.max)
    incomeClasses[idx].count++
  }

  // --- Recent activity (audit log) ----------------------------------------
  const recent = db
    .prepare(
      `SELECT l.log_id, TRIM(l.action_type) AS action_type, l.action_detail, l.timestamp,
              u.fullname, u.username
       FROM logs l LEFT JOIN users u ON u.user_id = l.user_id
       ORDER BY l.log_id DESC LIMIT 10`
    )
    .all()

  return {
    generatedAt: new Date().toISOString(),
    unitLabel,
    totals,
    blotters,
    certificates,
    permits,
    gender,
    ageGroups,
    ageUnknown,
    population,
    householdTenure,
    water,
    livelihood,
    notWorking,
    livelihoodUnknown,
    incomeClasses,
    incomeUnknown,
    recent
  }
}

ipcMain.handle('dashboard:summary', async () => {
  try {
    return { success: true, summary: buildSummary() }
  } catch (err) {
    console.error('Error building dashboard summary:', err)
    return { success: false, error: err.message }
  }
})
