import { ipcMain } from 'electron'
import db from '../database'

ipcMain.handle("remarks:getResident", async (event,residentId) => {
    try{
        const stmt = db.prepare(`SELECT tags FROM residents WHERE resident_id = ?`)
        const remarks = stmt.get(residentId)
        return { success: true, remarks }
    }catch(err){
        return { success: false, error: err};
     
    }
});

