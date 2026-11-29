import { ref } from 'vue'

const blotter = ref([])
const actionTaken = ref([])
const loading = ref(false)
const error = ref(null)

export function useBlotter() {
  const loadStoredUser = () => {
    const stored = localStorage.getItem('user')
    if (stored) currentUser.value = JSON.parse(stored)
  }
  function safeParse(json) {
    if (Array.isArray(json)) return json
    try {
      return JSON.parse(json) || []
    } catch {
      return []
    }
  }

  const addActionTaken = async(actionTaken,blotterId) => {
      try{
        const response = await window.api.addActionTaken(actionTaken,blotterId)
        if(response.success){
          return response
        }
      }catch(err){
        console.error("Error adding action taken", err)
        return { success: false, message: err}
      }
  }

  const updateActionTaken = async(actionId, actionTaken) => {
      try{
        const response = await window.api.updateActionTaken(actionId, actionTaken)
        if(response.success){
          return response
        }
      }catch(err){
        console.error("Error updating action taken", err)
        return { success: false, message: err}
      }
  }

  const fetchActionTaken = async (blotterId) => {
    loading.value = true
    try{
      const response = await window.api.getActionTaken(blotterId)
      console.log("Action Taken composables: ", response)
      if(response.success) {
        actionTaken.value = response
      }
    }catch(error) {
      console.error("Failed to fetch action taken: ", error)
    }finally{
      loading.value = false
    }
  }
  const fetchBlotterRegular = async () => {
    loading.value = true
    try {
      const response = await window.api.getBlotterRegular()
      console.log('Fetched blotter: ', response)
      if (response.success) {
        blotter.value = response.blotter.map((r) => {
          return {
            ...r,
            respondents: safeParse(r.respondents),
            complainants: safeParse(r.complainants)
          }
        })
      }
    } catch (err) {
      console.error('Failed to fetch blotter: ', err)
    } finally {
      loading.value = false
    }
  }

  const refreshFor = (type) => (type === 'VAWC' ? fetchBlotterVawc() : fetchBlotterRegular())

  const fetchBlotterVawc = async () => {
    loading.value = true
    try {
      const response = await window.api.getBlotterVawc()
      console.log('Fetched blotter: ', response)
      if (response.success) {
        blotter.value = response.blotter.map((r) => ({
          ...r,
          respondents: safeParse(r.respondents),
          complainants: safeParse(r.complainants)
        }))
      } else {
        console.error('Failed to fetch blotter: ', response.error)
      }
    } catch (err) {
      console.error('Failed to fetch blotter: ', err)
    } finally {
      loading.value = false
    }
  }

  const updateBlotter = async (blotterData) => {

    try {
      const response = await window.api.updateBlotterData(JSON.parse(JSON.stringify(blotterData)))

      if (response.success) {
        refreshFor(blotterData.blotterType)
        return response
      } else {
        console.warn('Check repsonse ',response)
        return response.error
      }
    } catch (err) {
      console.error('Check response ', err)
      return {success: err}
      
    }
  }


  const addBlotter = async (blotterData) => {
    try {
      const response = await window.api.addBlotter(blotterData)
      if (response.success) {
        refreshFor(blotterData.blotterType)
        return true
      } else {
        return false
      }
    } catch (err) {

      return false
    }
  }

  const addWitnessToBlotter = async (blotterId,witnesses) => {
    try {
      const response = await window.api.addWitnessToBlotter(blotterId, witnesses)
      console.warn("check", response)
      if (response.success) {
        fetchBlotterRegular()
        return { success: response }
      }
      else {
        return { success: false }
      }
    }
    catch (error) {
      return { success: error }
    }
  }

  const setHearingDate = async (hearingDate, blotterId) => {
    try {
      const response = await window.api.setHearingDate(hearingDate, blotterId)

      console.warn(response)
      if (response.success) {
        return { success: true }
      } else {
       
        return { success: false }
      }
    } catch (error) {
      return { success: false }
    }
  }

  const setStatus = async (blotterStatus, blotterId) => {
    try {
      const response = await window.api.setStatus(blotterStatus, blotterId)

      console.warn(response)
      if (response.success) {
        return { success: true }
      } else {

        return { success: false }
      }
    } catch (error) {
      return { success: false }
    }
  }

  const saveAgreement = async (blotterId, terms, type) => {
    try {
      if(type === 'Conciliation Agreement'){
        const response = await window.api.saveConciliationAgreement(blotterId, terms)
        if (response.success) {
          return { success: true }
        } else {
          return { success: false }
        }
      }
      if(type === 'Mediation Agreement'){
        const response = await window.api.saveMediationAgreement(blotterId, terms)
        if (response.success) {
          return { success: true }
        } else {
          return { success: false }
        }
      }

      if(type === 'Arbitration Award'){
        const response = await window.api.saveArbitrationAward(blotterId, terms)
        if (response.success) {
          return { success: true }
        } else {
          return { success: false }
        }
      }
    } catch (error) {
      return { success: false }
    }
  }
  return {
    blotter,
    loading,
    actionTaken,
    loadStoredUser,
    fetchActionTaken,
    fetchBlotterRegular,
    fetchBlotterVawc,
    addBlotter,
    updateBlotter,
    setHearingDate,
    setStatus,
    saveAgreement,
    addWitnessToBlotter,
    addActionTaken,
    updateActionTaken
  }
}
