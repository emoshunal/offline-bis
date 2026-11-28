// Resets the barangay accounts to the passwords documented in README.md.
// Run from the project folder:  node scripts/reset-passwords.js
//
// Passwords are stored as one-way bcrypt hashes and cannot be recovered, so
// this sets them to known values. The database is backed up first.
//
// better-sqlite3 is a native module built for Electron, not system Node, so
// if this is started with plain `node` it re-launches itself under Electron's
// bundled Node automatically (that way `node scripts/reset-passwords.js` works).

if (!process.versions.electron) {
  const { spawnSync } = require('child_process')
  let electronPath
  try {
    electronPath = require('electron') // the npm package exports the binary path
  } catch {
    console.error('Could not find Electron. Run `npm install` in the project folder first.')
    process.exit(1)
  }
  const res = spawnSync(electronPath, [__filename, ...process.argv.slice(2)], {
    stdio: 'inherit',
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }
  })
  process.exit(res.status == null ? 1 : res.status)
}

const bcrypt = require('bcryptjs')
const Database = require('better-sqlite3')
const os = require('os')
const path = require('path')
const fs = require('fs')

// Electron stores the database in the per-user "userData" folder.
// "bis" is the app name from package.json.
function dbLocation() {
  const home = os.homedir()
  if (process.platform === 'darwin') return path.join(home, 'Library/Application Support/bis/barangay-bued.db')
  if (process.platform === 'win32') return path.join(process.env.APPDATA || path.join(home, 'AppData/Roaming'), 'bis/barangay-bued.db')
  return path.join(process.env.XDG_CONFIG_HOME || path.join(home, '.config'), 'bis/barangay-bued.db')
}

const crypto = require('crypto')

// Generate a fresh, readable random password per account. Nothing is hardcoded,
// so no working credential lives in the repository.
function randomPassword() {
  // 9 url-safe chars, no ambiguous characters
  return crypto
    .randomBytes(12)
    .toString('base64')
    .replace(/[+/=0OlI1]/g, '')
    .slice(0, 9)
}

const accounts = ['admin', 'sec', 'treas']
const creds = Object.fromEntries(accounts.map((u) => [u, randomPassword()]))

const dbPath = dbLocation()
if (!fs.existsSync(dbPath)) {
  console.error('Database not found at:', dbPath)
  console.error('Open the app at least once so it creates the database, then run this again.')
  process.exit(1)
}

const backup = dbPath + '.bak-' + new Date().toISOString().replace(/[:.]/g, '-')
fs.copyFileSync(dbPath, backup)
console.log('Backup saved to:', backup)

const db = new Database(dbPath)
const upd = db.prepare('UPDATE users SET password = ?, status = 1 WHERE username = ?')
console.log('\n=== NEW PASSWORDS (write these down, then change them after login) ===')
for (const [username, pw] of Object.entries(creds)) {
  const info = upd.run(bcrypt.hashSync(pw, 8), username)
  console.log(info.changes ? `  ${username.padEnd(8)} ${pw}` : `  ${username.padEnd(8)} NOT FOUND (no such username)`)
}
console.log('====================================================================')

console.log('\nAll accounts:')
for (const r of db.prepare('SELECT username, user_role, status FROM users').all()) {
  console.log(` ${r.username}  |  ${r.user_role}  |  status ${r.status}`)
}
db.close()
console.log('\nDone. Sign in with the passwords above, then change them from User Management.')
