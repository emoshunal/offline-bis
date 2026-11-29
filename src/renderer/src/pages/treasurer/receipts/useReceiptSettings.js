import { ref } from 'vue'
import { treasuryApi } from '../../../composables/useTreasury'

const DEFAULTS = () => {
  const env = window.env || {}
  return {
    barangay: env.barangayName || '',
    municipality: env.barangayMunicipality || '',
    province: env.barangayProvince || '',
    contact: '',
    treasurer: '',
    footerNote: 'Keep this receipt as proof of payment.',
    logo: ''
  }
}

const settings = ref(DEFAULTS())

export function useReceiptSettings() {
  const loadSettings = async () => {
    const saved = await treasuryApi.getSettings()
    settings.value = { ...DEFAULTS(), ...Object.fromEntries(Object.entries(saved).filter(([, v]) => v !== null && v !== '')) }
    return settings.value
  }
  const saveSettings = async (values) => {
    await treasuryApi.saveSettings(values)
    settings.value = { ...settings.value, ...values }
  }
  return { settings, loadSettings, saveSettings, DEFAULTS }
}
