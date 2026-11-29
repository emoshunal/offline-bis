<template>
  <div
    class="flex flex-col lg:flex-row justify-between items-center p-6 gap-4 border-b border-gray-50 bg-white"
  >
    <div class="flex items-center gap-2 bg-muted p-1.5 border border-hair">
      <div class="flex items-center px-3 gap-2">
        <span class="text-[10px] font-black uppercase text-muted-foreground">From</span>
        <input
          type="date"
          v-model="startDate"
          class="bg-transparent text-xs font-bold focus:outline-none"
        />
      </div>
      <div class="h-4 w-[1px] bg-gray-200"></div>
      <div class="flex items-center px-3 gap-2">
        <span class="text-[10px] font-black uppercase text-muted-foreground">To</span>
        <input
          type="date"
          v-model="endDate"
          class="bg-transparent text-xs font-bold focus:outline-none"
        />
      </div>
      <button
        v-if="startDate || endDate"
        @click="clearDateRange"
        class="btn btn-ghost btn-xs font-black text-red-500 hover:bg-red-50 rounded-lg"
      >
        Clear
      </button>
    </div>

    <div class="relative w-full lg:w-72">
      <div class="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="3"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </div>
      <input
        type="search"
        v-model="searchQuery"
        placeholder="Search blotter records..."
        class="input input-bordered w-full pl-12 rounded-2xl bg-muted border-hair focus:ring-1 focus:ring-gray-600/20 text-sm font-medium"
      />
    </div>
  </div>

  <div class="p-2 bg-white rounded-b-2xl shadow-sm overflow-hidden">
    <vue-good-table
      :columns="columns"
      :rows="filteredRows"
      :pagination-options="{
        enabled: true,
        perPage: 10,
        position: 'bottom',
        perPageDropdown: [10, 20, 50]
      }"
      style-class="vgt-table custom-vgt"
    >
      <template #table-row="props">
        <div v-if="props.column.field === 'actions'" class="dropdown dropdown-left dropdown-end">
          <div tabindex="0" role="button" class="btn btn-ghost btn-xs btn-circle m-1">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 12h.01M12 12h.01M18 12h.01"
              />
            </svg>
          </div>
          <ul
            tabindex="0"
            class="dropdown-content menu bg-base-100 rounded-box z-[50] w-40 p-2 shadow-2xl border border-hair"
          >
            <li><a @click="openModal(props.row)" class="font-bold">View Record</a></li>
            <li><a @click="editBlotter(props.row)" class="font-bold">Edit Record</a></li>
            <div class="divider my-0"></div>
            <li>
              <a @click="printBlotterModal(props.row)" class="text-blue-600 font-bold"
                >Print Preview</a
              >
            </li>
          </ul>
        </div>

        <span v-else-if="props.column.field === 'case_status'">
          <div :class="getStatusClass(props.row.case_status)">
            {{ props.row.case_status || 'N/A' }}
          </div>
        </span>

        <span
          v-else-if="props.column.field === 'complainants' || props.column.field === 'respondents'"
          class="capitalize font-black text-foreground text-xs"
        >
          {{ formatPeople(props.row[props.column.field]) }}
        </span>

        <span
          v-else-if="props.column.field === 'location'"
          class="text-xs font-bold text-foreground capitalize"
        >
          {{ props.row.location }}
        </span>

        <span
          v-else-if="['incident_datetime', 'hearing_datetime'].includes(props.column.field)"
          class="text-[11px] font-mono font-bold text-muted-foreground"
        >
          <span class="block">{{
            formatDateTime(props.row[props.column.field]).split('\n')[0]
          }}</span>
          <span class="text-muted-foreground font-medium">{{
            formatDateTime(props.row[props.column.field]).split('\n')[1]
          }}</span>
        </span>

        <span v-else class="text-xs font-medium">
          {{ props.formattedRow[props.column.field] }}
        </span>
      </template>
    </vue-good-table>
  </div>
<dialog ref="modal" class="modal">
    <div class="modal-box max-w-5xl p-0 overflow-hidden bg-white border border-hair rounded-2xl shadow-2xl flex flex-col max-h-[95vh]">
      
      <div class="sticky top-0 z-20 flex flex-col md:flex-row justify-between items-start md:items-center p-6 bg-white border-b border-gray-50">
        <div class="flex flex-col gap-0.5">
          <h3 class="text-xl font-black tracking-tight text-foreground uppercase">Blotter Record Details</h3>
          <p class="text-xs font-bold text-muted-foreground uppercase tracking-widest">Case Management System</p>
        </div>
        
        <div class="flex items-center gap-2 mt-4 md:mt-0">
          <div class="join bg-muted border border-hair p-1 rounded-xl">
            <button @click="statusModal(selectedBlotter.blotter_id, 'regular blotter')" 
                    class="join-item btn btn-ghost btn-xs font-black text-[10px] uppercase hover:bg-white">
              Status
            </button>
            <div class="w-[1px] h-3 bg-gray-200 self-center"></div>
            <button @click="schedModal(selectedBlotter.blotter_id)" 
                    class="join-item btn btn-ghost btn-xs font-black text-[10px] uppercase hover:bg-white">
              {{ schedDateBtn ? 'Schedule' : 'Reschedule' }}
            </button>
            <div class="w-[1px] h-3 bg-gray-200 self-center"></div>
            <button @click="actionTakenModal(selectedBlotter.blotter_id)" 
                    class="join-item btn btn-ghost btn-xs font-black text-[10px] uppercase hover:bg-white">
              Action
            </button>
            <div class="w-[1px] h-3 bg-gray-200 self-center"></div>
            <button @click="openWitnessModal(selectedBlotter)" 
                    class="join-item btn btn-ghost btn-xs font-black text-[10px] uppercase hover:bg-white">
              Witness
            </button>
          </div>
          
          <form method="dialog">
            <button class="btn btn-sm btn-circle btn-ghost hover:bg-red-50 hover:text-red-500 transition-colors">✕</button>
          </form>
        </div>
      </div>

      <div v-if="selectedBlotter" class="p-8 overflow-y-auto custom-scrollbar space-y-8">
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-muted rounded-2xl border border-hair">
          <div class="space-y-1">
            <p class="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Case Number</p>
            <p class="text-lg font-black text-primary">{{ selectedBlotter.blotter_case_no }}</p>
          </div>
          <div class="space-y-1">
            <p class="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Nature of Case</p>
            <p class="text-sm font-bold text-foreground capitalize">{{ selectedBlotter.nature_of_complaint }}</p>
          </div>
          <div class="space-y-1">
            <p class="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Current Status</p>
            <div :class="getStatusClass(selectedBlotter.case_status)">
              {{ selectedBlotter.case_status }}
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div class="space-y-4">
            <h4 class="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span> Complainants
            </h4>
            <div v-if="Array.isArray(selectedBlotter.complainants)" class="space-y-3">
              <div v-for="(comp, i) in selectedBlotter.complainants" :key="i"
                   class="p-4 rounded-xl border border-hair bg-white hover:border-blue-200 transition-all shadow-sm">
                <p class="text-sm font-black text-foreground capitalize">{{ comp.name }}</p>
                <div class="mt-2 grid grid-cols-2 gap-2 text-[11px] font-bold text-muted-foreground uppercase tracking-tighter">
                  <span class="flex items-center gap-1"><i class="ph ph-phone"></i> {{ comp.contact || 'No Contact' }}</span>
                  <span class="flex items-center gap-1 truncate"><i class="ph ph-map-pin"></i> {{ comp.address || 'No Address' }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="space-y-4">
            <h4 class="text-[10px] font-black uppercase tracking-[0.2em] text-red-500 flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-red-500"></span> Respondents
            </h4>
            <div v-if="Array.isArray(selectedBlotter.respondents)" class="space-y-3">
              <div v-for="(resp, i) in selectedBlotter.respondents" :key="i"
                   class="p-4 rounded-xl border border-hair bg-white hover:border-red-200 transition-all shadow-sm">
                <p class="text-sm font-black text-foreground capitalize">{{ resp.name }}</p>
                <div class="mt-2 grid grid-cols-2 gap-2 text-[11px] font-bold text-muted-foreground uppercase tracking-tighter">
                  <span class="flex items-center gap-1"> {{ resp.contact || 'No Contact' }}</span>
                  <span class="flex items-center gap-1 truncate"> {{ resp.address || 'No Address' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-3">
          <h4 class="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Statement of Complaint</h4>
          <div class="p-6 bg-muted/50 rounded-2xl border border-hair text-sm leading-relaxed text-foreground font-medium whitespace-pre-wrap">
            {{ selectedBlotter.description || 'No detailed description available for this record.' }}
          </div>
        </div>

        <div class="pt-4 border-t border-gray-50">
           <div class="flex gap-12 mb-8">
              <div class="space-y-1">
                <p class="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Incident Schedule</p>
                <p class="text-xs font-mono font-bold">{{ formatDateTime(selectedBlotter.incident_datetime) }}</p>
              </div>
              <div class="space-y-1">
                <p class="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Hearing Schedule</p>
                <p class="text-xs font-mono font-bold text-blue-600">{{ formatDateTime(selectedBlotter.hearing_datetime) }}</p>
              </div>
           </div>

           <div v-if="actionRec.length > 0" class="space-y-4">
             <h4 class="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Chronological Action Logs</h4>
             <div class="overflow-hidden border border-hair rounded-xl">
               <table class="table w-full">
                 <thead class="bg-muted">
                   <tr class="text-[10px] font-black uppercase tracking-widest text-muted-foreground border-none">
                     <th class="py-4">No.</th>
                     <th>Action Description</th>
                     <th>Execution Date</th>
                     <th class="text-right">Manage</th>
                   </tr>
                 </thead>
                 <tbody class="text-xs font-bold text-foreground">
                   <tr v-for="(action, index) in actionRec" :key="index" class="hover:bg-subtle transition-colors">
                     <td>{{ index + 1 }}</td>
                     <td class="max-w-md truncate">{{ action.description }}</td>
                     <td class="font-mono text-[10px]">{{ formatDateTime(action.date_taken) }}</td>
                     <td class="text-right">
                       <button @click="openEdit(action)" class="btn btn-ghost btn-xs text-blue-600">
                         <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                           <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 113 3L12 15l-4 1 1-4 9.5-9.5z" />
                         </svg>
                       </button>
                     </td>
                   </tr>
                 </tbody>
               </table>
             </div>
           </div>
        </div>
      </div>

      <div class="sticky bottom-0 z-20 p-4 bg-muted/80 backdrop-blur-md border-t border-hair flex justify-end">
        <button class="btn btn-ghost btn-sm font-black text-[10px] uppercase tracking-widest text-red-500 hover:bg-red-50" @click="closeModal">
          Close Record
        </button>
      </div>
    </div>
  </dialog>
  <StatusModal
    :blotter-id="selectedBlotterId"
    :blotter-type="blotterType"
    @statusmodal-closed="updateStatus"
  />
  <ScheduleModal :blotter-id="selectedBlotterId" @schedmodal-closed="updateHearingDate" />
  <ActionTaken
    :blotter-id="selectedBlotterId"
    :edit-action="selectedAction"
    @actiontaken-closed="updateActionTaken"
  />
  <PrintDialog ref="printDialogRef" />
  <AddModal ref="blotterModalRef" />
  <AddWitness ref="addWitnessRef" />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import StatusModal from './StatusModal.vue'
import ScheduleModal from './ScheduleModal.vue'
import AddWitness from './AddWitness.vue'
import PrintDialog from './dialogs/PrintDialog.vue'
import AddModal from './AddBlotter.vue'
import { VueGoodTable } from 'vue-good-table-next'
import 'vue-good-table-next/dist/vue-good-table-next.css'
import { useBlotter } from '../../../../composables/useBlotter'
import { useRouter } from 'vue-router'
import ActionTaken from './ActionTaken.vue'

const formatPeople = (data) => {
  if (Array.isArray(data)) return data.map((r) => r.name).join(', ')
  return data
}

/** Dynamic Badge Styling to match your clean UI */
const getStatusClass = (status) => {
  const base = 'px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider w-max '
  const styles = {
    'Settled/ Resolved': 'bg-green-50 text-green-600 border border-green-100',
    'Under Investigation': 'bg-orange-50 text-orange-600 border border-orange-100',
    'Reported/ New': 'bg-blue-50 text-blue-600 border border-blue-100',
    'Mediation Scheduled': 'bg-purple-50 text-purple-600 border border-purple-100',
    'Referred/ Escalated': 'bg-red-50 text-red-600 border border-red-100',
    'Dismissed/ Withdrawn': 'bg-muted text-muted-foreground border border-hair'
  }
  return base + (styles[status] || 'bg-muted text-muted-foreground')
}

const addWitnessRef = ref(null)
const blotterModalRef = ref(null)
const { fetchBlotterRegular, blotter, fetchActionTaken, actionTaken } = useBlotter()

const router = useRouter()
const selectedAction = ref(null)
const actionRec = ref([0])
const printDialogRef = ref(null)
const startDate = ref('')
const endDate = ref('')
const searchQuery = ref('')
const modal = ref(null)
const selectedBlotter = ref(null)
const selectedBlotterId = ref(null)
const blotterType = ref('')
const schedDateBtn = ref(false)
// Table Columns
const columns = [
  { label: 'Complainants', field: 'complainants', sortable: true },
  { label: 'Respondents', field: 'respondents', sortable: true },
  { label: 'Case Status', field: 'case_status', sortable: true },
  { label: 'Location', field: 'location', sortable: true },
  { label: 'Time of Incident', field: 'incident_datetime', sortable: true },
  { label: 'Hearing Date', field: 'hearing_datetime', sortable: true },
  { label: 'Actions', field: 'actions', sortable: false }
]

function updateHearingDate(newHearingDate) {
  if (selectedBlotter.value) {
    selectedBlotter.value.hearing_datetime = newHearingDate
  }
}

function updateStatus(newStatus) {
  if (selectedBlotter.value) {
    selectedBlotter.value.case_status = newStatus
  }
}

function updateActionTaken() {
  closeModal()
}

onMounted(async () => {
  await fetchBlotterRegular()
})
const filteredRows = computed(() => {
  let rows = blotter.value || []

  // Filter by date range
  if (startDate.value && endDate.value) {
    rows = rows.filter((r) => {
      const filed = new Date(r.incident_datetime)
      return filed >= new Date(startDate.value) && filed <= new Date(endDate.value)
    })
  }

  // Custom search
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    rows = rows.filter(
      (r) =>
        (Array.isArray(r.complainants)
          ? r.complainants.some((res) => res.name?.toLowerCase().includes(query))
          : r.complainants?.toLowerCase().includes(query)) ||
        (Array.isArray(r.respondents)
          ? r.respondents.some((res) => res.name?.toLowerCase().includes(query))
          : r.respondents?.toLowerCase().includes(query)) ||
        r.case_status?.toLowerCase().includes(query) ||
        r.location?.toLowerCase().includes(query)
    )
  }

  return rows
})
const formatDateTime = (datetime) => {
  if (!datetime) return 'No scheduled date'

  const date = new Date(datetime)
  if (isNaN(date)) return datetime

  const formattedDate = date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  const formattedTime = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })

  return `${formattedDate}\n${formattedTime}`
}

const statusModal = (blotterId, type) => {
  selectedBlotterId.value = blotterId
  blotterType.value = type
  const modal = document.getElementById('statusModal')
  if (modal) modal.showModal()
}

const schedModal = (blotterId) => {
  selectedBlotterId.value = blotterId
  const modal = document.getElementById('schedModal')
  if (modal) modal.showModal()
}

const actionTakenModal = (blotterId) => {
  selectedBlotterId.value = blotterId
  const modal = document.getElementById('actionTakenModal')
  if (modal) modal.showModal()
}
const openWitnessModal = (row) => {
  selectedBlotterId.value = row
  console.log('Check id ', selectedBlotterId.value)
  addWitnessRef.value.open(row)
}

const openModal = async (row) => {
  actionRec.value = []
  selectedBlotter.value = row
  await fetchActionTaken(row.blotter_id)
  actionRec.value = actionTaken.value.message
  modal.value.showModal()
}

const openEdit = async (action) => {
  selectedAction.value = action
  document.getElementById('actionTakenModal')?.showModal()
}

const closeModal = () => {
  modal.value.close()
}

const editBlotter = (row) => {
  blotterModalRef.value.open(row)
}

const printBlotterModal = (row) => {
  printDialogRef.value.open(row)
  console.log(row)
}

// Clear filters
const clearDateRange = () => {
  startDate.value = ''
  endDate.value = ''
}
</script>

<style scoped>
.font-black {
  font-weight: 900 !important;
}

/* Customizing Vue Good Table to match the modern look */
:deep(.custom-vgt) {
  border: none !important;
}

:deep(.vgt-table thead th) {
  background: #f9fafb !important;
  color: #4b5563 !important;
  font-size: 10px !important;
  font-weight: 900 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.15em !important;
  padding: 20px 24px !important;
  border-bottom: 1px solid #f3f4f6 !important;
}

:deep(.vgt-table tbody td) {
  padding: 16px 24px !important;
  vertical-align: middle !important;
  border-bottom: 1px solid #f9fafb !important;
}

:deep(.vgt-table tr:hover) {
  background-color: #eff6ff !important; /* light blue-50 */
}

/* Pagination Styling */
:deep(.vgt-wrap__footer) {
  background: #f9fafb !important;
  padding: 1.5rem !important;
  border-top: 1px solid #f3f4f6 !important;
  font-size: 10px !important;
  font-weight: 900 !important;
  text-transform: uppercase !important;
}
</style>
