<template>
  <div>
    <!-- SEARCH -->
    <div class="flex justify-between mb-4">
      <div class="flex items-end">
        <label
          class="input flex items-center gap-2 border border-gray-300 rounded-md px-2 py-1 text-sm focus-within:ring focus-within:ring-blue-300"
        >
          <svg class="h-[1em] opacity-50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <g
              stroke-linejoin="round"
              stroke-linecap="round"
              stroke-width="2.5"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.3-4.3"></path>
            </g>
          </svg>
          <input
            type="search"
            v-model="search"
            class="grow focus:outline-none min-w-[300px]"
            placeholder="Search household/family head"
          />
          <kbd class="kbd kbd-sm">⌘</kbd>
          <kbd class="kbd kbd-sm">K</kbd>
        </label>
      </div>
      <div class="flex items-center justify-center gap-2">
        <button class="btn btn-sm btn-success rounded-lg text-white" @click="exportXLS">
          <svg
            class="w-5 h-5 text-gray-100 dark:text-white"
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
              d="M5 10V7.914a1 1 0 0 1 .293-.707l3.914-3.914A1 1 0 0 1 9.914 3H18a1 1 0 0 1 1 1v6M5 19v1a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1M10 3v4a1 1 0 0 1-1 1H5m2.665 9H6.647A1.647 1.647 0 0 1 5 15.353v-1.706A1.647 1.647 0 0 1 6.647 12h1.018M16 12l1.443 4.773L19 12m-6.057-.152-.943-.02a1.34 1.34 0 0 0-1.359 1.22 1.32 1.32 0 0 0 1.172 1.421l.536.059a1.273 1.273 0 0 1 1.226 1.718c-.2.571-.636.754-1.337.754h-1.13"
            /></svg>Excel
        </button>
        <button class="btn btn-sm btn-error rounded-lg text-white" @click="exportPDF">
          <svg
            class="w-5 h-5 text-gray-100 dark:text-white"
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
              d="M5 17v-5h1.5a1.5 1.5 0 1 1 0 3H5m12 2v-5h2m-2 3h2M5 10V7.914a1 1 0 0 1 .293-.707l3.914-3.914A1 1 0 0 1 9.914 3H18a1 1 0 0 1 1 1v6M5 19v1a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1M10 3v4a1 1 0 0 1-1 1H5m6 4v5h1.375A1.627 1.627 0 0 0 14 15.375v-1.75A1.627 1.627 0 0 0 12.375 12H11Z"
            /></svg>PDF
        </button>
      </div>
    </div>

    <!-- TABLE -->
    <div class="overflow-y-auto max-h-[65vh] rounded-box border border-base-content/5">
      <table class="table table-zebra w-full table-md">
        <thead class="bg-gray-200">
          <tr>
            <th @click="sortBy('household_head')" class="cursor-pointer">
              <div class="tooltip tooltip-right" data-tip="Sort household head">
                <div class="flex items-center">
                  Sort
                  <span v-if="sortField === 'household_head'">
                    <span v-if="sortDirection === 'asc'"
                      ><svg
                        class="w-4 h-4 text-gray-600 dark:text-white"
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
                          d="M12 19V5m0 14-4-4m4 4 4-4"
                        />
                      </svg>
                    </span>
                    <span v-else-if="sortDirection === 'desc'"
                      ><svg
                        class="w-4 h-4 text-gray-600 dark:text-white"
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
                          d="M12 6v13m0-13 4 4m-4-4-4 4"
                        />
                      </svg>
                    </span>
                  </span>
                </div>
              </div>
            </th>

            <th>Name / Information</th>
            <th>Gender</th>
            <th>DOB</th>
          </tr>
        </thead>

        <tbody>
          <!-- NO RESULTS -->
          <tr v-if="filteredCount === 0">
            <td colspan="4" class="text-center py-8">No results found.</td>
          </tr>

          <!-- PAGINATED HOUSEHOLDS -->
          <template v-for="household in paginatedHouseholds" :key="household.household_id">
            <!-- Household Head Row -->
            <tr>
              <td class="bg-gray-100">  
                <span class="flex items-center gap-2">
                  <svg
                    class="w-5 h-5 text-blue-400 dark:text-white"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill-rule="evenodd"
                      d="M11.293 3.293a1 1 0 0 1 1.414 0l6 6 2 2a1 1 0 0 1-1.414 1.414L19 12.414V19a2 2 0 0 1-2 2h-3a1 1 0 0 1-1-1v-3h-2v3a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2v-6.586l-.293.293a1 1 0 0 1-1.414-1.414l2-2 6-6Z"
                      clip-rule="evenodd"
                    />
                  </svg>
                  Household
                </span>
              </td>
              <td class="bg-gray-100">
                {{ household.housing_type }} / {{ household.ownership_status }} / Water:
                {{ household.water_system_status }}
                <br />
              </td>
              <td colspan="4" class="bg-gray-100 text-right">
                <button
                  class="btn btn-neutral btn-sm rounded-xl"
                  @click="viewEachHousehold(household.household_id)"
                >
                  View
                </button>
              </td>
            </tr>

            <!-- Families -->
            <template v-for="family in household.families" :key="family.family_id">
              <!-- Family Head -->
              <tr>
                <td class="pl-6">
                  <span class="flex items-center gap-2">
                    <svg
                      class="w-6 h-6 text-accent dark:text-white"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        fill-rule="evenodd"
                        d="M12 6a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm-1.5 8a4 4 0 0 0-4 4 2 2 0 0 0 2 2h7a2 2 0 0 0 2-2 4 4 0 0 0-4-4h-3Zm6.82-3.096a5.51 5.51 0 0 0-2.797-6.293 3.5 3.5 0 1 1 2.796 6.292ZM19.5 18h.5a2 2 0 0 0 2-2 4 4 0 0 0-4-4h-1.1a5.503 5.503 0 0 1-.471.762A5.998 5.998 0 0 1 19.5 18ZM4 7.5a3.5 3.5 0 0 1 5.477-2.889 5.5 5.5 0 0 0-2.796 6.293A3.501 3.501 0 0 1 4 7.5ZM7.1 12H6a4 4 0 0 0-4 4 2 2 0 0 0 2 2h.5a5.998 5.998 0 0 1 3.071-5.238A5.505 5.505 0 0 1 7.1 12Z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    Family Members
                  </span>
                </td>

                <td class="capitalize flex items-center py-2 justify-start">
                  <span
                    v-html="
                      getHouseholdType(
                        family.residents.find((r) => r.resident_id === family.family_head_id)
                      )
                    "
                  ></span>

                  <span
                    v-html="
                      highlight(
                        getResidentName(
                          family.residents.find((r) => r.resident_id === family.family_head_id)
                        )
                      )
                    "
                  ></span>
                </td>

                <td colspan="4"></td>
              </tr>

              <!-- Family Members (exclude head) -->
              <tr
                v-for="resident in family.residents.filter(
                  (r) => r.resident_id !== family.family_head_id
                )"
                :key="resident.resident_id"
              >
                <td class="pl-12"></td>
                <td class="capitalize">{{ resident.first_name }} {{ resident.last_name }}</td>
                <td>{{ resident.gender }}</td>
                <td>{{ resident.dob }}</td>
              </tr>
            </template>
          </template>
        </tbody>
      </table>
    </div>

    <!-- PAGINATION CONTROLS -->
    <div class="flex items-center justify-between mt-4 gap-4">
      <div class="flex items-center gap-2">
        <button class="btn btn-sm" :disabled="page === 1" @click="goToPage(1)">« First</button>
        <button class="btn btn-sm" :disabled="page === 1" @click="prevPage()">‹ Prev</button>

        <!-- show a few page buttons around current page -->
        <template v-for="p in pageButtons" :key="p">
          <button class="btn btn-sm" :class="{ 'btn-active': p === page }" @click="goToPage(p)">
            {{ p }}
          </button>
        </template>

        <button
          class="btn btn-sm"
          :disabled="page === totalPages || totalPages === 0"
          @click="nextPage()"
        >
          Next ›
        </button>
        <button
          class="btn btn-sm"
          :disabled="page === totalPages || totalPages === 0"
          @click="goToPage(totalPages)"
        >
          Last »
        </button>
      </div>

      <div class="flex items-center gap-3">
        <div class="text-sm text-muted">Page {{ page }} of {{ totalPages || 1 }}</div>

        <label class="flex items-center gap-2 text-sm">
          <span>Show</span>
          <select v-model="pageSizeSelect" class="select select-sm">
            <option v-for="opt in pageSizeOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </label>

        <div class="text-sm text-muted">Total households: {{ filteredCount }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useResidents } from '../../../../composables/useResidents'
import { exportHouseholdsToPDF } from '../../../../utils/exportPdf'
import { exportHouseholdsToExcel } from '../../../../utils/exportXls'

const { fetchHouseholds, households } = useResidents()
const sortField = ref('household_head') // default column to sort
const sortDirection = ref('asc') // asc | desc | null
const router = useRouter()
const search = ref('')
const page = ref(1)
const pageSizeSelect = ref(3) // can be number or 'all'

// page size options (includes "All")
const pageSizeOptions = [
  { value: 3, label: '3' },
  { value: 5, label: '5' },
  { value: 20, label: '20' },
  { value: 50, label: '50' },
  { value: 'all', label: 'All' }
]

// fetch data
onMounted(() => {
  fetchHouseholds()
})
const viewEachHousehold = (row) => {
  router.push({
    path: '/view-each-household',
    query: { id: row }
  })
}

const exportPDF = async() => {
  await fetchHouseholds()
  exportHouseholdsToPDF(households.value)
}

const exportXLS = async() => {
  await fetchHouseholds()
  exportHouseholdsToExcel(households.value)
}

// helper - get all residents in household flattened
const getAllResidents = (household) => {
  return household.families.flatMap((f) => f.residents || [])
}

// helper - get household head resident object (or null)
const getHouseholdHead = (household) => {
  const all = getAllResidents(household)
  return all.find((r) => r.resident_id === household.household_head_id) || null
}

const getResidentName = (resident) => {
  if (!resident) return 'Unknown'
  return `${resident.first_name} ${resident.last_name}`
}

// highlight match for display (used with v-html)
const highlight = (text) => {
  if (!search.value) return escapeHtml(text)
  const term = escapeRegExp(search.value.trim())
  return escapeHtml(text).replace(new RegExp(`(${term})`, 'gi'), '<mark>$1</mark>')
}

// escape helpers to avoid injecting raw content besides our intentional <mark>
function escapeHtml(unsafe) {
  if (!unsafe) return ''
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// getHouseholdType returns svg string for HEAD markers (safe, from code)
const getHouseholdType = (resident) => {
  if (!resident) return ''
  if (resident.household_type === 'Head') {
    return `<svg class="w-5 h-5 text-secondary dark:text-white mr-2" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12.4472 2.10557c-.2815-.14076-.6129-.14076-.8944 0L5.90482 4.92956l.37762.11119c.01131.00333.02257.00687.03376.0106L12 6.94594l5.6808-1.89361.3927-.13363-5.6263-2.81313ZM5 10V6.74803l.70053.20628L7 7.38747V10c0 .5523-.44772 1-1 1s-1-.4477-1-1Zm3-1c0-.42413.06601-.83285.18832-1.21643l3.49538 1.16514c.2053.06842.4272.06842.6325 0l3.4955-1.16514C15.934 8.16715 16 8.57587 16 9c0 2.2091-1.7909 4-4 4-2.20914 0-4-1.7909-4-4Z"/>
      <path d="M14.2996 13.2767c.2332-.2289.5636-.3294.8847-.2692C17.379 13.4191 19 15.4884 19 17.6488v2.1525c0 1.2289-1.0315 2.1428-2.2 2.1428H7.2c-1.16849 0-2.2-.9139-2.2-2.1428v-2.1525c0-2.1409 1.59079-4.1893 3.75163-4.6288.32214-.0655.65589.0315.89274.2595l2.34883 2.2606 2.3064-2.2634Z"/>
    </svg>`
  }
  if (resident.family_type === 'Head') {
    return `<svg class="w-5 h-5 mr-2 text-amber-400 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
      <path fill-rule="evenodd" d="M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-2 9a4 4 0 0 0-4 4v1a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-1a4 4 0 0 0-4-4H7Zm8-1a1 1 0 0 1 1-1h1v-1a1 1 0 1 1 2 0v1h1a1 1 0 1 1 0 2h-1v1a1 1 0 1 1-2 0v-1h-1a1 1 0 0 1-1-1Z" clip-rule="evenodd"/>
    </svg>`
  }
  return ''
}

/* -------------------------
   FILTER + SORT (DESC by household head)
   ------------------------- */
const filteredSortedHouseholds = computed(() => {
  const term = search.value.trim().toLowerCase()

  // -------------------------
  // 1. Filtering
  // -------------------------
  let list = (households.value || []).filter((h) => {
    if (!term) return true

    const all = getAllResidents(h)
    const householdHead = all.find((r) => r.resident_id === h.household_head_id)

    const householdHeadMatch =
      householdHead && getResidentName(householdHead).toLowerCase().includes(term)

    const familyHeadMatch = h.families.some((f) => {
      const fh = (f.residents || []).find((r) => r.resident_id === f.family_head_id)
      return fh && getResidentName(fh).toLowerCase().includes(term)
    })

    return householdHeadMatch || familyHeadMatch
  })

  // -------------------------
  // 2. Sorting (HEADERS)
  // -------------------------
  if (sortField.value && sortDirection.value) {
    list = [...list].sort((a, b) => {
      // special case: household_head → use name, not raw id
      if (sortField.value === 'household_head') {
        const headA = getHouseholdHead(a)
        const headB = getHouseholdHead(b)
        const nameA = headA ? getResidentName(headA).toLowerCase() : ''
        const nameB = headB ? getResidentName(headB).toLowerCase() : ''

        return sortDirection.value === 'asc'
          ? nameA.localeCompare(nameB)
          : nameB.localeCompare(nameA)
      }

      // default string sort
      const aVal = (a[sortField.value] || '').toString().toLowerCase()
      const bVal = (b[sortField.value] || '').toString().toLowerCase()

      return sortDirection.value === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
    })
  }

  return list
})

function sortBy(column) {
  if (sortField.value !== column) {
    sortField.value = column
    sortDirection.value = 'asc'
  } else {
    // rotate asc → desc → none → asc
    sortDirection.value =
      sortDirection.value === 'asc' ? 'desc' : sortDirection.value === 'desc' ? null : 'asc'
  }
}

/* -------------------------
   PAGINATION
   ------------------------- */
const filteredCount = computed(() => filteredSortedHouseholds.value.length)

const totalPages = computed(() => {
  if (pageSizeSelect.value === 'all') return filteredCount.value ? 1 : 0
  const size = Number(pageSizeSelect.value) || 1
  return Math.max(1, Math.ceil(filteredCount.value / size))
})

// ensure current page is within bounds
watch([filteredCount, pageSizeSelect], () => {
  page.value = 1
})

watch(page, (val) => {
  if (val < 1) page.value = 1
  if (totalPages.value && val > totalPages.value) page.value = totalPages.value
})

const paginatedHouseholds = computed(() => {
  const list = filteredSortedHouseholds.value
  if (pageSizeSelect.value === 'all') return list

  const size = Number(pageSizeSelect.value) || 10
  const start = (page.value - 1) * size
  return list.slice(start, start + size)
})

const pageButtons = computed(() => {
  const pages = totalPages.value
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)

  const current = page.value
  let start = Math.max(1, current - 3)
  let end = Math.min(pages, current + 3)

  if (start === 1) end = 7
  if (end === pages) start = pages - 6

  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

function goToPage(n) {
  if (!n) return
  page.value = Math.min(Math.max(1, n), totalPages.value || 1)
}
function prevPage() {
  if (page.value > 1) page.value--
}
function nextPage() {
  if (page.value < totalPages.value) page.value++
}
</script>
