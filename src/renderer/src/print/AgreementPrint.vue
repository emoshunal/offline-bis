<template>
  <div class="p-6 min-h-screen">
    <div class="max-w-4xl mx-auto">
      <!-- Top Control Buttons (Hidden on Print) -->
      <div class="flex items-center justify-center mb-6 print-hide">
        <div class="flex gap-2">
          <button @click="exportPdf" class="btn btn-accent rounded-xl">Export PDF</button>
          <button @click="generatePdf('blotter-area')" class="btn btn-ghost rounded-xl">
            Print
          </button>
        </div>
      </div>

      <!-- Printable Blotter Report Area -->
      <div id="blotter-area" class="relative bg-white mx-auto p-12 w-[794px] min-h-[1123px] overflow-hidden">
        <!-- Watermark -->
        <div class="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
          <img src="../assets/barangay-logo.png" alt="Watermark" class="w-[500px] h-[500px] object-contain" />
        </div>

        <!-- Header -->
        <div class="relative mb-6">
          <div class="flex items-start justify-between">
            <!-- Left Logo -->
            <img src="../assets/barangay-logo.png" alt="Barangay Logo" class="w-24 h-24" />

            <!-- Center Text -->
            <div class="flex-1 text-center">
              <h2 class="text-xl font-semibold">Republic of the Philippines</h2>
              <h3 class="text-lg font-medium">Province of {{ province }}</h3>
              <h3 class="text-lg font-medium">Municipality of {{ municipality }}</h3>
              <h4 class="text-base font-semibold">BARANGAY {{ barangay.toUpperCase() }}</h4>
              <p class="font-bold text-xl uppercase mt-4">OFFICE OF THE PUNONG BARANGAY</p>
            </div>

            <!-- Right Logo -->
            <img src="../assets/Bagong_Pilipinas_logo.png" alt="Bagong Pilipinas Logo" class="w-24 h-24" />
          </div>

          <hr class="my-4 border-gray-300 border-2" />
        </div>

        <!-- Report Title -->
        <h1 class="text-2xl font-extrabold text-center uppercase underline mb-8 tracking-wide">
          {{ type }}
        </h1>
        <p class="mb-4">{{ formatDate(new Date()) }}</p>
        <!-- Report Content -->
        <div class="text-gray-900 leading-relaxed text-justify space-y-0">
          <p class="font-bold">Parties:</p>
          <p>
            <span class="font-semibold">Respondent(s):</span>
            <span class="pl-2" v-html="(() => {
                try {
                  const raw = summons.respondents
                  const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                  if (!Array.isArray(arr) || arr.length === 0) return 'N/A'

                  return arr
                    .map((p) => `<span class='underline capitalize'>${p.name || 'N/A'}</span>`)
                    .join(', ')
                } catch {
                  return 'N/A'
                }
              })()
              ">
            </span>
          </p>
          <p>
            <span class="font-semibold">Complainant(s):</span>
            <span class="pl-2" v-html="(() => {
                try {
                  const raw = summons.complainants
                  const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                  if (!Array.isArray(arr) || arr.length === 0) return 'N/A'

                  return arr
                    .map((p) => `<span class='underline capitalize'>${p.name || 'N/A'}</span>`)
                    .join(', ')
                } catch {
                  return 'N/A'
                }
              })()
              ">
            </span>
          </p>
          <p v-html="mediation_agreement_head" class="pt-4"></p>
          <p class="py-2">{{ termsff }}</p>
          <ul class="ml-8" v-if="type==='Mediation Agreement'" >
            <li v-for="(item, index) in summons.mediation_agreement" :key="index" class="first-letter:uppercase">
              {{ index + 1 }}. {{ item }}
            </li>
          </ul>

           <ul class="ml-8" v-if="type==='Conciliation Agreement'">
            <li v-for="(item, index) in summons.conciliation_agreement" :key="index" class="first-letter:uppercase">
              {{ index + 1 }}. {{ item }}
            </li>
          </ul>

          <p class="py-2">{{ mediation_agreement_footer }}</p>
        </div>

        <!-- Signatures -->
        <div class="relative mt-16 flex justify-between items-start">
          <div class="text-left">
            <p class="text-sm tracking-wide mb-8">Agreed and Accepted by:</p>
            <p class="font-semibold uppercase decoration-gray-400" v-html="(() => {
                try {
                  const raw = summons.complainants
                  const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                  if (!Array.isArray(arr) || arr.length === 0) return 'N/A'

                  return arr
                    .map(
                      (p) =>
                        `<span class='block underline text-sm my-4'>${p.name || 'N/A'}</span>`
                    )
                    .join('')
                } catch {
                  return 'N/A'
                }
              })()
              "></p>

            <p class="text-sm tracking-wide">Complainant(s)</p>
          </div>
          <div class="text-left">
            <p class="text-sm tracking-wide mb-8">Agreed and Accepted by:</p>
            <p class="font-semibold uppercase decoration-gray-400" v-html="(() => {
                try {
                  const raw = summons.respondents
                  const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                  if (!Array.isArray(arr) || arr.length === 0) return 'N/A'

                  return arr
                    .map(
                      (p) =>
                        `<span class='block underline text-sm my-4'>${p.name || 'N/A'}</span>`
                    )
                    .join('')
                } catch {
                  return 'N/A'
                }
              })()
              "></p>

            <p class="text-sm tracking-wide">Respondent(s)</p>
          </div>
          <div class="text-right">
            <p class="text-sm tracking-wide mb-8">Issued by:</p>
            <p class="font-semibold underline uppercase decoration-gray-400">
              {{ punongBarangay }}
            </p>
            <p class="text-sm capitalize tracking-wide text-sm my-4">Barangay Chairman</p>
          </div>
        </div>
      </div>
    </div>
    <div v-if="busy" class="fixed inset-0 bg-black/80 flex items-center justify-center text-white">
      <LoadingIcon />
      <p class="text-2xl ml-3">Generating PDF...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePdfExport } from '../composables/usePdf'
import { usePrintPdf } from '../composables/usePrint'
import LoadingIcon from '../components/Shared/LoadingIcon.vue'

const route = useRoute()
const rawData = route.query.data ? decodeURIComponent(route.query.data) : null
const type = decodeURIComponent(route.query.type || '')
const parseData = rawData ? JSON.parse(rawData) : {}

const { generatePdf } = usePrintPdf()
const { downloadPdf, busy } = usePdfExport()


const exportPdf = () => {
  downloadPdf(
    'blotter-area',
    `${type.replace(/\s+/g, '_').toLowerCase()}_${new Date().toISOString().slice(0, 10)}.pdf`
  )
}




const barangay = window.env.barangayName
const municipality = window.env.barangayMunicipality
const province = window.env.barangayProvince
const punongBarangay = window.env.barangayChairman

const summons = ref({
  complainants: parseData.complainants,
  respondents: parseData.respondents,
  created_at: parseData.created_at,
  hearing_date: parseData.hearing_datetime,
  created_by: parseData.created_by_user_id,
  nature_of_complaint: parseData.nature_of_complaint,
  mediation_agreement: JSON.parse(parseData.mediation_agreement) || [],
  conciliation_agreement: JSON.parse(parseData.conciliation_agreement) || [],
  type: type
})
function formatOrdinal(n) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}
const issuedAtInput = ref(new Date().toISOString().slice(0, 10))
const issuedAt = computed(() => new Date(issuedAtInput.value))
const day = computed(() => formatOrdinal(issuedAt.value.getDate()))
const monthYear = computed(() =>
  issuedAt.value.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
)


const formatDate = (datetime) => {
  if (!datetime) return 'N/A'

  const date = new Date(datetime)
  if (isNaN(date)) return datetime // fallback if it's not a valid date

  const formattedDate = date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  return `${formattedDate}`
}

const formatTime = (datetime) => {
  if (!datetime) return 'N/A'

  const date = new Date(datetime)
  if (isNaN(date)) return datetime // fallback if it's not a valid date

  const formattedTime = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })

  // Return with a line break between date and time
  return `${formattedTime}`
}

const mediation_agreement_head = ref(`
  Pursuant to the Katarungang Pambarangay Law (R.A. 7160), the parties voluntarily appeared before the Punong Barangay, Barangay ${barangay}, for ${type === 'Mediation Proceedings' ? 'mediation' : 'conciliation'} regarding the complaint filed on ${formatDate(summons.value.created_at)} at ${formatTime(summons.value.created_at)}.

`)
const termsff = ref(`After discussion and negotiation, the parties agree to the following terms:`)
const mediation_agreement_footer = ref(
  `Both parties acknowledge that this agreement is voluntary, binding, and aims to resolve the dispute amicably without further escalation.`
)

</script>
