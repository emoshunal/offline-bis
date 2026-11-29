import { ipcMain } from "electron";
import db from "../database";


ipcMain.handle("unit:add", async (event, { unit_name }) => {
    try {


        const stmt = db.prepare("INSERT INTO barangay_unit (unit_name) VALUES (?)");
        const result = stmt.run(unit_name);

        return { success: true, id: result.lastInsertRowid };
    } catch (err) {
        console.error("Error adding unit: ", err);
        return { success: false, error: "Failed to add unit" };
    }
});

ipcMain.handle("unit:update", async (event, { unit_id, unit_name }) => {
    try {
        const stmt = db.prepare("UPDATE barangay_unit SET unit_name = ? WHERE barangay_unit_id = ?");
        const result = stmt.run(unit_name, unit_id);
        return { success: result.changes > 0 };
    } catch (err) {
        console.error("Error updating unit: ", err);
        return { success: false, error: "Failed to update unit" };
    }

});

ipcMain.handle("unit:delete", async (event, unit_id) => {
    try {
        const stmt = db.prepare("DELETE FROM barangay_unit WHERE barangay_unit_id = ?");
        const result = stmt.run(unit_id);
        return { success: result.changes > 0 };
    } catch (err) {
        console.error("Error deleting unit: ", err);
        return { success: false, error: "Failed to delete unit" };
    }
});


ipcMain.handle("unit:getAll", async () => {
    try {
        const rows = db.prepare("SELECT * FROM barangay_unit").all();
       
        return { success: true, unit: rows };
    } catch (err) {
        console.error("Error fetching unit: ", err);
        return { success: false, error: "Failed to fetch unit" };
    }
})