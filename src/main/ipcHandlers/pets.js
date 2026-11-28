import { ipcMain } from 'electron'
import db from '../database'
import { addLog } from './logs'

db.exec(`
  CREATE TABLE IF NOT EXISTS pets (
    pet_id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration_no TEXT UNIQUE,
    name TEXT NOT NULL,
    species TEXT NOT NULL,              -- Dog | Cat | Livestock | Poultry | Other
    breed TEXT,
    sex TEXT,
    birth_date TEXT,
    color TEXT,
    markings TEXT,
    weight REAL,
    sterilized INTEGER DEFAULT 0,
    photo TEXT,                         -- small data URL (resized in the renderer)
    owner_resident_id INTEGER,
    owner_name TEXT NOT NULL,
    owner_contact TEXT,
    owner_address TEXT,
    status TEXT NOT NULL DEFAULT 'Active', -- Active | Deceased | Transferred | Missing
    remarks TEXT,
    created_by_user_id INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS pet_vaccinations (
    vaccination_id INTEGER PRIMARY KEY AUTOINCREMENT,
    pet_id INTEGER NOT NULL,
    vaccine TEXT NOT NULL,               -- e.g. Anti-Rabies
    date_given TEXT NOT NULL,
    next_due TEXT,
    administered_by TEXT,
    remarks TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (pet_id) REFERENCES pets(pet_id) ON DELETE CASCADE
  );
`)

// Rabies vaccination status (RA 9482): vaccinated if the latest anti-rabies shot
// is still valid (next_due in the future, or given within the last 12 months).
const STATUS_SQL = `
  CASE
    WHEN rv.last_date IS NULL THEN 'Not vaccinated'
    WHEN IFNULL(rv.next_due, date(rv.last_date, '+1 year')) >= date('now', 'localtime') THEN 'Vaccinated'
    ELSE 'Vaccination due'
  END`

const LIST_SQL = `
  SELECT p.*, rv.last_date AS last_rabies_date, IFNULL(rv.next_due, date(rv.last_date, '+1 year')) AS rabies_next_due,
         ${STATUS_SQL} AS vaccination_status,
         (SELECT COUNT(*) FROM pet_vaccinations v WHERE v.pet_id = p.pet_id) AS vaccination_count
  FROM pets p
  LEFT JOIN (
    SELECT v.pet_id, v.date_given AS last_date, v.next_due
    FROM pet_vaccinations v
    WHERE v.vaccine LIKE '%rabies%'
      AND v.vaccination_id = (
        SELECT v2.vaccination_id FROM pet_vaccinations v2
        WHERE v2.pet_id = v.pet_id AND v2.vaccine LIKE '%rabies%'
        ORDER BY v2.date_given DESC, v2.vaccination_id DESC LIMIT 1)
  ) rv ON rv.pet_id = p.pet_id`

const COLS = [
  'name', 'species', 'breed', 'sex', 'birth_date', 'color', 'markings', 'weight', 'sterilized', 'photo',
  'owner_resident_id', 'owner_name', 'owner_contact', 'owner_address', 'status', 'remarks'
]

const ok = (extra = {}) => ({ success: true, ...extra })
const fail = (err) => ({ success: false, error: typeof err === 'string' ? err : err.message })

function clean(row) {
  const out = {}
  for (const c of COLS) {
    if (!(c in row)) continue
    let v = row[c]
    if (typeof v === 'string') v = v.trim()
    if (v === '' || v === undefined) v = null
    if (c === 'weight' || c === 'owner_resident_id') v = v === null ? null : Number(v) || null
    if (c === 'sterilized') v = v ? 1 : 0
    if (c === 'name' && v) v = v.toUpperCase()
    out[c] = v
  }
  return out
}

function nextRegistrationNo() {
  const year = new Date().getFullYear()
  const last = db
    .prepare(`SELECT registration_no FROM pets WHERE registration_no LIKE ? ORDER BY pet_id DESC LIMIT 1`)
    .get(`BRGY-PET-${year}-%`)
  const n = last ? parseInt(last.registration_no.split('-').pop(), 10) + 1 : 1
  return `BRGY-PET-${year}-${String(n).padStart(4, '0')}`
}

function getPet(where, value) {
  const pet = db.prepare(`${LIST_SQL} WHERE ${where} = ?`).get(value)
  if (!pet) return null
  pet.vaccinations = db
    .prepare('SELECT * FROM pet_vaccinations WHERE pet_id = ? ORDER BY date_given DESC, vaccination_id DESC')
    .all(pet.pet_id)
  return pet
}

ipcMain.handle('pets:list', async () => {
  try {
    // Photos are left out of the list to keep it light; the list shows a thumbnail flag only.
    const rows = db
      .prepare(`SELECT * FROM (${LIST_SQL}) ORDER BY created_at DESC, pet_id DESC`)
      .all()
      .map((r) => ({ ...r, has_photo: !!r.photo, photo: undefined }))
    return ok({ pets: rows })
  } catch (err) {
    console.error('pets:list', err)
    return fail(err)
  }
})

ipcMain.handle('pets:photos', async (event, ids) => {
  try {
    if (!Array.isArray(ids) || !ids.length) return ok({ photos: {} })
    const rows = db
      .prepare(`SELECT pet_id, photo FROM pets WHERE photo IS NOT NULL AND pet_id IN (${ids.map(() => '?').join(',')})`)
      .all(...ids)
    return ok({ photos: Object.fromEntries(rows.map((r) => [r.pet_id, r.photo])) })
  } catch (err) {
    return fail(err)
  }
})

ipcMain.handle('pets:get', async (event, idOrRegNo) => {
  try {
    const key = String(idOrRegNo || '').trim()
    const pet = /^\d+$/.test(key) ? getPet('p.pet_id', Number(key)) : getPet('p.registration_no', key.toUpperCase())
    if (!pet) return fail(`No animal found for "${key}"`)
    return ok({ pet })
  } catch (err) {
    return fail(err)
  }
})

ipcMain.handle('pets:save', async (event, row, userId) => {
  try {
    const data = clean(row || {})
    if (!data.name) return fail('Animal name is required')
    if (!data.species) return fail('Species is required')
    if (!data.owner_name) return fail("Owner's name is required")
    if (data.weight !== null && data.weight !== undefined && data.weight < 0) return fail('Weight cannot be negative')
    if (data.photo && data.photo.length > 400 * 1024) return fail('Photo is too large')

    const id = row.pet_id
    if (id) {
      const cols = Object.keys(data)
      db.prepare(
        `UPDATE pets SET ${cols.map((c) => `${c} = @${c}`).join(', ')}, updated_at = datetime('now') WHERE pet_id = @__id`
      ).run({ ...data, __id: id })
      addLog('PET_UPDATE', `Updated animal record ${data.name}`, id, userId)
      return ok({ pet_id: id })
    }
    data.registration_no = nextRegistrationNo()
    data.status = data.status || 'Active'
    data.created_by_user_id = userId || null
    const cols = Object.keys(data)
    const info = db
      .prepare(`INSERT INTO pets (${cols.join(', ')}) VALUES (${cols.map((c) => '@' + c).join(', ')})`)
      .run(data)
    addLog('PET_REGISTER', `Registered ${data.species.toLowerCase()} ${data.name} (${data.registration_no}) owned by ${data.owner_name}`, info.lastInsertRowid, userId)
    return ok({ pet_id: info.lastInsertRowid, registration_no: data.registration_no })
  } catch (err) {
    console.error('pets:save', err)
    return fail(err)
  }
})

ipcMain.handle('pets:delete', async (event, id, userId) => {
  try {
    const pet = db.prepare('SELECT name, registration_no FROM pets WHERE pet_id = ?').get(id)
    if (!pet) return fail('Animal not found')
    db.transaction(() => {
      db.prepare('DELETE FROM pet_vaccinations WHERE pet_id = ?').run(id)
      db.prepare('DELETE FROM pets WHERE pet_id = ?').run(id)
    })()
    addLog('PET_DELETE', `Deleted animal record ${pet.name} (${pet.registration_no})`, id, userId)
    return ok()
  } catch (err) {
    return fail(err)
  }
})

ipcMain.handle('pets:addVaccination', async (event, v, userId) => {
  try {
    if (!v?.pet_id) return fail('Animal is required')
    if (!v.vaccine?.trim()) return fail('Vaccine is required')
    if (!v.date_given) return fail('Date given is required')
    if (v.next_due && v.next_due < v.date_given) return fail('Next due date must be after the date given')
    const info = db
      .prepare(
        `INSERT INTO pet_vaccinations (pet_id, vaccine, date_given, next_due, administered_by, remarks)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(v.pet_id, v.vaccine.trim(), v.date_given, v.next_due || null, v.administered_by || null, v.remarks || null)
    const pet = db.prepare('SELECT name FROM pets WHERE pet_id = ?').get(v.pet_id)
    addLog('PET_VACCINATION', `${v.vaccine} given to ${pet?.name} on ${v.date_given}`, v.pet_id, userId)
    return ok({ vaccination_id: info.lastInsertRowid })
  } catch (err) {
    return fail(err)
  }
})

ipcMain.handle('pets:deleteVaccination', async (event, vaccinationId, userId) => {
  try {
    db.prepare('DELETE FROM pet_vaccinations WHERE vaccination_id = ?').run(vaccinationId)
    addLog('PET_VACCINATION', `Removed vaccination record #${vaccinationId}`, vaccinationId, userId)
    return ok()
  } catch (err) {
    return fail(err)
  }
})
