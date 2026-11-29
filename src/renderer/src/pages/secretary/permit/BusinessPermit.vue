<template>
  <div class="pt-8">
    <div class="breadcrumbs text-sm pb-8">
      <ul>
        <li style="font-family: satoshi">
          <a>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              class="h-4 w-4 stroke-current"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
              ></path>
            </svg>
            Home
          </a>
        </li>
        <li style="font-family: satoshi">
          <a>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              class="h-4 w-4 stroke-current"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
              ></path>
            </svg>
            Permit
          </a>
        </li>
        <li style="font-family: satoshi">
          <span class="inline-flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              class="h-4 w-4 stroke-current"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              ></path>
            </svg>
            Issuance
          </span>
        </li>
      </ul>
    </div>
    <div class="my-2 flex justify-between items-center">
      <button class="btn btn-accent btn-circle" @click="openAdd">
        <svg
          class="w-4 h-4 text-foreground dark:text-white"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M5 12h14m-7 7V5"
          />
        </svg>
      </button>
    </div>
    <div v-if="openModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div class="bg-white rounded-lg w-full max-w-lg p-6 relative">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-semibold">Add New Business Permit</h2>
          <button @click="closeModal" class="text-muted-foreground hover:text-foreground">✕</button>
        </div>

        <form @submit.prevent="submitPermit" class="space-y-4">
          <div class="flex flex-col">
            <label class="text-sm font-medium">Owner Name</label>
            <input
              v-model="form.owner_name"
              type="text"
              placeholder="Enter owner name"
              class="input input-bordered w-full capitalize"
              required
            />
          </div>

          <div class="flex flex-col">
            <label class="text-sm font-medium">Business Name</label>
            <input
              v-model="form.business_name"
              type="text"
              placeholder="Enter business name"
              class="input input-bordered w-full capitalize"
              required
            />
          </div>

          <div class="flex flex-col">
            <label class="text-sm font-medium">Building/House No, Building Name</label>
            <input
              v-model="building_no"
              type="text"
              placeholder="Enter building number and name"
              class="input input-bordered w-full capitalize"
              required
            />
          </div>
          <div class="flex flex-col">
            <label class="text-sm font-medium">Sitio</label>
            <input
              v-model="sitio"
              type="text"
              placeholder="Enter Sitio"
              class="input input-bordered w-full capitalize"
              required
            />
          </div>
          <div class="flex gap-3">
            <div class="flex-1 flex flex-col">
              <label class="text-sm font-medium">Business Type</label>
              <input
                v-model="form.business_type"
                type="text"
                placeholder="Sole Proprietorship / Partnership / Corp"
                class="input input-bordered w-full capitalize"
              />
            </div>

            <div class="flex-1 flex flex-col">
              <label class="text-sm font-medium">Nature of Business</label>
              <input
                v-model="form.nature_of_business"
                type="text"
                placeholder="e.g., Retail, Food, Service"
                class="input input-bordered w-full capitalize"
              />
            </div>
          </div>

          <div class="flex gap-3">
            <div class="flex-1 flex flex-col">
              <label class="text-sm font-medium">Date Issued</label>
              <input v-model="form.date_issued" type="date" class="input input-bordered w-full" />
            </div>

            <div class="flex-1 flex flex-col">
              <label class="text-sm font-medium">Validity Date</label>
              <input v-model="form.validity_date" type="date" class="input input-bordered w-full" />
            </div>
          </div>

          <div class="flex flex-col">
            <label class="text-sm font-medium">Remarks</label>
            <textarea
              v-model="form.remarks"
              class="textarea textarea-bordered w-full"
              rows="3"
              placeholder="Optional remarks"
            ></textarea>
          </div>

          <div class="flex justify-end gap-3 mt-4">
            <button type="button" @click="closeModal" class="btn btn-outline">Cancel</button>
            <button type="submit" class="btn btn-primary">
              {{ isEditing ? 'Update' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>
    <BusinessPermitTable @edit="openEdit" />
    <Snackbar ref="snackbar" />
  </div>
</template>

<script setup>
import { ref, reactive, toRaw } from 'vue'
import BusinessPermitTable from './components/BusinessPermitTable.vue'
import Snackbar from '../../../components/Snackbar.vue'
import { usePermit } from '../../../composables/usePermit'
import { useUsers } from '../../../composables/useUsers'
import { useRouter } from 'vue-router'

const { addPermit, updatePermit } = usePermit()
const openModal = ref(false)
const isEditing = ref(false)
const selectedId = ref(null)
const { currentUser } = useUsers()
const sitio = ref('')
const building_no = ref('')
const snackbar = ref(null)
const router = useRouter()

const form = reactive({
  owner_name: '',
  business_name: '',
  business_address: '',
  business_type: '',
  nature_of_business: '',
  date_issued: '',
  validity_date: '',
  status: 'Active',
  remarks: '',
  created_by_user_id: currentUser.value?.user_id
})

const resetForm = () => {
  Object.keys(form).forEach((key) => {
    form[key] = key === 'status' ? 'Active' : ''
  })
  sitio.value = ''
  building_no.value = ''
}

const openAdd = () => {
  isEditing.value = false
  selectedId.value = null
  resetForm()
  openModal.value = true
}

const openEdit = (data) => {
  isEditing.value = true
  selectedId.value = data.business_permit_id
  Object.assign(form, data)

  const parts = data.business_address.split('Sitio ')
  building_no.value = parts[0] || ''
  sitio.value = parts[1] || ''

  openModal.value = true
}

const closeModal = () => {
  openModal.value = false
  resetForm()
}
const submitPermit = async () => {
  form.business_address = `${building_no.value} Sitio ${sitio.value}`.trim()
  form.created_by_user_id = currentUser.value?.user_id
  const payload = JSON.parse(JSON.stringify(toRaw(form)))

  try {
    const jsonString = JSON.stringify(payload)
    const encoded = encodeURIComponent(jsonString)

    if (isEditing.value) {
      const res = await updatePermit(payload)
      if (!res?.success) throw new Error(res?.error || 'Update failed')
      snackbar.value.showSnackbar(`Business permit info was changed!`, 'success')
    } else {
      const response = await addPermit(payload)
      console.log(response)
      if (response?.success) {
        router.push({
          path: '/permit-preview-print',
          query: { data: encoded }
        })
      }
    }
   closeModal()
  } catch (err) {
    console.error(err)
    alert('Failed to add permit. Please try again.')
  }
}
</script>
<style scoped>
/* Optional: add subtle scroll inside modal for small screens */
div[role='dialog'] {
  max-height: 90vh;
  overflow-y: auto;
}
</style>
