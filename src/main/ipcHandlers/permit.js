import { ipcMain } from 'electron'
import { addLog } from './logs'
import db from '../database'

ipcMain.handle('permit:getAll', async () => {
  try {
    const rows = db.prepare('SELECT * FROM business_permit ORDER BY created_at DESC').all()
    return { success: true, blotter: rows }
  } catch (err) {
    console.error('Error fetching business permit: ', err)
    return { success: false, error: 'Failed to fetch business permit' }
  }
})

ipcMain.handle('permit:add', async (event, data) => {
  try {
    const prefix = 'P'
    const year = new Date().getFullYear()

    const stmtLast = db.prepare(`
        SELECT permit_no FROM business_permit
        WHERE permit_no LIKE ?
        ORDER BY business_permit_id DESC
        LIMIT 1
        `)

    const last = stmtLast.get(`${prefix}-${year}-%`)
    let nextNum = 1
    if (last && last.permit_no) {
      const match = last.permit_no.match(/-(\d+)$/)
      if (match) nextNum = parseInt(match[1]) + 1
    }
    const padded = String(nextNum).padStart(4, '0')
    const permit_no = `${prefix}-${year}-${padded}`

    const {
      owner_name,
      business_name,
      business_address,
      business_type,
      nature_of_business,
      date_issued,
      validity_date,
      status,
      remarks,
      created_by_user_id
    } = data

    const stmt = db
      .prepare(
        `INSERT INTO business_permit (
                permit_no, business_name, owner_name, business_address,
                nature_of_business,status,validity_date,remarks,
                business_type, date_issued,
                created_by_user_id
            )VALUES(
            @permit_no, @business_name, @owner_name, @business_address,
            @nature_of_business, @status, @validity_date , @remarks,
            @business_type, @date_issued,
            @created_by_user_id
            )`
      )
      .run({
        permit_no,
        owner_name,
        business_name,
        business_address,
        business_type,
        nature_of_business,
        date_issued,
        validity_date,
        status,
        remarks,
        created_by_user_id
      })
    addLog(
      `ISSUE_PERMIT`,
      `ISSUED PERMIT : A permit was issued to ${owner_name}`,
      ``,
      `${created_by_user_id}`
    )

    return { success: true, permit_no }
  } catch (err) {
    return { success: false, error: 'Failed to issue permit' + err }
  }
})

ipcMain.handle('permit:edit', async (event,data) => {
  try {
    const {
      business_permit_id,
      owner_name,
      business_name,
      business_address,
      business_type,
      nature_of_business,
      date_issued,
      validity_date,
      status,
      remarks,
      created_by_user_id
    } = data

    const stmt = db
      .prepare(
        `UPDATE business_permit
         SET
           owner_name = @owner_name,
           business_name = @business_name,
           business_address = @business_address,
           business_type = @business_type,
           nature_of_business = @nature_of_business,
           date_issued = @date_issued,
           validity_date = @validity_date,
           status = @status,
           remarks = @remarks,
           created_by_user_id = @created_by_user_id
         WHERE business_permit_id = @business_permit_id`
      )
      .run({
        business_permit_id,
        owner_name,
        business_name,
        business_address,
        business_type,
        nature_of_business,
        date_issued,
        validity_date,
        status,
        remarks,
        created_by_user_id
      })
    addLog(
      `UPDATE_PERMIT`,
      `UPDATE PERMIT : A permit issued to ${owner_name} was updated`,
      ``,
      `${created_by_user_id}`
    )

    return { success: true }
  } catch (err) {
    return { success: false, error: 'Failed to update permit' + err }
  }
})

ipcMain.handle('permit:delete', async(event, currentUserId, selectedId) => {
  try{
    const qry = db.prepare(
      `SELECT business_name FROM business_permit WHERE business_permit_id = ?`
    )
    const permit = qry.get(selectedId)

    if(!permit){
      return { success: false, error: 'Permit not found'}
    }

    const stmt = db.prepare(
       `DELETE FROM business_permit WHERE business_permit_id = ?`                             
    )
    const info = stmt.run(selectedId)
    const { business_name } = permit
    addLog(
      'DELETE_PERMIT',
      `DELETE PERMIT : ${business_name} was deleted`,
      ``,
      `${currentUserId}`
    )
    return { success: info.changes > 0 }
  }catch(err) {
    return { success: false, error: err}
  }
});
