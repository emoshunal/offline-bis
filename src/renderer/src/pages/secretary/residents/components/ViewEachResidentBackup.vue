<template>
  <div class="max-w-7xl mx-auto p-6 animate-in fade-in duration-500">
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div v-for="(stat, i) in stats" :key="i" 
           class="bg-white dark:bg-gray-900 p-5 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
        <div :class="`h-12 w-12 rounded-2xl flex items-center justify-center ${stat.color} bg-opacity-10`">
          <component :is="stat.icon" class="w-6 h-6" />
        </div>
        <div>
          <p class="text-[10px] font-black uppercase text-gray-400 tracking-widest">{{ stat.label }}</p>
          <h3 class="text-2xl font-black text-gray-900 dark:text-white">{{ stat.value }}</h3>
        </div>
      </div>
    </div>

    <div class="flex flex-col lg:flex-row gap-6 items-start">
      <div class="w-full lg:w-1/3 space-y-6">
        <div class="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
          <div class="bg-gradient-to-br from-primary to-blue-600 h-24 relative">
             <div class="absolute -bottom-10 left-8">
               <div class="h-20 w-20 rounded-3xl bg-white p-1 shadow-xl">
                 <div class="h-full w-full rounded-2xl bg-blue-50 flex items-center justify-center text-primary text-2xl font-black">
                   {{ resident.resident_name?.charAt(0) }}
                 </div>
               </div>
             </div>
          </div>

          <div class="pt-14 p-8">
            <div class="flex justify-between items-start mb-6">
              <div>
                <h1 class="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
                  {{ resident.resident_name }}
                </h1>
                <span :class="getStatusStyles(resident.residency_status)">
                  {{ resident.residency_status || 'Unspecified' }}
                </span>
              </div>
              <button @click="editRow" class="btn btn-circle btn-ghost bg-gray-50">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
            </div>

            <div class="space-y-3">
              <div v-for="(val, label) in personalInfo" :key="label" 
                   class="flex items-center justify-between p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/50">
                <span class="text-[10px] font-black uppercase text-gray-400 tracking-widest">{{ label }}</span>
                <span class="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase">{{ val }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-900 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm">
          <p class="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-4 px-2">System Actions</p>
          <div class="grid grid-cols-1 gap-2">
            <button @click="moreDialog(resident)" class="btn btn-ghost justify-start gap-3 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-blue-50 hover:text-primary">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z"/></svg>
              Generate Certificate
            </button>
            <button @click="setRemarks(resident)" class="btn btn-ghost justify-start gap-3 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-amber-50 hover:text-amber-600">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3l-4 4z"/></svg>
              Update Remarks
            </button>
            <div class="divider my-1 opacity-50"></div>
            <button @click="deleteModal" class="btn btn-ghost justify-start gap-3 rounded-2xl text-[11px] font-black uppercase tracking-widest text-rose-500 hover:bg-rose-50">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19 7l-.867 12.142A2 2 0 0 1 16.138 21H7.862a2 2 0 0 1-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v3M4 7h16"/></svg>
              Revoke Record
            </button>
          </div>
        </div>
      </div>

      <div class="w-full lg:w-2/3 space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm">
             <h4 class="text-[11px] font-black uppercase tracking-[0.2em] text-primary mb-6">Contact & Logistics</h4>
             <div class="space-y-4">
                <div v-for="(val, label) in contactInfo" :key="label">
                  <p class="text-[9px] font-black uppercase text-gray-400 mb-1">{{ label }}</p>
                  <p class="text-sm font-bold text-gray-800 dark:text-white uppercase">{{ val }}</p>
                </div>
             </div>
          </div>

          <div class="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm">
             <h4 class="text-[11px] font-black uppercase tracking-[0.2em] text-primary mb-6">Social Indicators</h4>
             <div class="grid grid-cols-1 gap-3">
                <div v-for="item in socialStatus" :key="item.label" 
                     class="flex items-center justify-between p-2">
                  <span class="text-xs font-bold text-gray-500 uppercase tracking-tight">{{ item.label }}</span>
                  <div :class="`badge badge-sm border-none font-black text-[9px] uppercase px-3 py-3 ${item.active ? 'bg-emerald-500/10 text-emerald-600' : 'bg-gray-100 text-gray-400'}`">
                    {{ item.active ? item.activeLabel : item.inactiveLabel }}
                  </div>
                </div>
             </div>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
          <div class="p-8 pb-0 flex justify-between items-center">
            <h4 class="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Family Structure</h4>
            <div class="badge bg-primary text-white border-none font-black text-[9px] uppercase px-3">{{ family.length }} Members</div>
          </div>
          <div class="overflow-x-auto p-4">
            <table class="table table-zebra w-full">
              <thead>
                <tr class="border-none">
                  <th class="bg-transparent text-[10px] font-black uppercase text-gray-400 py-4">Member Name</th>
                  <th class="bg-transparent text-[10px] font-black uppercase text-gray-400 py-4">Role</th>
                  <th class="bg-transparent text-[10px] font-black uppercase text-gray-400 py-4">Age</th>
                  <th class="bg-transparent text-[10px] font-black uppercase text-gray-400 py-4 text-right">Relation</th>
                </tr>
              </thead>
              <tbody class="text-xs">
                <tr v-for="r in family" :key="r.resident_id" class="border-none hover:bg-blue-50/50">
                  <td class="font-black text-gray-900 dark:text-white uppercase">{{ r.full_name }}</td>
                  <td>
                    <span :class="`px-3 py-1 rounded-lg font-black text-[9px] uppercase ${r.family_type === 'Head' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`">
                      {{ r.family_type }}
                    </span>
                  </td>
                  <td class="font-bold text-gray-500">{{ getAge(r.dob) }}</td>
                  <td class="text-right text-gray-400 font-bold uppercase">{{ r.relationship_to_family_head || '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <RemarksModal ref="remarksModalRef" @remarks-saved="onRemarksSaved" />
    <MoreDialog ref="moreDialogRef" />
    <Snackbar ref="snackbar" />
    <ConfirmDelete ref="confirmModal" title="Delete Resident" :message="getDeleteMessage(resident)" confirmText="Confirm Deletion" @confirm="(done) => deleteResident(resident.resident_id, done)" />
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { computed, onMounted, ref } from 'vue'
import { useResidents } from '../../../../composables/useResidents'
import { useRemarks } from '../../../../composables/useRemarks'
import MoreDialog from './MoreDialog.vue'
import RemarksModal from './RemarksModal.vue'
import ConfirmDelete from '../../../../components/ConfirmDelete.vue'
import  Snackbar  from '../../../../components/SnackBar.vue'
import {useUsers} from '../../../../composables/useUsers'
import { useDashboard } from '../../../../composables/useDashboard'


const confirmModal = ref(null)
const currentUser = useUsers()
const snackbar = ref(null)
const route = useRoute()
const router = useRouter()
const { family,  fetchFamily, deleteResidentRecord } = useResidents()
const { countFamilyMembers, countVotersInFamily } = useDashboard()
const numberOfVotersInFamily = ref(0)
const numberOfFamilyMembers = ref(0)
const {remarks, fetchRemarks } = useRemarks()
const moreDialogRef = ref(null)
const remarksModalRef = ref(null)
const rawData = route.query.data ? JSON.parse(decodeURIComponent(route.query.data)) : {}
const resident = rawData || {}

function deleteModal() {
   confirmModal.value.open()
}


async function deleteResident(resident, done) {
  const currentUserId = currentUser.currentUser.value.user_id
  const res = await deleteResidentRecord(resident,currentUserId)
  if (res.success) {
    snackbar.value.showSnackbar(
      `Resident deleted successfully!`,
      'success'
    )
    setTimeout(() => {
      router.push('/residents')
      done() 
    }, 2000)
  } else {
    done() 
  }
}

function getAge(dob) {
  if (!dob) return 'N/A'
  const birthDate = new Date(dob)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return age
}

function getBeneficiary(benefits) {
  if (!benefits) return false
  return benefits.toLowerCase().includes('4ps')
}

function formatDate(dateString) {
  if (!dateString) return 'N/A'
  const options = { year: 'numeric', month: 'long', day: 'numeric' }
  const date = new Date(dateString)
  return date.toLocaleDateString(undefined, options)
}
const moreDialog = (row) => {
  moreDialogRef.value.open(row)
}

const parsedTags = computed(() => {
  if (!remarks.value.tags) return []
  return remarks.value.tags.split(',').map((tag) => tag.trim())
})

const getTagColor = (tag) => {
  if (tag.toLowerCase().includes('pending')) return 'badge-warning'
  if (tag.toLowerCase().includes('under investigation')) return 'badge-accent'
  if (tag.toLowerCase().includes('hearing')) return 'badge-success'
  if (tag.toLowerCase().includes('mediation')) return 'badge-primary'
  if (tag.toLowerCase().includes('withdrawn')) return 'badge-neutral'
  if (tag.toLowerCase().includes('referred')) return 'badge-info'
  if (tag.toLowerCase().includes('settled')) return 'badge-success'
  if (tag.toLowerCase().includes('reported')) return 'badge-secondary'
  return 'badge-ghost'
}
const setRemarks = (row) => {
 
  remarksModalRef.value.open(row.resident_id)
}

const onRemarksSaved = (id) => {
  fetchRemarks(id)
}

function getDeleteMessage(resident) {
  if (!resident) return 'This action cannot be undone.'

  let baseMsg = '';

  if(resident.family_type === 'Member'){
    return `${baseMsg}This action cannot be undone. Are you sure you want to delete this resident?`
  }

  if (resident.household_type === 'Head' && resident.family_type === 'Head') {
    return `${baseMsg} This resident is the head of both a household and a family. Deleting will also remove all related members.`
  }

  if (resident.household_type === 'Head') {
    return `${baseMsg} This resident is the head of a household. Deleting will also remove all members of that household.`
  }

  if (resident.family_type === 'Head') {
    return `${baseMsg} This resident is the head of a family. Deleting will also remove all members of that family.`
  }

  return baseMsg
}
onMounted(() => {
  fetchFamily(resident.resident_id)
  fetchRemarks(resident.resident_id)
  getCountFamilyMembers()
  getCountVotersInFamily()
})

const getCountFamilyMembers = async () => {
  numberOfFamilyMembers.value = await countFamilyMembers(resident.family_id)
  return numberOfFamilyMembers
}

const getCountVotersInFamily = async () => {
   numberOfVotersInFamily.value = await countVotersInFamily(resident.family_id)
   return numberOfVotersInFamily
}

const personalInfo = computed(() => ({
  'Gender': resident.gender,
  'Birthdate': formatDate(resident.dob),
  'Origin': resident.pob,
  'Civil Status': resident.marital_status
}))

const contactInfo = computed(() => ({
  'Contact Number': resident.phone || 'NO RECORD',
  'Primary Address': `#${resident.house_no_st} ${resident.sitio}`,
  'Registered Since': formatDate(resident.resident_since)
}))

const socialStatus = computed(() => [
  { label: 'Voter Status', active: resident.voter === 1, activeLabel: 'Registered', inactiveLabel: 'Not Registered' },
  { label: 'Senior Citizen', active: getAge(resident.dob) >= 60, activeLabel: 'Active Senior', inactiveLabel: 'N/A' },
  { label: 'PWD Support', active: resident.pwd === 1, activeLabel: 'Recipient', inactiveLabel: 'None' },
  { label: '4Ps Beneficiary', active: getBeneficiary(resident.benefits), activeLabel: 'Active', inactiveLabel: 'Inactive' }
])

const stats = computed(() => [
  { label: 'Certificates', value: '08', icon: 'svg', color: 'text-purple-500 bg-purple-500' },
  { label: 'Family Size', value: numberOfFamilyMembers.value, icon: 'svg', color: 'text-blue-500 bg-blue-500' },
  { label: 'Family Voters', value: numberOfVotersInFamily.value, icon: 'svg', color: 'text-orange-500 bg-orange-500' }
])

// HELPER: Professional Badge Logic
const getStatusStyles = (status) => {
  const base = "px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-widest inline-block mt-2 ";
  const types = {
    'Permanent': 'bg-emerald-50 text-emerald-600',
    'Temporary': 'bg-blue-50 text-blue-600',
    'Boarder': 'bg-amber-50 text-amber-600',
    'Tenant': 'bg-indigo-50 text-indigo-600',
    'Deceased': 'bg-gray-100 text-gray-400'
  }
  return base + (types[status] || 'bg-gray-50 text-gray-500');
}


</script>
<style scoped>
/* Ensure the font matches your sleek professional aesthetic */
.font-black { font-weight: 900 !important; }
.tracking-widest { letter-spacing: 0.15em !important; }
</style>
