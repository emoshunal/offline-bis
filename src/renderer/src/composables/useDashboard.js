import { ref } from 'vue'

// Shared across all dashboard widgets so the data is fetched once per refresh.
const summary = ref(null)
const loading = ref(false)
const error = ref('')

export function useDashboard() {
  const loadSummary = async () => {
    loading.value = true
    error.value = ''
    try {
      const response = await window.api.getDashboardSummary()
      if (response.success) {
        summary.value = response.summary
      } else {
        error.value = response.error || 'Failed to load dashboard data'
      }
    } catch (err) {
      error.value = err.message || 'Failed to load dashboard data'
    } finally {
      loading.value = false
    }
  }

  const countFamilyMembers = async (familyId) => {
    try {
      const response = await window.api.countFamilyMembers(familyId)
      return response.count.count
    } catch (err) {
      console.error('Failed to count family members:', err)
    }
  }

  const countVotersInFamily = async (familyId) => {
    try {
      const response = await window.api.countVotersInFamily(familyId)
      return response.count.count
    } catch (err) {
      console.error('Failed to count voters in family:', err)
    }
  }

  return {
    summary,
    loading,
    error,
    loadSummary,
    countFamilyMembers,
    countVotersInFamily
  }
}
