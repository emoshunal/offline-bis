import { ipcMain } from 'electron'
import db from '../database'
import { addLog } from './logs'

// Barangay Full Disclosure Policy board (DILG / COA transparency requirement).
db.exec(`
  CREATE TABLE IF NOT EXISTS disclosure_documents (
    document_id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    period TEXT,
    status TEXT NOT NULL DEFAULT 'Pending',   -- Pending | Posted
    date_posted TEXT,
    reference_no TEXT,
    remarks TEXT,
    created_by_user_id INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  )
`)

// The 12 standard Full Disclosure Policy documents, seeded once as Pending so a
// new barangay starts with the checklist to post rather than a blank page.
if (db.prepare('SELECT COUNT(*) AS n FROM disclosure_documents').get().n === 0) {
  const year = new Date().getFullYear()
  const ins = db.prepare(
    `INSERT INTO disclosure_documents (title, category, period) VALUES (?, ?, ?)`
  )
  ;[
    ['Annual Barangay Budget', 'Budget', String(year)],
    ['Statement of Receipts and Expenditures', 'Financial', `${year} Q1`],
    ['Statement of Receipts and Expenditures', 'Financial', `${year} Q2`],
    ['Barangay Financial Report', 'Financial', String(year)],
    ['Annual Procurement Plan', 'Procurement', String(year)],
    ['Itemized Monthly Collections and Disbursements', 'Financial', String(year)],
    ['Barangay Development Plan', 'Planning', `${year}-${year + 2}`],
    ['Annual Investment Program', 'Planning', String(year)],
    ['Bids and Awards Committee Resolutions', 'Procurement', String(year)]
  ].forEach((r) => ins.run(...r))
}

const COLS = ['title', 'category', 'period', 'status', 'date_posted', 'reference_no', 'remarks']
const ok = (extra = {}) => ({ success: true, ...extra })
const fail = (err) => ({ success: false, error: typeof err === 'string' ? err : err.message })

function clean(row) {
  const out = {}
  for (const c of COLS) {
    if (!(c in row)) continue
    let v = row[c]
    if (typeof v === 'string') v = v.trim()
    out[c] = v === '' || v === undefined ? null : v
  }
  return out
}

ipcMain.handle('disclosure:list', async () => {
  try {
    const rows = db
      .prepare(
        `SELECT d.*, u.fullname AS updated_by
         FROM disclosure_documents d LEFT JOIN users u ON u.user_id = d.created_by_user_id
         ORDER BY
           CASE d.category WHEN 'Budget' THEN 1 WHEN 'Financial' THEN 2
             WHEN 'Procurement' THEN 3 WHEN 'Planning' THEN 4 ELSE 5 END,
           d.period DESC, d.title`
      )
      .all()
    return ok({ documents: rows })
  } catch (err) {
    return fail(err)
  }
})

ipcMain.handle('disclosure:save', async (event, row, userId) => {
  try {
    const data = clean(row || {})
    if (!data.title) return fail('Document title is required')
    if (!data.category) return fail('Category is required')
    // Posting without a date stamps today.
    if (data.status === 'Posted' && !data.date_posted) {
      data.date_posted = new Date().toISOString().slice(0, 10)
    }
    if (data.status !== 'Posted') data.date_posted = null

    const id = row.document_id
    if (id) {
      const cols = Object.keys(data)
      db.prepare(
        `UPDATE disclosure_documents SET ${cols.map((c) => `${c} = @${c}`).join(', ')},
         updated_at = datetime('now') WHERE document_id = @__id`
      ).run({ ...data, __id: id })
      addLog('DISCLOSURE_UPDATE', `Updated disclosure document: ${data.title}`, id, userId)
      return ok({ document_id: id })
    }
    data.created_by_user_id = userId || null
    const cols = Object.keys(data)
    const info = db
      .prepare(`INSERT INTO disclosure_documents (${cols.join(', ')}) VALUES (${cols.map((c) => '@' + c).join(', ')})`)
      .run(data)
    addLog('DISCLOSURE_ADD', `Added disclosure document: ${data.title}`, info.lastInsertRowid, userId)
    return ok({ document_id: info.lastInsertRowid })
  } catch (err) {
    return fail(err)
  }
})

ipcMain.handle('disclosure:delete', async (event, id, userId) => {
  try {
    const d = db.prepare('SELECT title FROM disclosure_documents WHERE document_id = ?').get(id)
    if (!d) return fail('Document not found')
    db.prepare('DELETE FROM disclosure_documents WHERE document_id = ?').run(id)
    addLog('DISCLOSURE_DELETE', `Deleted disclosure document: ${d.title}`, id, userId)
    return ok()
  } catch (err) {
    return fail(err)
  }
})
