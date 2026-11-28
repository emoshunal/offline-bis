import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'
import bcrypt from 'bcryptjs'
import fs from 'fs'
import { runMigrations } from './migrations'

const dataDir = app.getPath('userData')
fs.mkdirSync(dataDir, { recursive: true })
const dbPath = path.join(dataDir, 'barangay-bued.db')
const db = new Database(dbPath)

db.prepare(
  `
    CREATE TABLE IF NOT EXISTS residents (
        resident_id INTEGER PRIMARY KEY AUTOINCREMENT,
        household_id INTEGER,
        family_id INTEGER,
        first_name TEXT,
        last_name TEXT,
        middle_name TEXT,
        suffix TEXT,
        age INTEGER,
        dob TEXT,
        gender TEXT,
        pob TEXT,
        citizenship TEXT,
        marital_status TEXT,
        pwd INTEGER,
        voter  INTEGER,
        residency_status TEXT,
        residency_status_other TEXT,
        resident_since TEXT,
        house_no_st TEXT,
        sitio TEXT,
        phone TEXT,
        soi TEXT,
        income INTEGER,
        household_type TEXT,
        family_type TEXT,
        relationship_to_household_head TEXT,
        relationship_to_family_head TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        added_by_user_id INTEGER,
        tags TEXT,
        water_system_status TEXT,
        vaccination_status TEXT,
        benefits TEXT,
        FOREIGN KEY (household_id) REFERENCES households(household_id) ON DELETE SET NULL,
        FOREIGN KEY (family_id) REFERENCES families(family_id) ON DELETE SET NULL
    )
    `
).run()

db.prepare(
  `
        CREATE TABLE IF NOT EXISTS households(
        household_id INTEGER PRIMARY KEY AUTOINCREMENT,
        household_head_id INTEGER,
        housing_type TEXT,
        ownership_status TEXT,
        water_system_status TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (household_head_id) REFERENCES residents(resident_id) ON DELETE SET NULL
        )    
    `
).run()

db.prepare(
  `
        CREATE TABLE IF NOT EXISTS families(
        family_id INTEGER PRIMARY KEY AUTOINCREMENT,
        household_id INTEGER,
        family_head_id INTEGER,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (household_id) REFERENCES households(household_id) ON DELETE CASCADE,
        FOREIGN KEY (family_head_id) REFERENCES residents(resident_id) ON DELETE SET NULL
        )`
).run()

db.prepare(
  `
        CREATE TABLE IF NOT EXISTS certifications(
        certification_id INTEGER PRIMARY KEY AUTOINCREMENT,
        resident_id INTEGER,
        control_number TEXT,
        certification_type TEXT,
        purpose TEXT,
        date_issued TEXT,

        issued_by_user_id INTEGER,
        created_at TEXT DEFAULT (datetime('now'))
        )
        `
).run()
db.prepare(
  `
CREATE TABLE IF NOT EXISTS business_permit (
  business_permit_id INTEGER PRIMARY KEY AUTOINCREMENT,
  permit_no TEXT UNIQUE,
  business_name TEXT,
  owner_name TEXT,
  business_address TEXT,
  business_type TEXT,
  nature_of_business TEXT,
  date_issued TEXT,
  validity_date TEXT,
  status TEXT DEFAULT 'Active',
  remarks TEXT,
  created_by_user_id INTEGER,
  created_at TEXT DEFAULT (datetime('now'))
)`
).run()

db.prepare(
  `
      CREATE TABLE IF NOT EXISTS blotter (
      blotter_id INTEGER PRIMARY KEY AUTOINCREMENT,
      blotter_case_no TEXT UNIQUE,
      blotter_type TEXT,
      complainants TEXT,
      respondents TEXT,
      incident_datetime TEXT, 
      hearing_datetime TEXT,
      location TEXT,
      description TEXT,
      case_status TEXT,
      created_at TEXT DEFAULT (datetime('now'))

        )`
).run()

db.prepare(
  `CREATE TABLE IF NOT EXISTS action_taken(
    action_taken_id INTEGER PRIMARY KEY AUTOINCREMENT,
    description TEXT,
    blotter_id INTEGER,
    oic TEXT,
    date_taken TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (blotter_id) REFERENCES blotter(blotter_id) ON DELETE CASCADE
  )`
).run()

db.prepare(
  `
        CREATE TABLE IF NOT EXISTS users(
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT,
        password TEXT,
        password_token TEXT,
        user_role TEXT,
        status INTEGER DEFAULT 1,
        fullname TEXT,
        created_at TEXT DEFAULT (datetime('now'))
        )    
    `
).run()
// Each migration runs on its own so one "duplicate column" error
// does not prevent the remaining columns from being added.
function addColumnIfMissing(table, column, type) {
  const exists = db
    .prepare(`PRAGMA table_info(${table})`)
    .all()
    .some((c) => c.name === column)
  if (!exists) db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`).run()
}

addColumnIfMissing('residents', 'water_system_status', 'TEXT')
addColumnIfMissing('residents', 'vaccination_status', 'TEXT')
addColumnIfMissing('residents', 'benefits', 'TEXT')
addColumnIfMissing('residents', 'tags', 'TEXT')
addColumnIfMissing('residents', 'residency_status_other', 'TEXT')
addColumnIfMissing('households', 'water_system_status', 'TEXT')
addColumnIfMissing('blotter', 'created_by_user_id', 'INTEGER')
addColumnIfMissing('blotter', 'nature_of_complaint', 'TEXT')
addColumnIfMissing('blotter', 'mediation_agreement', 'TEXT')
addColumnIfMissing('blotter', 'conciliation_agreement', 'TEXT')
addColumnIfMissing('blotter', 'arbitration_award', 'TEXT')
addColumnIfMissing('blotter', 'witnesses', 'TEXT')
addColumnIfMissing('users', 'status', 'INTEGER DEFAULT 1')
addColumnIfMissing('users', 'fullname', 'TEXT')
// try {
//     db.prepare(`ALTER TABLE users ADD COLUMN status INTEGER DEFAULT 0`).run();
//     db.prepare(`ALTER TABLE users ADD COLUMN fullname TEXT`).run();
//     db.prepare(`ALTER TABLE residents ADD COLUMN tags TEXT`).run();
//     db.prepare(`ALTER TABLE residents ADD COLUMN residency_status_other TEXT`).run();
// } catch (err) {
//     if (!/duplicate column/i.test(err.message)) {
//         throw err;
//     }
// }

db.prepare(
  `
        CREATE TABLE IF NOT EXISTS logs(
        log_id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT DEFAULT (datetime('now')),
        action_type TEXT,
        action_detail TEXT,
        related_id INTEGER,
        user_id INTEGER
       )
    `
).run()

db.prepare(
  `CREATE TABLE IF NOT EXISTS barangay_unit(
    barangay_unit_id INTEGER PRIMARY KEY AUTOINCREMENT,
    unit_name TEXT,
    timestamp TEXT DEFAULT(datetime('now'))
  )`
).run()

// Fresh install: create a default administrator so someone can log in.
// Username: admin / Password: barangay  (change it after first login)
const userCount = db.prepare('SELECT COUNT(*) AS n FROM users').get().n
if (userCount === 0) {
  db.prepare(
    `INSERT INTO users (username, password, user_role, status, fullname) VALUES (?, ?, 'Admin', 1, ?)`
  ).run('admin', bcrypt.hashSync('barangay', 8), 'System Administrator')
}

// Schema hardening, index creation and data repair. Idempotent.
runMigrations(db)

export default db
