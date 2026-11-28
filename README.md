# bis

An Electron application with Vue

## Recommended IDE Setup

- [VSCode](https://code.visualstudio.com/) + [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) + [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar)

## Project Setup

### Install

```bash
$ npm install
```

### Development

```bash
$ npm run dev
```

### Build

```bash
# For windows
$ npm run build:win

# For macOS
$ npm run build:mac

# For Linux
$ npm run build:linux
```



# Accounts

The app has three user levels, each with its own account in the local database:

| User level | Username |
| ---------- | -------- |
| Admin      | admin    |
| Secretary  | sec      |
| Treasurer  | treas    |

Passwords are **not** stored in this repository. A brand-new install creates a
default admin (username `admin`, password `barangay`) — change it immediately
after the first login. The Admin can reset any account's password and
lock/unlock accounts from **User Management** (the Admin screen).

## Forgot the password / locked out

Passwords are stored as one-way hashes and cannot be read back. To reset the
accounts to fresh random passwords, run this once from the project folder — it
backs up the database first and **prints the new passwords in the terminal**:

```bash
$ node scripts/reset-passwords.js
```

The database driver is a native Electron module, so the script re-launches
itself under Electron automatically. If that ever fails, run it explicitly:

```bash
# macOS / Linux
$ ELECTRON_RUN_AS_NODE=1 ./node_modules/.bin/electron scripts/reset-passwords.js

# Windows (PowerShell)
$ $env:ELECTRON_RUN_AS_NODE=1; .\node_modules\.bin\electron scripts\reset-passwords.js
```

Close the app before running it, then reopen and sign in.

