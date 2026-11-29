import { ipcMain } from 'electron'
import { addLog } from './logs'
import db from '../database'

ipcMain.handle('blotter:addActionTaken', async(event, actionTaken,blotterId) => {
  try{
    const stmt = db.prepare('INSERT INTO action_taken (description,blotter_id) VALUES (?,?)')
    const result = stmt.run(actionTaken,blotterId)
    return {success: true, message: result}
  }catch(err){
    console.log("Error adding action taken", err)
    return {success: false, error: err}
  }
})

ipcMain.handle('blotter:updateActionTaken', async(event, actionId, actionTaken) => {
  try{
    const stmt = db.prepare('UPDATE action_taken SET description = ? WHERE action_taken_id = ?')
    const result = stmt.run(actionTaken, actionId)
    return { success: true, message: result}
  }catch(err){
    console.log("Error updating action taken", err)
    return { success: false, error: err}
  }
  
})

ipcMain.handle('blotter:actionTaken', async(event, blotterId) => {
  try{
    const stmt = db.prepare('SELECT * FROM action_taken WHERE blotter_id = ?')
    const result = stmt.all(blotterId)
    return { success: true, message: result}
  }catch(err){
    console.log("Error fetching action taken!", err)
    return  {success: false, error: err}
  }
})


ipcMain.handle('blotter:addWitnesses', async (event, blotterId, witnesses) => {
  try {
    const stmt = db.prepare('UPDATE blotter SET witnesses = ? WHERE blotter_id = ? ')
    const result = stmt.run(witnesses, blotterId)
    console.log('Check res', blotterId)
    return { success: result.changes > 0, message: result }
  } catch (err) {
    console.warn('Error check ', err)
    return { success: false, error: err }
  }
})
ipcMain.handle('blotter:saveAgreement', async (event, blotterId, agreementData) => {
  try {
    const stmt = db.prepare('UPDATE blotter SET mediation_agreement = ? WHERE blotter_id = ? ')
    const result = stmt.run(agreementData, blotterId)
    console.log('Check res', blotterId)
    return { success: result.changes > 0, message: result }
  } catch (err) {
    console.warn('Error check ', err)
    return { success: false, error: err }
  }
})

ipcMain.handle('blotter:saveConciliationAgreement', async (event, blotterId, agreementData) => {
  try {
    const stmt = db.prepare('UPDATE blotter SET conciliation_agreement = ? WHERE blotter_id = ? ')
    const result = stmt.run(agreementData, blotterId)
    console.log('Check res', blotterId)
    return { success: result.changes > 0, message: result }
  } catch (err) {
    console.warn('Error check ', err)
    return { success: false, error: err }
  }
})
ipcMain.handle('blotter:saveArbitrationAward', async (event, blotterId, awardData) => {
  try {
    const stmt = db.prepare('UPDATE blotter SET arbitration_award = ? WHERE blotter_id = ? ')
    const result = stmt.run(awardData, blotterId)
    console.log('Check res', blotterId)
    return { success: result.changes > 0, message: result }
  } catch (err) {
    console.warn('Error check ', err)
    return { success: false, error: err }
  }
})

ipcMain.handle('blotter:status', async(event, blotterStatus, blotterId) => {
  try{
    const stmt = db.prepare('UPDATE blotter SET case_status = ? WHERE blotter_id = ? ')
    const result = stmt.run(blotterStatus, blotterId)
    console.log("Status set")
    return { success: result.changes > 0, message: result}
  }catch(err){
    console.error("Status error",err)
    return {success:false, error:err}
  }
})

ipcMain.handle('blotter:setDate', async (event, hearingDate, blotterId) => {
  try {
    const stmt = db.prepare('UPDATE blotter SET hearing_datetime = ?, case_status = ? WHERE blotter_id = ? ')
    const result = stmt.run(hearingDate,'Hearing Scheduled', blotterId)
  //  console.log('Check res', blotterId)
    return { success: result.changes > 0, message: result }
  } catch (err) {
    console.warn('Error check ', err)
    return { success: false, error: err }
  }
})

ipcMain.handle('blotter:getAll', async () => {
  try {
    const rows = db.prepare("SELECT * FROM blotter WHERE blotter_type = 'Regular Blotter'").all()
    return { success: true, blotter: rows }
  } catch (err) {
    console.error('Error fetching blotter: ', err)
    return { success: false, error: 'Failed to fetch blotter' }
  }
})

ipcMain.handle('vawc:getAll', async () => {
  try {
    const rows = db.prepare("SELECT * FROM blotter WHERE blotter_type = 'VAWC'").all()
    return { success: true, blotter: rows }
  } catch (err) {
    console.error('Error fetching blotter: ', err)
    return { success: false, error: 'Failed to fetch blotter' }
  }
})

function isEmpty(value) {
  if (value === null || typeof value === 'undefined') {
    return true
  }
  if (typeof value === 'string') {
    return value.trim().length === 0
  }
  if (Array.isArray(value)) {
    return value.length === 0
  }
  if (typeof value === 'object') {
    return Object.keys(value).length === 0
  }
  return false
}



ipcMain.handle('blotter:add', async (event, blotterData) => {
  try {
    const year = new Date().getFullYear()

    const stmt_last = db.prepare(`
      SELECT blotter_case_no FROM blotter ORDER BY blotter_id DESC LIMIT 1
    `)
    const last = stmt_last.get()
    let nextNum = 1
    if (last && last.blotter_case_no) {
      const match = last.blotter_case_no.match(/-(\d+)$/)
      if (match) nextNum = parseInt(match[1]) + 1
    }
    const padded = String(nextNum).padStart(4, '0')
    const blotter_case_no = `${year}-${padded}`

    let complainantsFinal = '[]'
    if (!isEmpty(blotterData.complainants)) {
      complainantsFinal = JSON.stringify(blotterData.complainants)
    }
    if (!isEmpty(blotterData.complainants_resident)) {
      complainantsFinal = JSON.stringify(blotterData.complainants_resident)
    }

    const case_status = 'Reported/ New'

    const stmt = db.prepare(`
      INSERT INTO blotter (
        blotter_case_no,
        blotter_type, 
        complainants,
        respondents,
        incident_datetime,
        location,
        nature_of_complaint,
        description,
        case_status,
        created_by_user_id
      ) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    const incidentDatetime = `${blotterData.incident.date} ${blotterData.incident.time}`

    const info = stmt.run(
      blotter_case_no,
      blotterData.blotterType,
      complainantsFinal,
      JSON.stringify(blotterData.respondents),
      incidentDatetime,
      blotterData.incident.location,
      blotterData.incident.nature_of_case,
      blotterData.incident.description,
      case_status,
      blotterData.created_by_user_id
    )

    const respondentIds = blotterData.respondents
      .map((r) => r.resident_id)
      .filter((id) => id !== null && id !== undefined)

    const selectResidentStmt = db.prepare('SELECT tags FROM residents WHERE resident_id = ?')
    const updateResidentStmt = db.prepare('UPDATE residents SET tags = ? WHERE resident_id = ?')

    for (const id of respondentIds) {
      const resident = selectResidentStmt.get(id)
      let tags = []

      if (resident && resident.tags) {
        tags = resident.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0)
      }

      if (!tags.includes(case_status)) {
        tags.push(case_status)
      }

      const updatedTags = tags.join(', ')
      updateResidentStmt.run(updatedTags, id)
    }
    addLog(
      'ADD_BLOTTER',
      `Added blotter case no: ${blotter_case_no} filed by ${JSON.parse(complainantsFinal)
        .map((c) => c.name || c)
        .join(', ')} vs ${blotterData.respondents.map((r) => r.name).join(', ')}`,
      info.lastInsertRowid,
      blotterData.created_by_user_id
    )

    return { success: true, blotter_id: info.lastInsertRowid }
  } catch (err) {
    console.error('Error adding blotter: ', err)
    return { success: false, error: err.message || 'Failed to add blotter' }
  }
})

ipcMain.handle('blotter:edit', async (event, blotterData) => {
  try {

    let complainantsFinal = '[]'
    if (!isEmpty(blotterData.complainants)) {
      complainantsFinal = JSON.stringify(blotterData.complainants)
    }
    if (!isEmpty(blotterData.complainants_resident)) {
      complainantsFinal = JSON.stringify(blotterData.complainants_resident)
    }

    const stmt = db.prepare(`
      UPDATE blotter SET
        blotter_type = ?, 
        complainants = ?,
        respondents = ?,
        incident_datetime = ?,
        location = ?,
        nature_of_complaint = ?,
        description = ?
      WHERE blotter_id = ?
    `)

    const incidentDatetime = `${blotterData.incident.date} ${blotterData.incident.time}`

    const info = stmt.run(
      blotterData.blotterType,
      complainantsFinal,
      JSON.stringify(blotterData.respondents),
      incidentDatetime,
      blotterData.incident.location,
      blotterData.incident.nature_of_case,
      blotterData.incident.description,
      blotterData.blotter_id
    )


    addLog(
      'EDIT_BLOTTER',
      `Updated blotter case no: ${blotterData.blotter_case_no} filed by ${JSON.parse(complainantsFinal)
        .map((c) => c.name || c)
        .join(', ')} vs ${blotterData.respondents.map((r) => r.name).join(', ')}`,
      info.lastInsertRowid,
      blotterData.created_by_user_id
    )
    return { success: true, blotter_id: blotterData.blotter_id  }
  } catch (err) {
    console.error('Error adding blotter: ', err)
    return { success: false, error: err.message || 'Failed to add blotter' }
  }
 
})
