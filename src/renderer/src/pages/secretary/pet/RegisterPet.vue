<template>
  <div class="py-6 space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.25em] text-secondary">Animal Tracking</p>
        <h1 class="text-3xl font-black tracking-tight">Pet &amp; Animal Registry</h1>
        <p class="text-sm text-muted-foreground">Registered animals, owners and anti-rabies vaccination status.</p>
      </div>
      <div class="flex gap-2">
        <button class="btn btn-ghost btn-sm" :disabled="!filtered.length" @click="exportCsv">Export CSV</button>
        <RouterLink to="/scanner" class="btn btn-sm btn-outline btn-primary">Scan QR Tag</RouterLink>
        <RouterLink to="/register-animal" class="btn btn-sm btn-primary">+ Register Animal</RouterLink>
      </div>
    </div>

    <div v-if="error" role="alert" class="alert alert-error alert-soft text-sm">{{ error }}</div>
    <div v-if="savedMsg" role="alert" class="alert alert-success alert-soft text-sm">{{ savedMsg }}</div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <button
        v-for="s in stats"
        :key="s.label"
        class="text-left relative overflow-hidden bg-base-100 border border-base-300 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all"
        @click="s.apply && s.apply()"
      >
        <div class="absolute inset-x-0 top-0 h-1" :class="s.bar"></div>
        <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{{ s.label }}</p>
        <p class="text-3xl font-black mt-1" :class="s.tone">{{ s.value }}</p>
        <p class="text-xs text-muted-foreground mt-1">{{ s.note }}</p>
      </button>
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap gap-3 items-center bg-base-100 border border-base-300 p-3 rounded-xl">
      <label class="input input-sm w-full sm:w-80">
        <svg class="h-4 w-4 opacity-50" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
        <input v-model="q" type="search" placeholder="Search name, owner, registration no., breed" />
      </label>
      <select v-model="species" class="select select-sm w-40">
        <option value="">All species</option>
        <option v-for="s in SPECIES" :key="s">{{ s }}</option>
      </select>
      <select v-model="vaxFilter" class="select select-sm w-44">
        <option value="">Any vaccination</option>
        <option>Vaccinated</option>
        <option>Vaccination due</option>
        <option>Not vaccinated</option>
      </select>
      <select v-model="statusFilter" class="select select-sm w-36">
        <option value="">Any status</option>
        <option v-for="s in PET_STATUSES" :key="s">{{ s }}</option>
      </select>
      <button class="btn btn-sm btn-ghost" @click="resetFilters">Reset</button>
      <span class="ml-auto text-xs text-muted-foreground">{{ filtered.length }} of {{ pets.length }}</span>
    </div>

    <!-- List -->
    <div class="bg-base-100 border border-base-300 rounded-2xl shadow-sm overflow-x-auto">
      <table class="table">
        <thead class="bg-muted/60">
          <tr>
            <th>Animal</th>
            <th>Registration No.</th>
            <th>Owner</th>
            <th>Anti-Rabies</th>
            <th>Status</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading && !pets.length">
            <td colspan="6" class="text-center py-10"><span class="loading loading-spinner text-primary"></span></td>
          </tr>
          <tr v-for="p in filtered" :key="p.pet_id" class="hover:bg-primary/5 cursor-pointer" @click="profile.open(p.pet_id)">
            <td>
              <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-xl bg-base-200 overflow-hidden grid place-items-center shrink-0">
                  <img v-if="photos[p.pet_id]" :src="photos[p.pet_id]" class="w-full h-full object-cover" />
                  <span v-else class="text-xl">{{ speciesIcon(p.species) }}</span>
                </div>
                <div>
                  <p class="font-black">{{ p.name }}</p>
                  <p class="text-xs text-muted-foreground">{{ p.species }}{{ p.breed ? ' · ' + p.breed : '' }} · {{ ageFrom(p.birth_date) }}</p>
                </div>
              </div>
            </td>
            <td class="font-mono text-xs">{{ p.registration_no }}</td>
            <td>
              <p class="font-semibold">{{ p.owner_name }}</p>
              <p class="text-xs text-muted-foreground">{{ p.owner_contact || '' }}</p>
            </td>
            <td>
              <span class="badge badge-sm" :class="VAX_BADGE[p.vaccination_status]">{{ p.vaccination_status }}</span>
              <p v-if="p.rabies_next_due" class="text-[11px] text-muted-foreground mt-0.5">Next: {{ formatDate(p.rabies_next_due) }}</p>
            </td>
            <td><span class="badge badge-sm" :class="p.status === 'Active' ? 'badge-ghost' : 'badge-warning'">{{ p.status }}</span></td>
            <td class="text-right whitespace-nowrap" @click.stop>
              <button class="btn btn-xs btn-ghost text-primary" @click="profile.open(p.pet_id)">View</button>
              <RouterLink :to="`/pet-tag/${p.pet_id}`" class="btn btn-xs btn-ghost">ID Tag</RouterLink>
              <RouterLink :to="`/register-animal?id=${p.pet_id}`" class="btn btn-xs btn-ghost">Edit</RouterLink>
            </td>
          </tr>
          <tr v-if="!loading && !filtered.length">
            <td colspan="6" class="text-center py-12 text-muted-foreground">
              <template v-if="pets.length">No animals match your filters.</template>
              <template v-else>
                No animals registered yet.
                <RouterLink to="/register-animal" class="link link-primary">Register the first one</RouterLink>.
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <PetProfileDialog ref="profile" @changed="load" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { saveAs } from 'file-saver'
import PetProfileDialog from './components/PetProfileDialog.vue'
import { usePets, ageFrom, VAX_BADGE, SPECIES, PET_STATUSES } from '../../../composables/usePets'
import { formatDate } from '../../../composables/useTreasury'

const route = useRoute()
const router = useRouter()
const { pets, photos, loading, error, load } = usePets()
const profile = ref(null)
const savedMsg = ref('')

const q = ref('')
const species = ref('')
const vaxFilter = ref('')
const statusFilter = ref('Active')

const speciesIcon = (s) => ({ Dog: '🐕', Cat: '🐈', Livestock: '🐄', Poultry: '🐓' })[s] || '🐾'

const filtered = computed(() => {
  const term = q.value.trim().toLowerCase()
  return pets.value.filter((p) => {
    if (species.value && p.species !== species.value) return false
    if (vaxFilter.value && p.vaccination_status !== vaxFilter.value) return false
    if (statusFilter.value && p.status !== statusFilter.value) return false
    if (!term) return true
    return [p.name, p.owner_name, p.registration_no, p.breed, p.owner_contact]
      .some((v) => String(v || '').toLowerCase().includes(term))
  })
})

const stats = computed(() => {
  const active = pets.value.filter((p) => p.status === 'Active')
  const count = (fn) => active.filter(fn).length
  const vaccinated = count((p) => p.vaccination_status === 'Vaccinated')
  const pct = (n) => (active.length ? `${Math.round((n / active.length) * 100)}%` : '—')
  const dogsCats = count((p) => p.species === 'Dog' || p.species === 'Cat')
  return [
    {
      label: 'Active Animals',
      value: active.length.toLocaleString(),
      note: `${pets.value.length - active.length} inactive record(s)`,
      bar: 'bg-primary',
      apply: () => resetFilters()
    },
    {
      label: 'Dogs & Cats',
      value: dogsCats.toLocaleString(),
      note: `${count((p) => p.species === 'Dog')} dogs · ${count((p) => p.species === 'Cat')} cats`,
      bar: 'bg-primary',
      tone: 'text-primary'
    },
    {
      label: 'Rabies Vaccination Rate',
      value: pct(vaccinated),
      note: `${vaccinated} of ${active.length} currently covered`,
      bar: 'bg-success',
      tone: 'text-success',
      apply: () => { resetFilters(); vaxFilter.value = 'Vaccinated' }
    },
    {
      label: 'Needs Vaccination',
      value: (active.length - vaccinated).toLocaleString(),
      note: 'Due or never vaccinated · click to list',
      bar: 'bg-secondary',
      tone: 'text-secondary',
      apply: () => { resetFilters(); vaxFilter.value = 'Not vaccinated' }
    }
  ]
})

function resetFilters() {
  q.value = ''
  species.value = ''
  vaxFilter.value = ''
  statusFilter.value = 'Active'
}

function exportCsv() {
  const head = ['Registration No.', 'Name', 'Species', 'Breed', 'Sex', 'Birth Date', 'Color', 'Owner', 'Contact', 'Address', 'Anti-Rabies Status', 'Last Anti-Rabies', 'Next Due', 'Status']
  const rows = filtered.value.map((p) => [p.registration_no, p.name, p.species, p.breed, p.sex, p.birth_date, p.color, p.owner_name, p.owner_contact, p.owner_address, p.vaccination_status, p.last_rabies_date, p.rabies_next_due, p.status])
  const csv = [head, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
  saveAs(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), `animal-registry-${new Date().toISOString().slice(0, 10)}.csv`)
}

onMounted(async () => {
  await load()
  if (route.query.saved) {
    const p = pets.value.find((x) => String(x.pet_id) === String(route.query.saved))
    if (p) savedMsg.value = `${p.name} saved as ${p.registration_no}.`
    router.replace({ query: {} })
  }
})
</script>
