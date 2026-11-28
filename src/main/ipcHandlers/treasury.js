import { ipcMain, dialog, BrowserWindow, app } from 'electron'
import path from 'path'
import db from '../database'
import { addLog } from './logs'

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------
db.exec(`
  CREATE TABLE IF NOT EXISTS treasury_collections (
    collection_id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    or_number TEXT,
    payer TEXT NOT NULL,
    category TEXT NOT NULL,
    stream TEXT NOT NULL DEFAULT 'general',      -- general | household | permit
    household_id INTEGER,
    amount REAL NOT NULL DEFAULT 0,
    remarks TEXT,
    voided INTEGER NOT NULL DEFAULT 0,
    void_reason TEXT,
    created_by_user_id INTEGER,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS treasury_permit_fees (
    permit_fee_id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_permit_id INTEGER,
    date TEXT NOT NULL,
    due_date TEXT,
    business_name TEXT NOT NULL,
    owner TEXT,
    business_type TEXT,
    amount REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Pending',      -- Pending | Paid | Waived
    collection_id INTEGER,
    remarks TEXT,
    created_by_user_id INTEGER,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS treasury_expense_categories (
    category_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS treasury_disbursements (
    disbursement_id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    voucher_no TEXT UNIQUE,
    payee TEXT NOT NULL,
    purpose TEXT,
    category TEXT,
    appropriation_id INTEGER,
    amount REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Pending',      -- Pending | Approved | Paid | Cancelled
    remarks TEXT,
    created_by_user_id INTEGER,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS treasury_annual_budgets (
    budget_id INTEGER PRIMARY KEY AUTOINCREMENT,
    year INTEGER NOT NULL UNIQUE,
    amount REAL NOT NULL DEFAULT 0,
    approved_date TEXT,
    status TEXT NOT NULL DEFAULT 'Pending',      -- Pending | Approved
    remarks TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS treasury_appropriations (
    appropriation_id INTEGER PRIMARY KEY AUTOINCREMENT,
    year INTEGER NOT NULL,
    department TEXT NOT NULL,
    purpose TEXT,
    amount REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Active',       -- Active | Closed
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS treasury_assets (
    asset_id INTEGER PRIMARY KEY AUTOINCREMENT,
    property_no TEXT,
    name TEXT NOT NULL,
    category TEXT,
    condition TEXT,
    location TEXT,
    date_acquired TEXT,
    value REAL DEFAULT 0,
    remarks TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS treasury_asset_assignments (
    assignment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER NOT NULL,
    assigned_to TEXT NOT NULL,
    role TEXT,
    date_assigned TEXT,
    date_returned TEXT,
    condition TEXT,
    remarks TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS treasury_maintenance (
    maintenance_id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    service_type TEXT,
    provider TEXT,
    cost REAL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Scheduled',    -- Scheduled | Pending | Completed
    remarks TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS treasury_inventory (
    item_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT,
    quantity REAL NOT NULL DEFAULT 0,
    unit TEXT,
    reorder_level REAL DEFAULT 0,
    unit_cost REAL DEFAULT 0,
    supplier TEXT,
    date_acquired TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS treasury_settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS treasury_monthly_reports (
    year INTEGER NOT NULL,
    month INTEGER NOT NULL,           -- 1-12
    remarks TEXT,
    status TEXT NOT NULL DEFAULT 'Draft',
    updated_at TEXT DEFAULT (datetime('now')),
    PRIMARY KEY (year, month)
  );
`)

// Starter expense categories (only on an empty table).
if (db.prepare('SELECT COUNT(*) AS n FROM treasury_expense_categories').get().n === 0) {
  const ins = db.prepare('INSERT INTO treasury_expense_categories (name, description) VALUES (?, ?)')
  ;[
    ['Personal Services', 'Honoraria and salaries of officials and staff'],
    ['Supplies', 'Office and barangay supplies'],
    ['Utilities', 'Electricity, water, internet, telephone'],
    ['Repairs & Maintenance', 'Upkeep of facilities, vehicles and equipment'],
    ['Programs & Activities', 'Community programs, events and projects'],
    ['Capital Outlay', 'Purchase of equipment and infrastructure'],
    ['Others', 'Miscellaneous expenses']
  ].forEach(([n, d]) => ins.run(n, d))
}

// ---------------------------------------------------------------------------
// Generic CRUD
// ---------------------------------------------------------------------------
const NUMERIC = new Set([
  'amount', 'value', 'cost', 'quantity', 'reorder_level', 'unit_cost', 'year',
  'household_id', 'business_permit_id', 'appropriation_id', 'asset_id', 'active'
])

const ENTITIES = {
  collections: {
    table: 'treasury_collections',
    pk: 'collection_id',
    label: 'collection',
    cols: ['date', 'or_number', 'payer', 'category', 'stream', 'household_id', 'amount', 'remarks'],
    required: ['date', 'payer', 'category', 'amount'],
    softDelete: true,
    list: `
      SELECT c.*, h.household_id AS hh_id,
        (SELECT r.first_name || ' ' || r.last_name FROM residents r WHERE r.resident_id = h.household_head_id) AS household_head,
        u.fullname AS collected_by
      FROM treasury_collections c
      LEFT JOIN households h ON h.household_id = c.household_id
      LEFT JOIN users u ON u.user_id = c.created_by_user_id
      ORDER BY c.date DESC, c.collection_id DESC`
  },
  permitFees: {
    table: 'treasury_permit_fees',
    pk: 'permit_fee_id',
    label: 'permit fee',
    cols: ['business_permit_id', 'date', 'due_date', 'business_name', 'owner', 'business_type', 'amount', 'remarks'],
    required: ['date', 'business_name', 'amount'],
    list: `
      SELECT f.*, c.or_number, c.date AS paid_date,
        CASE WHEN f.status = 'Pending' AND f.due_date IS NOT NULL AND f.due_date != ''
                  AND f.due_date < date('now', 'localtime') THEN 'Overdue' ELSE f.status END AS display_status
      FROM treasury_permit_fees f
      LEFT JOIN treasury_collections c ON c.collection_id = f.collection_id
      ORDER BY f.date DESC, f.permit_fee_id DESC`
  },
  expenseCategories: {
    table: 'treasury_expense_categories',
    pk: 'category_id',
    label: 'expense category',
    cols: ['name', 'description', 'active'],
    required: ['name'],
    list: `
      SELECT ec.*,
        IFNULL((SELECT SUM(d.amount) FROM treasury_disbursements d
                WHERE d.category = ec.name AND d.status IN ('Approved', 'Paid')), 0) AS total,
        (SELECT COUNT(*) FROM treasury_disbursements d WHERE d.category = ec.name) AS usage_count
      FROM treasury_expense_categories ec ORDER BY ec.name`
  },
  disbursements: {
    table: 'treasury_disbursements',
    pk: 'disbursement_id',
    label: 'disbursement',
    cols: ['date', 'voucher_no', 'payee', 'purpose', 'category', 'appropriation_id', 'amount', 'status', 'remarks'],
    required: ['date', 'payee', 'amount'],
    list: `
      SELECT d.*, a.department AS appropriation_name
      FROM treasury_disbursements d
      LEFT JOIN treasury_appropriations a ON a.appropriation_id = d.appropriation_id
      ORDER BY d.date DESC, d.disbursement_id DESC`
  },
  budgets: {
    table: 'treasury_annual_budgets',
    pk: 'budget_id',
    label: 'annual budget',
    cols: ['year', 'amount', 'approved_date', 'status', 'remarks'],
    required: ['year', 'amount'],
    list: `
      SELECT b.*,
        IFNULL((SELECT SUM(amount) FROM treasury_appropriations a WHERE a.year = b.year), 0) AS appropriated,
        IFNULL((SELECT SUM(amount) FROM treasury_disbursements d
                WHERE substr(d.date, 1, 4) = CAST(b.year AS TEXT) AND d.status IN ('Approved', 'Paid')), 0) AS spent
      FROM treasury_annual_budgets b ORDER BY b.year DESC`
  },
  appropriations: {
    table: 'treasury_appropriations',
    pk: 'appropriation_id',
    label: 'appropriation',
    cols: ['year', 'department', 'purpose', 'amount', 'status'],
    required: ['year', 'department', 'amount'],
    list: `
      SELECT a.*,
        IFNULL((SELECT SUM(d.amount) FROM treasury_disbursements d
                WHERE d.appropriation_id = a.appropriation_id AND d.status IN ('Approved', 'Paid')), 0) AS used
      FROM treasury_appropriations a ORDER BY a.year DESC, a.department`
  },
  assets: {
    table: 'treasury_assets',
    pk: 'asset_id',
    label: 'asset',
    cols: ['property_no', 'name', 'category', 'condition', 'location', 'date_acquired', 'value', 'remarks'],
    required: ['name'],
    list: `
      SELECT a.*,
        (SELECT s.assigned_to FROM treasury_asset_assignments s
          WHERE s.asset_id = a.asset_id AND (s.date_returned IS NULL OR s.date_returned = '')
          ORDER BY s.date_assigned DESC, s.assignment_id DESC LIMIT 1) AS assigned_to,
        (SELECT MAX(m.date) FROM treasury_maintenance m
          WHERE m.asset_id = a.asset_id AND m.status = 'Completed') AS last_maintenance
      FROM treasury_assets a ORDER BY a.name`
  },
  assignments: {
    table: 'treasury_asset_assignments',
    pk: 'assignment_id',
    label: 'asset assignment',
    cols: ['asset_id', 'assigned_to', 'role', 'date_assigned', 'date_returned', 'condition', 'remarks'],
    required: ['asset_id', 'assigned_to'],
    list: `
      SELECT s.*, a.name AS asset_name, a.property_no
      FROM treasury_asset_assignments s
      LEFT JOIN treasury_assets a ON a.asset_id = s.asset_id
      ORDER BY s.date_assigned DESC, s.assignment_id DESC`
  },
  maintenance: {
    table: 'treasury_maintenance',
    pk: 'maintenance_id',
    label: 'maintenance log',
    cols: ['asset_id', 'date', 'service_type', 'provider', 'cost', 'status', 'remarks'],
    required: ['asset_id', 'date'],
    list: `
      SELECT m.*, a.name AS asset_name
      FROM treasury_maintenance m
      LEFT JOIN treasury_assets a ON a.asset_id = m.asset_id
      ORDER BY m.date DESC, m.maintenance_id DESC`
  },
  inventory: {
    table: 'treasury_inventory',
    pk: 'item_id',
    label: 'inventory item',
    cols: ['name', 'category', 'quantity', 'unit', 'reorder_level', 'unit_cost', 'supplier', 'date_acquired'],
    required: ['name'],
    list: `SELECT * FROM treasury_inventory ORDER BY name`
  }
}

function clean(entity, row) {
  const out = {}
  for (const col of entity.cols) {
    if (!(col in row)) continue
    let v = row[col]
    if (typeof v === 'string') v = v.trim()
    if (v === '' || v === undefined) v = null
    if (NUMERIC.has(col) && v !== null) {
      const n = Number(v)
      v = Number.isFinite(n) ? n : null
    }
    if (col === 'active') v = v ? 1 : 0
    out[col] = v
  }
  return out
}

function nextOrNumber() {
  const row = db
    .prepare(
      `SELECT MAX(CAST(or_number AS INTEGER)) AS n FROM treasury_collections
       WHERE or_number GLOB '[0-9]*'`
    )
    .get()
  const width = Math.max(
    7,
    db.prepare(`SELECT MAX(LENGTH(or_number)) AS w FROM treasury_collections WHERE or_number GLOB '[0-9]*'`).get().w ||
      0
  )
  return String((row.n || 0) + 1).padStart(width, '0')
}

function nextVoucherNo(date) {
  const year = String(date || new Date().toISOString()).slice(0, 4)
  const last = db
    .prepare(
      `SELECT voucher_no FROM treasury_disbursements WHERE voucher_no LIKE ?
       ORDER BY disbursement_id DESC LIMIT 1`
    )
    .get(`DV-${year}-%`)
  const n = last ? parseInt(last.voucher_no.split('-').pop(), 10) + 1 : 1
  return `DV-${year}-${String(n).padStart(4, '0')}`
}

function validate(name, entity, data, id) {
  for (const col of entity.required) {
    if (data[col] === null || data[col] === undefined) {
      return `${col.replace(/_/g, ' ')} is required`
    }
  }
  if ('amount' in data && data.amount !== null && data.amount < 0) return 'Amount cannot be negative'

  if (name === 'collections' && data.or_number) {
    const dup = db
      .prepare(
        `SELECT 1 FROM treasury_collections WHERE or_number = ? AND voided = 0 AND collection_id != ?`
      )
      .get(data.or_number, id || 0)
    if (dup) return `OR number ${data.or_number} is already used`
  }
  if (name === 'budgets') {
    const dup = db.prepare('SELECT 1 FROM treasury_annual_budgets WHERE year = ? AND budget_id != ?').get(data.year, id || 0)
    if (dup) return `A budget for ${data.year} already exists`
  }
  if (name === 'expenseCategories') {
    const dup = db
      .prepare('SELECT 1 FROM treasury_expense_categories WHERE lower(name) = lower(?) AND category_id != ?')
      .get(data.name, id || 0)
    if (dup) return `Category "${data.name}" already exists`
  }
  if (name === 'disbursements' && data.voucher_no) {
    const dup = db
      .prepare('SELECT 1 FROM treasury_disbursements WHERE voucher_no = ? AND disbursement_id != ?')
      .get(data.voucher_no, id || 0)
    if (dup) return `Voucher ${data.voucher_no} already exists`
  }
  return null
}

const ok = (extra = {}) => ({ success: true, ...extra })
const fail = (err) => ({ success: false, error: typeof err === 'string' ? err : err.message })

ipcMain.handle('treasury:list', async (event, name) => {
  try {
    const entity = ENTITIES[name]
    if (!entity) return fail(`Unknown record type: ${name}`)
    return ok({ rows: db.prepare(entity.list).all() })
  } catch (err) {
    console.error('treasury:list', name, err)
    return fail(err)
  }
})

ipcMain.handle('treasury:save', async (event, name, row, userId) => {
  try {
    const entity = ENTITIES[name]
    if (!entity) return fail(`Unknown record type: ${name}`)
    const id = row?.[entity.pk] || null
    const data = clean(entity, row || {})

    if (name === 'collections' && !id) {
      data.stream = data.stream || 'general'
      if (!data.or_number) data.or_number = nextOrNumber()
    }
    if (name === 'disbursements' && !data.voucher_no && !id) data.voucher_no = nextVoucherNo(data.date)
    if (name === 'expenseCategories' && !('active' in data) && !id) data.active = 1

    const error = validate(name, entity, data, id)
    if (error) return fail(error)

    const cols = Object.keys(data)
    if (id) {
      // Category renames carry over to the disbursements that use them.
      if (name === 'expenseCategories' && data.name) {
        const old = db.prepare('SELECT name FROM treasury_expense_categories WHERE category_id = ?').get(id)
        if (old && old.name !== data.name) {
          db.prepare('UPDATE treasury_disbursements SET category = ? WHERE category = ?').run(data.name, old.name)
        }
      }
      db.prepare(`UPDATE ${entity.table} SET ${cols.map((c) => `${c} = @${c}`).join(', ')} WHERE ${entity.pk} = @__id`).run({
        ...data,
        __id: id
      })
      addLog('TREASURY_UPDATE', `Updated ${entity.label} #${id}`, id, userId)
      return ok({ id })
    }

    const hasCreator = ['collections', 'permitFees', 'disbursements'].includes(name)
    if (hasCreator) data.created_by_user_id = userId || null
    const insertCols = Object.keys(data)
    const info = db
      .prepare(
        `INSERT INTO ${entity.table} (${insertCols.join(', ')}) VALUES (${insertCols.map((c) => '@' + c).join(', ')})`
      )
      .run(data)
    const summary =
      name === 'collections'
        ? `Recorded ${data.category} collection OR ${data.or_number} from ${data.payer} (₱${data.amount})`
        : name === 'disbursements'
          ? `Recorded disbursement ${data.voucher_no} to ${data.payee} (₱${data.amount})`
          : `Added ${entity.label}`
    addLog('TREASURY_ADD', summary, info.lastInsertRowid, userId)
    return ok({ id: info.lastInsertRowid, or_number: data.or_number, voucher_no: data.voucher_no })
  } catch (err) {
    console.error('treasury:save', name, err)
    return fail(err)
  }
})

ipcMain.handle('treasury:delete', async (event, name, id, userId) => {
  try {
    const entity = ENTITIES[name]
    if (!entity) return fail(`Unknown record type: ${name}`)
    if (entity.softDelete) return fail('Collections cannot be deleted. Void the receipt instead.')

    if (name === 'expenseCategories') {
      const cat = db.prepare('SELECT name FROM treasury_expense_categories WHERE category_id = ?').get(id)
      const used = cat && db.prepare('SELECT COUNT(*) AS n FROM treasury_disbursements WHERE category = ?').get(cat.name).n
      if (used) return fail(`"${cat.name}" is used by ${used} disbursement(s). Mark it inactive instead.`)
    }
    if (name === 'assets') {
      db.prepare('DELETE FROM treasury_asset_assignments WHERE asset_id = ?').run(id)
      db.prepare('DELETE FROM treasury_maintenance WHERE asset_id = ?').run(id)
    }
    if (name === 'permitFees') {
      const fee = db.prepare('SELECT status FROM treasury_permit_fees WHERE permit_fee_id = ?').get(id)
      if (fee?.status === 'Paid') return fail('A paid fee cannot be deleted. Void its receipt first.')
    }
    const info = db.prepare(`DELETE FROM ${entity.table} WHERE ${entity.pk} = ?`).run(id)
    addLog('TREASURY_DELETE', `Deleted ${entity.label} #${id}`, id, userId)
    return ok({ deleted: info.changes })
  } catch (err) {
    console.error('treasury:delete', name, err)
    return fail(err)
  }
})

// ---------------------------------------------------------------------------
// Special actions
// ---------------------------------------------------------------------------
ipcMain.handle('treasury:nextNumbers', async (event, date) => {
  try {
    return ok({ or_number: nextOrNumber(), voucher_no: nextVoucherNo(date) })
  } catch (err) {
    return fail(err)
  }
})

ipcMain.handle('treasury:voidCollection', async (event, id, reason, userId) => {
  try {
    if (!reason || !String(reason).trim()) return fail('A reason is required to void a receipt')
    const tx = db.transaction(() => {
      const c = db.prepare('SELECT * FROM treasury_collections WHERE collection_id = ?').get(id)
      if (!c) throw new Error('Collection not found')
      if (c.voided) throw new Error('This receipt is already void')
      db.prepare('UPDATE treasury_collections SET voided = 1, void_reason = ? WHERE collection_id = ?').run(reason, id)
      // A voided permit payment puts the fee back to Pending.
      db.prepare(
        `UPDATE treasury_permit_fees SET status = 'Pending', collection_id = NULL WHERE collection_id = ?`
      ).run(id)
      return c
    })
    const c = tx()
    addLog('TREASURY_VOID', `Voided OR ${c.or_number} (${c.payer}, ₱${c.amount}): ${reason}`, id, userId)
    return ok()
  } catch (err) {
    return fail(err)
  }
})

ipcMain.handle('treasury:payPermitFee', async (event, feeId, payment, userId) => {
  try {
    const tx = db.transaction(() => {
      const fee = db.prepare('SELECT * FROM treasury_permit_fees WHERE permit_fee_id = ?').get(feeId)
      if (!fee) throw new Error('Permit fee not found')
      if (fee.status === 'Paid') throw new Error('This fee is already paid')
      const or_number = String(payment?.or_number || '').trim() || nextOrNumber()
      const dup = db
        .prepare('SELECT 1 FROM treasury_collections WHERE or_number = ? AND voided = 0')
        .get(or_number)
      if (dup) throw new Error(`OR number ${or_number} is already used`)
      const date = payment?.date || new Date().toISOString().slice(0, 10)
      const info = db
        .prepare(
          `INSERT INTO treasury_collections (date, or_number, payer, category, stream, amount, remarks, created_by_user_id)
           VALUES (?, ?, ?, 'Business Permit', 'permit', ?, ?, ?)`
        )
        .run(date, or_number, fee.owner || fee.business_name, fee.amount, `Permit fee: ${fee.business_name}`, userId || null)
      db.prepare(`UPDATE treasury_permit_fees SET status = 'Paid', collection_id = ? WHERE permit_fee_id = ?`).run(
        info.lastInsertRowid,
        feeId
      )
      return { fee, or_number, collection_id: info.lastInsertRowid }
    })
    const r = tx()
    addLog('TREASURY_ADD', `Permit fee paid by ${r.fee.business_name}, OR ${r.or_number} (₱${r.fee.amount})`, r.collection_id, userId)
    return ok({ or_number: r.or_number, collection_id: r.collection_id })
  } catch (err) {
    return fail(err)
  }
})

ipcMain.handle('treasury:lookups', async () => {
  try {
    return ok({
      households: db
        .prepare(
          `SELECT h.household_id,
             IFNULL(r.first_name || ' ' || r.last_name, 'Household #' || h.household_id) AS head, r.sitio
           FROM households h LEFT JOIN residents r ON r.resident_id = h.household_head_id
           ORDER BY head`
        )
        .all(),
      permits: db
        .prepare(
          `SELECT business_permit_id, permit_no, business_name, owner_name, business_type
           FROM business_permit ORDER BY business_name`
        )
        .all(),
      assets: db.prepare('SELECT asset_id, name, property_no FROM treasury_assets ORDER BY name').all(),
      categories: db
        .prepare('SELECT name FROM treasury_expense_categories WHERE active = 1 ORDER BY name')
        .all()
        .map((c) => c.name),
      appropriations: db
        .prepare(
          `SELECT appropriation_id, year, department, purpose FROM treasury_appropriations
           WHERE status = 'Active' ORDER BY year DESC, department`
        )
        .all()
    })
  } catch (err) {
    return fail(err)
  }
})

// ---------------------------------------------------------------------------
// Settings (receipt template, signatories)
// ---------------------------------------------------------------------------
ipcMain.handle('treasury:getSettings', async () => {
  try {
    const rows = db.prepare('SELECT key, value FROM treasury_settings').all()
    return ok({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) })
  } catch (err) {
    return fail(err)
  }
})

ipcMain.handle('treasury:saveSettings', async (event, settings, userId) => {
  try {
    const up = db.prepare(
      'INSERT INTO treasury_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
    )
    db.transaction(() => {
      for (const [k, v] of Object.entries(settings || {})) up.run(k, v == null ? null : String(v))
    })()
    addLog('TREASURY_UPDATE', 'Updated receipt template / treasury settings', null, userId)
    return ok()
  } catch (err) {
    return fail(err)
  }
})

ipcMain.handle('treasury:getMonthlyReport', async (event, year, month) => {
  try {
    const row = db.prepare('SELECT * FROM treasury_monthly_reports WHERE year = ? AND month = ?').get(year, month)
    return ok({ report: row || { year, month, remarks: '', status: 'Draft' } })
  } catch (err) {
    return fail(err)
  }
})

ipcMain.handle('treasury:saveMonthlyReport', async (event, { year, month, remarks, status }, userId) => {
  try {
    db.prepare(
      `INSERT INTO treasury_monthly_reports (year, month, remarks, status, updated_at)
       VALUES (?, ?, ?, ?, datetime('now'))
       ON CONFLICT(year, month) DO UPDATE SET remarks = excluded.remarks, status = excluded.status, updated_at = excluded.updated_at`
    ).run(year, month, remarks || '', status || 'Draft')
    addLog('TREASURY_UPDATE', `Monthly report ${year}-${String(month).padStart(2, '0')} saved as ${status}`, null, userId)
    return ok()
  } catch (err) {
    return fail(err)
  }
})

// ---------------------------------------------------------------------------
// Summary for dashboard and reports
// ---------------------------------------------------------------------------
const SPENT = `status IN ('Approved', 'Paid')`

function summary({ from, to, year } = {}) {
  const today = new Date()
  const y = Number(year) || today.getFullYear()
  from = from || `${y}-01-01`
  to = to || `${y}-12-31`

  const sum = (sql, ...p) => db.prepare(sql).get(...p).total || 0

  const incomeByCategory = db
    .prepare(
      `SELECT category AS label, SUM(amount) AS amount, COUNT(*) AS count FROM treasury_collections
       WHERE voided = 0 AND date BETWEEN ? AND ? GROUP BY category ORDER BY amount DESC`
    )
    .all(from, to)
  const expenseByCategory = db
    .prepare(
      `SELECT IFNULL(category, 'Uncategorized') AS label, SUM(amount) AS amount, COUNT(*) AS count
       FROM treasury_disbursements WHERE ${SPENT} AND date BETWEEN ? AND ?
       GROUP BY IFNULL(category, 'Uncategorized') ORDER BY amount DESC`
    )
    .all(from, to)

  const incomeItems = db
    .prepare(
      `SELECT date, or_number, payer, category, amount FROM treasury_collections
       WHERE voided = 0 AND date BETWEEN ? AND ? ORDER BY date, collection_id`
    )
    .all(from, to)
  const expenseItems = db
    .prepare(
      `SELECT date, voucher_no, payee, purpose, category, amount, status FROM treasury_disbursements
       WHERE ${SPENT} AND date BETWEEN ? AND ? ORDER BY date, disbursement_id`
    )
    .all(from, to)

  const totalIncome = incomeByCategory.reduce((a, r) => a + r.amount, 0)
  const totalExpenses = expenseByCategory.reduce((a, r) => a + r.amount, 0)

  // Month-by-month for the selected year
  const monthly = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, income: 0, expenses: 0 }))
  db.prepare(
    `SELECT CAST(substr(date, 6, 2) AS INTEGER) AS m, SUM(amount) AS t FROM treasury_collections
     WHERE voided = 0 AND substr(date, 1, 4) = ? GROUP BY m`
  )
    .all(String(y))
    .forEach((r) => r.m && (monthly[r.m - 1].income = r.t))
  db.prepare(
    `SELECT CAST(substr(date, 6, 2) AS INTEGER) AS m, SUM(amount) AS t FROM treasury_disbursements
     WHERE ${SPENT} AND substr(date, 1, 4) = ? GROUP BY m`
  )
    .all(String(y))
    .forEach((r) => r.m && (monthly[r.m - 1].expenses = r.t))

  // Balance carried into the period (all activity before `from`)
  const openingBalance =
    sum(`SELECT SUM(amount) AS total FROM treasury_collections WHERE voided = 0 AND date < ?`, from) -
    sum(`SELECT SUM(amount) AS total FROM treasury_disbursements WHERE ${SPENT} AND date < ?`, from)

  const budget = db.prepare('SELECT * FROM treasury_annual_budgets WHERE year = ?').get(y) || null
  const appropriated = sum('SELECT SUM(amount) AS total FROM treasury_appropriations WHERE year = ?', y)
  const spentForYear = monthly.reduce((a, m) => a + m.expenses, 0)

  const assetsByCategory = db
    .prepare(
      `SELECT IFNULL(NULLIF(category, ''), 'Uncategorized') AS label, COUNT(*) AS count, IFNULL(SUM(value), 0) AS value
       FROM treasury_assets GROUP BY label ORDER BY count DESC`
    )
    .all()
  const inventory = db
    .prepare(
      `SELECT
         SUM(CASE WHEN quantity <= 0 THEN 1 ELSE 0 END) AS out_of_stock,
         SUM(CASE WHEN quantity > 0 AND quantity <= IFNULL(reorder_level, 0) THEN 1 ELSE 0 END) AS low_stock,
         SUM(CASE WHEN quantity > IFNULL(reorder_level, 0) THEN 1 ELSE 0 END) AS in_stock,
         COUNT(*) AS items,
         IFNULL(SUM(quantity * IFNULL(unit_cost, 0)), 0) AS stock_value
       FROM treasury_inventory`
    )
    .get()

  // Maintenance per month: 3 months back to 5 months ahead
  const maintenanceMonths = []
  for (let i = -3; i <= 5; i++) {
    const d = new Date(today.getFullYear(), today.getMonth() + i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const r = db
      .prepare(
        `SELECT SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS done,
                SUM(CASE WHEN status != 'Completed' THEN 1 ELSE 0 END) AS open
         FROM treasury_maintenance WHERE substr(date, 1, 7) = ?`
      )
      .get(key)
    maintenanceMonths.push({
      key,
      label: d.toLocaleDateString('en-PH', { month: 'short', year: '2-digit' }),
      done: r.done || 0,
      open: r.open || 0
    })
  }

  return {
    from,
    to,
    year: y,
    totalIncome,
    totalExpenses,
    net: totalIncome - totalExpenses,
    openingBalance,
    closingBalance: openingBalance + totalIncome - totalExpenses,
    incomeByCategory,
    expenseByCategory,
    incomeItems,
    expenseItems,
    monthly,
    receiptsIssued: incomeItems.length,
    voidedReceipts: sum(
      `SELECT COUNT(*) AS total FROM treasury_collections WHERE voided = 1 AND date BETWEEN ? AND ?`,
      from,
      to
    ),
    pendingPermitFees: db
      .prepare(`SELECT COUNT(*) AS count, IFNULL(SUM(amount), 0) AS amount FROM treasury_permit_fees WHERE status = 'Pending'`)
      .get(),
    pendingDisbursements: db
      .prepare(`SELECT COUNT(*) AS count, IFNULL(SUM(amount), 0) AS amount FROM treasury_disbursements WHERE status = 'Pending'`)
      .get(),
    budget: {
      year: y,
      amount: budget?.amount || 0,
      status: budget?.status || null,
      appropriated,
      spent: spentForYear
    },
    assets: {
      count: assetsByCategory.reduce((a, r) => a + r.count, 0),
      value: assetsByCategory.reduce((a, r) => a + r.value, 0),
      byCategory: assetsByCategory
    },
    inventory: {
      items: inventory.items || 0,
      inStock: inventory.in_stock || 0,
      lowStock: inventory.low_stock || 0,
      outOfStock: inventory.out_of_stock || 0,
      stockValue: inventory.stock_value || 0
    },
    maintenance: {
      months: maintenanceMonths,
      openCount: sum(`SELECT COUNT(*) AS total FROM treasury_maintenance WHERE status != 'Completed'`),
      costForYear: sum(
        `SELECT SUM(cost) AS total FROM treasury_maintenance WHERE status = 'Completed' AND substr(date, 1, 4) = ?`,
        String(y)
      )
    }
  }
}

ipcMain.handle('treasury:summary', async (event, params) => {
  try {
    return ok({ summary: summary(params || {}) })
  } catch (err) {
    console.error('treasury:summary', err)
    return fail(err)
  }
})

// ---------------------------------------------------------------------------
// Database backup (whole system, not only treasury)
// ---------------------------------------------------------------------------
ipcMain.handle('db:backup', async (event, userId) => {
  try {
    const win = BrowserWindow.fromWebContents(event.sender)
    const stamp = new Date().toISOString().slice(0, 10)
    const { canceled, filePath } = await dialog.showSaveDialog(win, {
      title: 'Save database backup',
      defaultPath: path.join(app.getPath('documents'), `barangay-backup-${stamp}.db`),
      filters: [{ name: 'SQLite database', extensions: ['db'] }]
    })
    if (canceled || !filePath) return { success: false, canceled: true }
    await db.backup(filePath)
    addLog('BACKUP', `Database backed up to ${filePath}`, null, userId)
    return ok({ filePath })
  } catch (err) {
    console.error('db:backup', err)
    return fail(err)
  }
})
