<template>
  <div class="py-6 space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.25em] text-secondary">Transparency</p>
        <h1 class="text-3xl font-black tracking-tight">Full Disclosure Policy Board</h1>
        <p class="text-sm text-muted-foreground">
          Mandatory barangay financial and procurement documents (DILG / COA transparency).
        </p>
      </div>
      <button class="btn btn-primary btn-sm" @click="openForm()">+ Add Document</button>
    </div>

    <div v-if="error" role="alert" class="alert alert-error alert-soft text-sm">{{ error }}</div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="s in stats" :key="s.label" class="bg-base-100 border border-base-300 rounded-2xl p-4">
        <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{{ s.label }}</p>
        <p class="text-2xl font-black mt-1" :class="s.tone">{{ s.value }}</p>
      </div>
    </div>

    <div class="flex flex-wrap gap-3 items-center bg-base-100 border border-base-300 p-3 rounded-xl">
      <select v-model="categoryFilter" class="select select-sm w-48">
        <option value="">All categories</option>
        <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
      </select>
      <select v-model="statusFilter" class="select select-sm w-40">
        <option value="">Any status</option>
        <option>Posted</option>
        <option>Pending</option>
      </select>
      <span class="ml-auto text-xs text-muted-foreground">{{ filtered.length }} document(s)</span>
    </div>

    <div class="bg-base-100 border border-base-300 rounded-2xl shadow-sm overflow-x-auto">
      <table class="table table-zebra table-sm">
        <thead class="bg-muted/60">
          <tr><th>Document</th><th>Category</th><th>Period</th><th>Status</th><th>Date Posted</th><th class="text-right">Actions</th></tr>
        </thead>
        <tbody>
          <tr v-for="d in filtered" :key="d.document_id">
            <td class="font-semibold">{{ d.title }}<p v-if="d.remarks" class="text-[11px] text-muted-foreground">{{ d.remarks }}</p></td>
            <td><span class="badge badge-sm" :class="CAT_BADGE[d.category] || 'badge-ghost'">{{ d.category }}</span></td>
            <td>{{ d.period || '—' }}</td>
            <td><span class="badge badge-sm" :class="d.status === 'Posted' ? 'badge-success' : 'badge-warning'">{{ d.status }}</span></td>
            <td>{{ formatDate(d.date_posted) }}</td>
            <td class="text-right whitespace-nowrap">
              <button v-if="d.status !== 'Posted'" class="btn btn-xs btn-success btn-soft" @click="markPosted(d)">Mark Posted</button>
              <button class="btn btn-xs btn-ghost text-primary" @click="openForm(d)">Edit</button>
              <button class="btn btn-xs btn-ghost text-error" @click="remove(d)">Delete</button>
            </td>
          </tr>
          <tr v-if="!filtered.length">
            <td colspan="6" class="text-center py-10 text-muted-foreground">No documents match your filters.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <dialog ref="modalRef" class="modal">
      <div class="modal-box">
        <h3 class="text-lg font-black mb-1">{{ form.document_id ? 'Edit Document' : 'Add Document' }}</h3>
        <div class="flag-stripe -mx-6 mb-4"></div>
        <div v-if="formError" role="alert" class="alert alert-error alert-soft text-sm mb-3">{{ formError }}</div>
        <form class="grid grid-cols-2 gap-4" @submit.prevent="save">
          <label class="flex flex-col gap-1 col-span-2">
            <span class="text-xs font-bold">Document title <span class="text-error">*</span></span>
            <input v-model="form.title" class="input w-full" required />
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-xs font-bold">Category <span class="text-error">*</span></span>
            <select v-model="form.category" class="select w-full" required>
              <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
            </select>
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-xs font-bold">Period</span>
            <input v-model="form.period" class="input w-full" placeholder="e.g. 2026, 2026 Q2" />
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-xs font-bold">Status</span>
            <select v-model="form.status" class="select w-full">
              <option>Pending</option>
              <option>Posted</option>
            </select>
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-xs font-bold">Date posted</span>
            <input v-model="form.date_posted" type="date" class="input w-full" :disabled="form.status !== 'Posted'" />
          </label>
          <label class="flex flex-col gap-1 col-span-2">
            <span class="text-xs font-bold">Reference no. / remarks</span>
            <input v-model="form.remarks" class="input w-full" />
          </label>
          <div class="modal-action col-span-2">
            <button type="button" class="btn btn-ghost" @click="close">Cancel</button>
            <button class="btn btn-primary" :disabled="saving">
              <span v-if="saving" class="loading loading-spinner loading-xs"></span>Save
            </button>
          </div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>close</button></form>
    </dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUsers } from '../../../composables/useUsers'
import { formatDate } from '../../../composables/useTreasury'

const CATEGORIES = ['Budget', 'Financial', 'Procurement', 'Planning', 'Other']
const CAT_BADGE = { Budget: 'badge-primary', Financial: 'badge-info', Procurement: 'badge-warning', Planning: 'badge-secondary' }

const { currentUser } = useUsers()
const uid = () => currentUser.value?.user_id ?? null

const documents = ref([])
const error = ref('')
const categoryFilter = ref('')
const statusFilter = ref('')

const modalRef = ref(null)
const form = ref({})
const formError = ref('')
const saving = ref(false)

const filtered = computed(() =>
  documents.value.filter(
    (d) => (!categoryFilter.value || d.category === categoryFilter.value) && (!statusFilter.value || d.status === statusFilter.value)
  )
)

const stats = computed(() => {
  const posted = documents.value.filter((d) => d.status === 'Posted').length
  const total = documents.value.length
  return [
    { label: 'Total Documents', value: total },
    { label: 'Posted', value: posted, tone: 'text-success' },
    { label: 'Pending', value: total - posted, tone: 'text-warning' },
    { label: 'Compliance', value: total ? `${Math.round((posted / total) * 100)}%` : '—', tone: 'text-primary' }
  ]
})

async function load() {
  error.value = ''
  const res = await window.api.disclosureList()
  if (res.success) documents.value = res.documents
  else error.value = res.error
}

function openForm(doc) {
  formError.value = ''
  form.value = doc ? { ...doc } : { title: '', category: 'Financial', period: '', status: 'Pending', date_posted: '', remarks: '' }
  modalRef.value?.showModal()
}
function close() {
  modalRef.value?.close()
}

async function save() {
  formError.value = ''
  saving.value = true
  try {
    const res = await window.api.disclosureSave(JSON.parse(JSON.stringify(form.value)), uid())
    if (!res.success) throw new Error(res.error)
    close()
    await load()
  } catch (err) {
    formError.value = err.message
  } finally {
    saving.value = false
  }
}

async function markPosted(d) {
  const res = await window.api.disclosureSave({ ...d, status: 'Posted' }, uid())
  if (res.success) await load()
  else error.value = res.error
}

async function remove(d) {
  if (!confirm(`Delete "${d.title}"?`)) return
  const res = await window.api.disclosureDelete(d.document_id, uid())
  if (res.success) await load()
  else error.value = res.error
}

onMounted(load)
</script>
