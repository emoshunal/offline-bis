import { ref } from 'vue'
import { useUsers } from './useUsers'

const plain = (v) => JSON.parse(JSON.stringify(v))
const uid = () => useUsers().currentUser.value?.user_id ?? null

async function call(p) {
  const res = await p
  if (!res?.success) throw new Error(res?.error || 'Something went wrong')
  return res
}

export const SPECIES = ['Dog', 'Cat', 'Livestock', 'Poultry', 'Other']
export const PET_STATUSES = ['Active', 'Missing', 'Transferred', 'Deceased']
export const VACCINES = ['Anti-Rabies', '5-in-1 (DHPPi+L)', '4-in-1 (Cat)', 'Deworming', 'Other']

export function usePets() {
  const pets = ref([])
  const photos = ref({})
  const loading = ref(false)
  const error = ref('')

  const load = async () => {
    loading.value = true
    error.value = ''
    try {
      pets.value = (await call(window.api.petsList())).pets
      const ids = pets.value.filter((p) => p.has_photo).map((p) => p.pet_id)
      photos.value = ids.length ? (await call(window.api.petsPhotos(ids))).photos : {}
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  return { pets, photos, loading, error, load }
}

export const petsApi = {
  get: async (key) => (await call(window.api.petsGet(key))).pet,
  save: (pet) => call(window.api.petsSave(plain(pet), uid())),
  remove: (id) => call(window.api.petsDelete(id, uid())),
  addVaccination: (v) => call(window.api.petsAddVaccination(plain(v), uid())),
  deleteVaccination: (id) => call(window.api.petsDeleteVaccination(id, uid()))
}

export function ageFrom(birthDate) {
  if (!birthDate) return '—'
  const b = new Date(birthDate + 'T00:00:00')
  if (Number.isNaN(b.getTime())) return '—'
  const now = new Date()
  let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth())
  if (now.getDate() < b.getDate()) months--
  if (months < 0) return '—'
  if (months < 12) return `${months} mo`
  const y = Math.floor(months / 12)
  return `${y} yr${y > 1 ? 's' : ''}${months % 12 ? ` ${months % 12} mo` : ''}`
}

export const VAX_BADGE = {
  Vaccinated: 'badge-success',
  'Vaccination due': 'badge-warning',
  'Not vaccinated': 'badge-error badge-soft'
}

/** Resize an image file to at most `max` px and return a JPEG data URL. */
export function resizeImage(file, max = 480) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Could not read the image'))
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
