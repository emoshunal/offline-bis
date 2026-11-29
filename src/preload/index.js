import { contextBridge, ipcRenderer} from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {

   //admin api
  addUser: (user) => ipcRenderer.invoke('user:add', user),
  getAllUsers: () => ipcRenderer.invoke('user:getAll'),
  updateUser: (user) => ipcRenderer.invoke('user:update', user),
  deleteUser: (user_id) => ipcRenderer.invoke('user:delete', user_id),
  toggleUserStatus: (user_id) => ipcRenderer.invoke('user:toggleStatus', user_id),
  loginUser: (credentials) => ipcRenderer.invoke('user:login', credentials),
  addUnit: (unit) => ipcRenderer.invoke('unit:add', unit),
  getUnit: () => ipcRenderer.invoke('unit:getAll'),
  updateUnit: (unit) => ipcRenderer.invoke('unit:update', unit),
  deleteUnit: (unit_id) => ipcRenderer.invoke('unit:delete', unit_id),


  getAllResidents: () => ipcRenderer.invoke('resident:getAllRecords'),
  updateResidentRemarks: (residents) => ipcRenderer.invoke('resident:updateRemarks', residents),
  addResident: (residents) => ipcRenderer.invoke('resident:add', residents),
  searchHouseholdHead: (search) => ipcRenderer.invoke('household:search', search),
  searchResident: (search) => ipcRenderer.invoke('resident:search', search),
  getAllHouseholds: () => ipcRenderer.invoke('household:getAll'),
  getHouseholdById: (householdId) => ipcRenderer.invoke('household:getById', householdId),
  getFamily: (residentId) => ipcRenderer.invoke('family:getFamily', residentId),
  searchFamilyHead: (search) => ipcRenderer.invoke('family:search', search),
  addCertification: (certification) => ipcRenderer.invoke('certification:add', certification),
  editCertification: (certification) => ipcRenderer.invoke('certification:edit', certification),
  getAllCerts: (type) => ipcRenderer.invoke('certification:getAll', type),
  printToPDF: (options) => ipcRenderer.invoke('print-to-pdf', options),
  printElementToPDF: (payload) => ipcRenderer.invoke('print-element-to-pdf', payload),
  getBlotterRegular:(blotter) => ipcRenderer.invoke('blotter:getAll', blotter),
  getBlotterVawc: (blotter) => ipcRenderer.invoke('vawc:getAll', blotter),
  setHearingDate:(hearingDate,blotterId) => ipcRenderer.invoke('blotter:setDate', hearingDate,blotterId),
  setStatus:(blotterStatus, blotterId) => ipcRenderer.invoke('blotter:status', blotterStatus, blotterId),
  getBusinessPermit: () => ipcRenderer.invoke('permit:getAll'),
  addBusinessPermit:(permit) => ipcRenderer.invoke('permit:add', permit),
  editBusinessPermit:(permit) => ipcRenderer.invoke('permit:edit',permit),  
  deleteBusinessPermit:(currentUserId, selectedId) => ipcRenderer.invoke('permit:delete', currentUserId, selectedId),
  addBlotter: (blotterData) => ipcRenderer.invoke('blotter:add', blotterData),
  updateBlotterData: (blotterData) => ipcRenderer.invoke('blotter:edit',blotterData),
  addWitnessToBlotter:(blotterId, witnesses) => ipcRenderer.invoke('blotter:addWitnesses', blotterId, witnesses),
  getActionTaken:(blotterId) => ipcRenderer.invoke('blotter:actionTaken', blotterId),
  addActionTaken:(actionTaken,blotterId) => ipcRenderer.invoke('blotter:addActionTaken',actionTaken,blotterId),
  updateActionTaken:(actionId,actionTaken) => ipcRenderer.invoke('blotter:updateActionTaken', actionId,actionTaken),
  saveMediationAgreement:(blotterId, agreementData) => ipcRenderer.invoke('blotter:saveAgreement', blotterId,agreementData),
  saveConciliationAgreement:(blotterId, agreementData) => ipcRenderer.invoke('blotter:saveConciliationAgreement', blotterId,agreementData),
  saveArbitrationAward:(blotterId, awardData) => ipcRenderer.invoke('blotter:saveArbitrationAward', blotterId,awardData),
  getRemarks:(residentId) => ipcRenderer.invoke('remarks:getResident', residentId),
  deleteResident: (residentId,currentUserId) => ipcRenderer.invoke('resident:delete', residentId,currentUserId),
  getAllLogs: () => ipcRenderer.invoke('logs:getAll'),

// Print pdf
  generatePdf: (html) => ipcRenderer.invoke('generate-pdf', html),


  // stats
  getDashboardSummary: () => ipcRenderer.invoke('dashboard:summary'),

  // Treasury
  treasuryList: (entity) => ipcRenderer.invoke('treasury:list', entity),
  treasurySave: (entity, row, userId) => ipcRenderer.invoke('treasury:save', entity, row, userId),
  treasuryDelete: (entity, id, userId) => ipcRenderer.invoke('treasury:delete', entity, id, userId),
  treasuryNextNumbers: (date) => ipcRenderer.invoke('treasury:nextNumbers', date),
  treasuryVoidCollection: (id, reason, userId) => ipcRenderer.invoke('treasury:voidCollection', id, reason, userId),
  treasuryPayPermitFee: (feeId, payment, userId) => ipcRenderer.invoke('treasury:payPermitFee', feeId, payment, userId),
  treasuryLookups: () => ipcRenderer.invoke('treasury:lookups'),
  treasuryGetSettings: () => ipcRenderer.invoke('treasury:getSettings'),
  treasurySaveSettings: (settings, userId) => ipcRenderer.invoke('treasury:saveSettings', settings, userId),
  treasuryGetMonthlyReport: (year, month) => ipcRenderer.invoke('treasury:getMonthlyReport', year, month),
  treasurySaveMonthlyReport: (report, userId) => ipcRenderer.invoke('treasury:saveMonthlyReport', report, userId),
  treasurySummary: (params) => ipcRenderer.invoke('treasury:summary', params),
  backupDatabase: (userId) => ipcRenderer.invoke('db:backup', userId),

  // Full Disclosure Policy board
  disclosureList: () => ipcRenderer.invoke('disclosure:list'),
  disclosureSave: (doc, userId) => ipcRenderer.invoke('disclosure:save', doc, userId),
  disclosureDelete: (id, userId) => ipcRenderer.invoke('disclosure:delete', id, userId),

  // Pet / animal registry
  petsList: () => ipcRenderer.invoke('pets:list'),
  petsPhotos: (ids) => ipcRenderer.invoke('pets:photos', ids),
  petsGet: (idOrRegNo) => ipcRenderer.invoke('pets:get', idOrRegNo),
  petsSave: (pet, userId) => ipcRenderer.invoke('pets:save', pet, userId),
  petsDelete: (id, userId) => ipcRenderer.invoke('pets:delete', id, userId),
  petsAddVaccination: (v, userId) => ipcRenderer.invoke('pets:addVaccination', v, userId),
  petsDeleteVaccination: (id, userId) => ipcRenderer.invoke('pets:deleteVaccination', id, userId),
  countFamilyMembers: (familyId) => ipcRenderer.invoke('stats:getFamily', familyId),
  countVotersInFamily: (familyId) => ipcRenderer.invoke('stats:votersInFamily', familyId)
}

const env = {
  barangayName: process.env.VITE_BARANGAY_NAME,
  barangayUnit: process.env.VITE_BARANGAY_UNIT,
  barangayChairman: process.env.VITE_BARANGAY_CHAIRMAN,
  barangayMunicipality: process.env.VITE_MUNICIPALITY,
  barangayProvince: process.env.VITE_PROVINCE,
  luponChairman: process.env.VITE_LUPON_CHAIRMAN,

  appVersion: process.env.VITE_BARANGAY_INFO_SYS_VERSION
}

// Use `contextBridge` APIs to expose Electron APIs t
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
    contextBridge.exposeInMainWorld('env', env)

  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
  window.env = env
}
