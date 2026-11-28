import { ipcMain } from 'electron'
import db from "../database";


ipcMain.handle('logs:getAll', async () => {
    try {
        const rows = db.prepare("SELECT logs.*, users.fullname, users.user_role  FROM logs LEFT JOIN users ON logs.user_id = users.user_id ORDER BY timestamp DESC").all()
        return { success: true, logs: rows }
    } catch (err) {
        console.error('Error fetching logs: ', err)
        return { success: false, error: 'Failed to fetch logs' }
    }
});
function addLog(actionType, actionDetail, relatedId = null, userId = null) {
    try {
        const stmt = db.prepare(`
      INSERT INTO logs (action_type, action_detail, related_id, user_id)
      VALUES (?, ?, ?, ?)
    `);
        stmt.run(actionType, actionDetail, relatedId, userId);
        console.log(`[LOG] ${actionType}: ${actionDetail}`);
    } catch (err) {
        console.error('Failed to add log:', err.message);
    }
}


export { addLog};