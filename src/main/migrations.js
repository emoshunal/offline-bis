/**
 * Schema hardening and data repair.
 *
 * Everything here is idempotent: it inspects the live schema and only acts when
 * something actually needs changing, so it is safe to run on every launch.
 *
 * Background
 * ----------
 * The original schema declared these foreign keys:
 *
 *   households.household_head_id -> residents(resident_id)  ON DELETE CASCADE
 *   families.family_head_id      -> residents(resident_id)  ON DELETE CASCADE
 *   residents.household_id       -> households(household_id) ON DELETE CASCADE
 *   residents.family_id          -> families(family_id)      ON DELETE CASCADE
 *
 * That is a cascade loop: deleting one household head would delete the
 * household, which would in turn delete *every resident in it*. It never fired
 * only because SQLite leaves `PRAGMA foreign_keys` OFF by default, which also
 * meant no referential integrity was enforced at all.
 *
 * A person is not owned by a household record, so the head references become
 * ON DELETE SET NULL. Only `families.household_id` keeps CASCADE: a family
 * cannot exist without its household.
 */

const log = (...a) => console.log('[migration]', ...a)

/** Column definition SQL for one column, taken from the live table. */
function columnDef(col) {
  let sql = `"${col.name}" ${col.type || 'TEXT'}`
  if (col.pk) sql += ' PRIMARY KEY'
  // AUTOINCREMENT (only valid on INTEGER PRIMARY KEY) is appended by the caller.
  if (col.notnull) sql += ' NOT NULL'
  if (col.dflt_value !== null && col.dflt_value !== undefined) sql += ` DEFAULT ${defaultClause(col.dflt_value)}`
  return sql
}

/**
 * SQLite's pragma returns a function-call default such as `datetime('now')`
 * without its surrounding parentheses, but a CREATE TABLE needs expression
 * defaults parenthesised. Literals (numbers, quoted strings, NULL, the
 * CURRENT_* keywords) are passed through unchanged.
 */
function defaultClause(value) {
  const d = String(value).trim()
  const isLiteral = /^(-?\d+(\.\d+)?|'(?:[^']|'')*'|NULL|TRUE|FALSE|CURRENT_(?:TIME|DATE|TIMESTAMP))$/i.test(d)
  if (isLiteral) return d
  return `(${d.replace(/^\((.*)\)$/s, '$1')})`
}

/**
 * Rebuild a table with new foreign-key clauses, preserving every existing
 * column, its type, default and data. Follows SQLite's documented procedure.
 */
function rebuildTable(db, table, foreignKeys, { autoincrement = true } = {}) {
  const cols = db.pragma(`table_info("${table}")`)
  if (!cols.length) return false

  const defs = cols.map((c) => {
    let sql = columnDef(c)
    if (c.pk && /INTEGER/i.test(c.type) && autoincrement) sql += ' AUTOINCREMENT'
    return sql
  })
  const names = cols.map((c) => `"${c.name}"`).join(', ')
  const tmp = `${table}__migrating`

  db.exec(`DROP TABLE IF EXISTS "${tmp}"`)
  db.exec(`CREATE TABLE "${tmp}" (\n  ${[...defs, ...foreignKeys].join(',\n  ')}\n)`)
  db.exec(`INSERT INTO "${tmp}" (${names}) SELECT ${names} FROM "${table}"`)

  const before = db.prepare(`SELECT COUNT(*) AS n FROM "${table}"`).get().n
  const after = db.prepare(`SELECT COUNT(*) AS n FROM "${tmp}"`).get().n
  if (before !== after) throw new Error(`${table}: copied ${after} of ${before} rows, aborting`)

  db.exec(`DROP TABLE "${table}"`)
  db.exec(`ALTER TABLE "${tmp}" RENAME TO "${table}"`)
  log(`rebuilt ${table} (${after} rows) with safe foreign keys`)
  return true
}

/**
 * True when the foreign-key clause for `column` still declares ON DELETE
 * CASCADE. The table SQL is split on each FOREIGN KEY so the column name
 * (which sits inside parentheses) is matched within its own clause only.
 */
function needsFkFix(db, table, column) {
  const row = db.prepare(`SELECT sql FROM sqlite_master WHERE type='table' AND name=?`).get(table)
  if (!row?.sql) return false
  const columnRef = new RegExp(`\\(\\s*${column}\\s*\\)`, 'i')
  return row.sql
    .split(/FOREIGN\s+KEY/i)
    .some((clause) => columnRef.test(clause) && /ON\s+DELETE\s+CASCADE/i.test(clause))
}

function fixForeignKeys(db) {
  const needs =
    needsFkFix(db, 'households', 'household_head_id') ||
    needsFkFix(db, 'families', 'family_head_id') ||
    needsFkFix(db, 'residents', 'household_id')
  if (!needs) return false

  log('fixing unsafe ON DELETE CASCADE chain between residents / households / families')

  // Foreign keys must be off while tables are swapped.
  db.pragma('foreign_keys = OFF')
  const run = db.transaction(() => {
    rebuildTable(db, 'households', [
      'FOREIGN KEY (household_head_id) REFERENCES residents(resident_id) ON DELETE SET NULL'
    ])
    rebuildTable(db, 'families', [
      'FOREIGN KEY (household_id) REFERENCES households(household_id) ON DELETE CASCADE',
      'FOREIGN KEY (family_head_id) REFERENCES residents(resident_id) ON DELETE SET NULL'
    ])
    rebuildTable(db, 'residents', [
      'FOREIGN KEY (household_id) REFERENCES households(household_id) ON DELETE SET NULL',
      'FOREIGN KEY (family_id) REFERENCES families(family_id) ON DELETE SET NULL'
    ])
  })
  run()

  const violations = db.pragma('foreign_key_check')
  if (violations.length) {
    log('WARNING: foreign key violations found after rebuild:', violations.slice(0, 5))
  }
  return true
}

/** Indexes on the columns actually used for joins and filters. */
function addIndexes(db) {
  const statements = [
    'CREATE INDEX IF NOT EXISTS idx_residents_household ON residents(household_id)',
    'CREATE INDEX IF NOT EXISTS idx_residents_family ON residents(family_id)',
    'CREATE INDEX IF NOT EXISTS idx_residents_last_name ON residents(last_name)',
    'CREATE INDEX IF NOT EXISTS idx_residents_sitio ON residents(sitio)',
    'CREATE INDEX IF NOT EXISTS idx_households_head ON households(household_head_id)',
    'CREATE INDEX IF NOT EXISTS idx_families_household ON families(household_id)',
    'CREATE INDEX IF NOT EXISTS idx_families_head ON families(family_head_id)',
    'CREATE INDEX IF NOT EXISTS idx_certifications_resident ON certifications(resident_id)',
    'CREATE INDEX IF NOT EXISTS idx_certifications_type ON certifications(certification_type)',
    'CREATE INDEX IF NOT EXISTS idx_blotter_type ON blotter(blotter_type)',
    'CREATE INDEX IF NOT EXISTS idx_blotter_status ON blotter(case_status)',
    'CREATE INDEX IF NOT EXISTS idx_action_taken_blotter ON action_taken(blotter_id)',
    'CREATE INDEX IF NOT EXISTS idx_logs_user ON logs(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON logs(timestamp)',
    'CREATE INDEX IF NOT EXISTS idx_pets_owner ON pets(owner_resident_id)',
    'CREATE INDEX IF NOT EXISTS idx_pet_vax_pet ON pet_vaccinations(pet_id)',
    'CREATE INDEX IF NOT EXISTS idx_collections_date ON treasury_collections(date)',
    'CREATE INDEX IF NOT EXISTS idx_disbursements_date ON treasury_disbursements(date)'
  ]
  for (const sql of statements) {
    try {
      db.exec(sql)
    } catch (err) {
      // A table may not exist yet on a brand-new database; that is fine.
      if (!/no such table/i.test(err.message)) throw err
    }
  }
}

/**
 * Certificates keep a snapshot of the holder's name so a reissued or deleted
 * resident does not leave a blank row in the issued-documents register.
 */
function tableExists(db, name) {
  return !!db.prepare(`SELECT 1 FROM sqlite_master WHERE type='table' AND name=?`).get(name)
}

function addCertificateNameSnapshot(db) {
  if (!tableExists(db, 'certifications') || !tableExists(db, 'residents')) return
  const cols = db.pragma('table_info(certifications)').map((c) => c.name)
  if (!cols.includes('resident_name')) {
    db.exec('ALTER TABLE certifications ADD COLUMN resident_name TEXT')
    log('added certifications.resident_name snapshot column')
  }
  // Backfill from the live resident record where one still exists.
  db.exec(`
    UPDATE certifications
       SET resident_name = (
         SELECT TRIM(r.first_name || ' ' || IFNULL(NULLIF(r.middle_name,'') || ' ', '') || r.last_name)
         FROM residents r WHERE r.resident_id = certifications.resident_id)
     WHERE (resident_name IS NULL OR resident_name = '')
       AND EXISTS (SELECT 1 FROM residents r WHERE r.resident_id = certifications.resident_id)`)

  // Certificates whose resident record is gone keep a clear placeholder.
  const orphans = db
    .prepare(
      `UPDATE certifications SET resident_name = '(resident record deleted)'
        WHERE (resident_name IS NULL OR resident_name = '')
          AND NOT EXISTS (SELECT 1 FROM residents r WHERE r.resident_id = certifications.resident_id)`
    )
    .run()
  if (orphans.changes) log(`labelled ${orphans.changes} certificate(s) whose resident was deleted`)
}

/** Repairs values that earlier versions of the app wrote incorrectly. */
function repairData(db) {
  if (!tableExists(db, 'residents')) return
  // "Sitio [object Object]" came from an old registration form that stringified
  // an object instead of the chosen unit name.
  const sitio = db
    .prepare(`UPDATE residents SET sitio = NULL WHERE sitio LIKE '%[object Object]%'`)
    .run()
  if (sitio.changes) log(`cleared ${sitio.changes} resident sitio value(s) written as "[object Object]"`)

  // Trim stray whitespace that breaks grouping and search.
  db.exec(`UPDATE residents SET sitio = TRIM(sitio) WHERE sitio IS NOT NULL AND sitio != TRIM(sitio)`)
  db.exec(`UPDATE residents SET first_name = TRIM(first_name) WHERE first_name != TRIM(first_name)`)
  db.exec(`UPDATE residents SET last_name = TRIM(last_name) WHERE last_name != TRIM(last_name)`)

  // An empty string and NULL should not be two different "no value" states.
  for (const col of ['middle_name', 'suffix', 'gender', 'sitio', 'phone', 'soi']) {
    db.exec(`UPDATE residents SET ${col} = NULL WHERE TRIM(IFNULL(${col},'')) = ''`)
  }
}

/** Counts of things a user should know about but that code must not invent. */
export function dataQualityReport(db) {
  const one = (sql) => db.prepare(sql).get().n
  return {
    residentsWithoutGender: one(`SELECT COUNT(*) AS n FROM residents WHERE gender IS NULL`),
    residentsWithoutSitio: one(`SELECT COUNT(*) AS n FROM residents WHERE sitio IS NULL`),
    residentsWithoutBirthDate: one(`SELECT COUNT(*) AS n FROM residents WHERE dob IS NULL OR dob = ''`),
    residentsWithoutIncome: one(`SELECT COUNT(*) AS n FROM residents WHERE income IS NULL OR income = ''`),
    householdsWithoutHead: one(`SELECT COUNT(*) AS n FROM households WHERE household_head_id IS NULL`),
    certificatesWithDeletedResident: one(
      `SELECT COUNT(*) AS n FROM certifications c
        WHERE NOT EXISTS (SELECT 1 FROM residents r WHERE r.resident_id = c.resident_id)`
    )
  }
}

export function runMigrations(db) {
  // Write-ahead logging survives power loss better and keeps reads fast while
  // a write is in progress - both matter for an offline desktop app.
  try {
    db.pragma('journal_mode = WAL')
  } catch (err) {
    log('could not enable WAL:', err.message)
  }
  db.pragma('busy_timeout = 5000')

  fixForeignKeys(db)
  addCertificateNameSnapshot(db)
  addIndexes(db)
  repairData(db)

  // Safe to enforce now that the cascade chain is gone.
  db.pragma('foreign_keys = ON')

  const bad = db.pragma('foreign_key_check')
  if (bad.length) log('WARNING: unresolved foreign key violations:', bad.slice(0, 5))
}
