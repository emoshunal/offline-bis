import { ipcMain } from "electron";
import bcrypt from "bcryptjs";
import db from "../database";

const DEFAULT_PASSWORD = "barangay";

// Never send password hashes to the renderer.
function publicUser(user) {
    if (!user) return user;
    // eslint-disable-next-line no-unused-vars
    const { password, password_token, ...rest } = user;
    return rest;
}

ipcMain.handle("user:login", async (event, { username, password }) => {
    try {
        if (!username || !password) {
            return { success: false, error: "Username and password are required" };
        }
        const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
        if (!user) {
            return { success: false, error: "Invalid username or password" };
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return { success: false, error: "Invalid username or password" };
        }
        if (user.status === 0) {
            return { success: false, error: "This account is locked. Please contact the administrator." };
        }
        return { success: true, user: publicUser(user) };
    } catch (err) {
        console.error("Error during login: ", err);
        return { success: false, error: "Login failed" };
    }
});

ipcMain.handle("user:add", async (event, { username, password, user_role, fullname }) => {
    try {
        if (!username || !user_role) {
            return { success: false, error: "Username and role are required" };
        }
        const existing = db.prepare("SELECT 1 FROM users WHERE username = ?").get(username);
        if (existing) {
            return { success: false, error: "Username already exists" };
        }
        const hashed_password = await bcrypt.hash(password || DEFAULT_PASSWORD, 8);

        const stmt = db.prepare(
            "INSERT INTO users (username, password, user_role, fullname, status) VALUES (?, ?, ?, ?, 1)"
        );
        const result = stmt.run(username, hashed_password, user_role, fullname || null);

        return { success: true, id: result.lastInsertRowid };
    } catch (err) {
        console.error("Error adding user: ", err);
        return { success: false, error: "Failed to add user" };
    }
});

ipcMain.handle("user:update", async (event, { user_id, username, user_role, fullname, reset_password }) => {
    try {
        const taken = db
            .prepare("SELECT 1 FROM users WHERE username = ? AND user_id != ?")
            .get(username, user_id);
        if (taken) {
            return { success: false, error: "Username already exists" };
        }

        const result = db
            .prepare("UPDATE users SET username = ?, user_role = ?, fullname = ? WHERE user_id = ?")
            .run(username, user_role, fullname || null, user_id);

        // Only reset the password when the admin explicitly asks for it.
        if (reset_password) {
            const hashed_password = await bcrypt.hash(DEFAULT_PASSWORD, 8);
            db.prepare("UPDATE users SET password = ? WHERE user_id = ?").run(hashed_password, user_id);
        }
        return { success: result.changes > 0 };
    } catch (err) {
        console.error("Error updating user: ", err);
        return { success: false, error: "Failed to update user" };
    }
});

ipcMain.handle("user:toggleStatus", async (event, user_id) => {
    try {
        const user = db.prepare("SELECT status, user_role FROM users WHERE user_id = ?").get(user_id);
        if (!user) return { success: false, error: "User not found" };

        const nextStatus = user.status === 1 ? 0 : 1;
        if (nextStatus === 0 && user.user_role === "Admin") {
            const activeAdmins = db
                .prepare("SELECT COUNT(*) AS n FROM users WHERE user_role = 'Admin' AND status = 1")
                .get().n;
            if (activeAdmins <= 1) {
                return { success: false, error: "You cannot lock the last active administrator" };
            }
        }
        db.prepare("UPDATE users SET status = ? WHERE user_id = ?").run(nextStatus, user_id);
        return { success: true, status: nextStatus };
    } catch (err) {
        console.error("Error toggling user status: ", err);
        return { success: false, error: "Failed to change user status" };
    }
});

ipcMain.handle("user:delete", async (event, user_id) => {
    try {
        const stmt = db.prepare("DELETE FROM users WHERE user_id = ?");
        const result = stmt.run(user_id);
        return { success: result.changes > 0 };
    } catch (err) {
        console.error("Error deleting user: ", err);
        return { success: false, error: "Failed to delete user" };
    }
});

ipcMain.handle("user:getAll", async () => {
    try {
        const rows = db.prepare("SELECT * FROM users").all();
        return { success: true, users: rows.map(publicUser) };
    } catch (err) {
        console.error("Error fetching users: ", err);
        return { success: false, error: "Failed to fetch users" };
    }
});
