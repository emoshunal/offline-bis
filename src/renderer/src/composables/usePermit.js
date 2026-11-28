import { ref } from 'vue'

const permit = ref([])
const loading = ref(false)
const error = ref(null)

export function usePermit() {
  const loadStoredUser = () => {
    const stored = localStorage.getItem('user')
    if (stored) currentUser.value = JSON.parse(stored)
  }

  const fetchPermit = async () => {
    loading.value = true
    try {
      const response = await window.api.getBusinessPermit()
      console.log('Fetched blotter: ', response)
      if (response.success) {
        permit.value = response.blotter
        console.log('Blotter updated: ', permit.value)
      } else {
        console.error('Failed to fetch blotter: ', response.error)
      }
    } catch (err) {
      console.error('Failed to fetch blotter: ', err)
    } finally {
      loading.value = false
    }
  }

  const addPermit = async (formData) => {
    try {
      const res = await window.api.addBusinessPermit(formData)
      await fetchPermit()
      return res
    } catch (err) {
      console.error('Error adding business permit', err)
    }
  }

  const updatePermit = async (formData) => {
    try{
      const res = await window.api.editBusinessPermit(formData)
      await fetchPermit()
      return res
    }catch(err){
      console.error('Error updating business permit', err)
    }
  }

  const deletePermit = async (currentUserId, selectedId) => {
    loading.value = true
    try{
      const res = await window.api.deleteBusinessPermit(currentUserId, selectedId)
      return res
    }catch(error) {
      console.error('Error deleting permit ' , error)
    }finally{
      loading.value = false
    }
  }

  return {
    permit,
    loading,
    loadStoredUser,
    fetchPermit,
    addPermit,
    updatePermit,
    deletePermit
  }
}
