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

        <h1 class="text-2xl font-extrabold text-center uppercase underline mb-8 tracking-wide">
          {{ type }}
        </h1>

        <div v-if="type === 'Certificate of Appearance'">
          <p class="">
            {{ appearance_head ? appearance_head : null }}
            <span class="capitalize underline font-semibold">{{ respondent }}</span>, resident of {{ barangay }}, {{
              municipality }}, {{ province }}, {{ ' ' }} {{ temp }}
            {{ formatDate(summons.hearing_date) }} at {{ formatTime(summons.hearing_date) }}.
            {{ appearance_body }}
          </p>

          <p class="mt-4">
            Issued this {{ day }} day of {{ monthYear }} at Barangay {{ barangay }},
            {{ municipality }}, {{ province }}.
          </p>
        </div>

        <div v-if="type === 'Notice of Re-Setting'">
          <p class="mb-2">
            <strong>To Complainant<span v-if="summons.complainants.length > 1">s</span>:</strong>
          </p>

          <p class="whitespace-pre-line pl-6 underline capitalize mb-4">
            {{
              (() => {
                try {
                  const raw = summons.complainants
                  const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                  if (!Array.isArray(arr) || arr.length === 0) return 'N/A'
                  return arr.map((p) => p.name.trim()).join('\n')
                } catch (e) {
                  return 'N/A'
                }
              })()
            }}
          </p>

          <p class="mb-4">
            This is to notify the above complainant<span v-if="summons.complainants.length > 1">s</span>
            that the hearing for the case you filed has been rescheduled. Please see the new details
            below:
          </p>

          <ul class="list-disc list-inside mt-2 mb-4">
            <li><strong>New Hearing Date:</strong> {{ formatDate(summons.hearing_date) }}</li>
            <li><strong>New Hearing Time:</strong> {{ formatTime(summons.hearing_date) }}</li>
            <li>
              <strong>Nature of Complaint:</strong> {{ summons.nature_of_complaint || 'N/A' }}
            </li>
          </ul>

          <p class="mb-4">
            You are hereby advised to attend the rescheduled hearing. Failure to appear may result
            in the dismissal of your complaint.
          </p>

          <p>
            Issued this {{ day }} day of {{ monthYear }} at Barangay {{ barangay }},
            {{ municipality }}, {{ province }}.
          </p>
        </div>

        <div v-if="type === 'Certificate to File Action'">
          <p class="pt-8">
            <span class="font-semibold">Complainant<span v-if="summons.complainants.length > 1">s</span>:</span>
          </p>
          <p class="pl-12">
            <span class="" v-html="(() => {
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
          <p class="pt-4">
            <span class="font-semibold">Respondent<span v-if="summons.respondents.length > 1">s</span>:</span>
          </p>
          <p class="pl-12">
            <span v-html="(() => {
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
          <p class="pt-8">
            Pursuant to the Katarungang Pambarangay Law (R.A. 7160), the above-named
            complainant<span v-if="summons.complainants.length > 1">s</span> voluntarily appeared
            before the Lupon Tagapamayapa of Barangay {{ barangay }} on
            {{ formatDate(summons.hearing_date) }} regarding the complaint filed against the
            above-named respondent<span v-if="summons.respondents.length > 1">s</span>.
          </p>

          <p class="py-4">
            After due mediation and conciliation proceedings, the parties were unable to reach an
            amicable settlement. As such, the complainant<span v-if="summons.complainants.length > 1">s</span>
            are hereby authorized to file the appropriate action in the proper court in accordance
            with law.
          </p>
          <p>
            <span class="font-semibold">Nature of Complaint:</span>
            {{ summons.nature_of_complaint || 'N/A' }}
          </p>

          <p class="py-4">
            This certificate is issued upon the request of the complainant<span
              v-if="summons.complainants.length > 1">s</span> for legal purposes.
          </p>
          <p>
            Issued this {{ day }} day of {{ monthYear }} at Barangay {{ barangay }},
            {{ municipality }}, {{ province }}.
          </p>
        </div>
        <!-- Signatures -->
        <div class="relative mt-16 flex justify-between items-start">
          <div class="text-left" v-if="type === 'Certificate to File Action'">
            <p class="text-sm tracking-wide mb-8">Attested by:</p>
            <p class="font-semibold underline uppercase decoration-gray-400 text-sm">
              {{ lupon }}
            </p>
            <p class="text-sm capitalize tracking-wide text-sm my-4">Lupon Chairman</p>
          </div>
          <div class="text-left" v-if="type === 'Certificate to File Action'">
            <p class="text-sm tracking-wide mb-8">Received by complainant<span
                v-if="summons.complainants.length > 1">s</span>:</p>
            <p class="font-semibold uppercase decoration-gray-400 text-sm" v-html="(() => {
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
          </div>
          <div class="text-left">
            <p class="text-sm tracking-wide mb-8">Signed by:</p>
            <p class="font-semibold underline uppercase decoration-gray-400 text-sm">
              {{ punongBarangay }}
            </p>
            <p class="text-sm capitalize tracking-wide text-sm my-4">Barangay Chairman</p>
          </div>
        </div>
        <div class="absolute bottom-8 left-0 right-0 text-center text-xs text-gray-600 font-serif">
          <hr class="mb-2 border-gray-300 w-[80%] mx-auto" />
          <p>Barangay {{ barangay }}, {{ municipality }}, Province of {{ province }}</p>
          <p class="mt-1 font-semibold text-gray-700 uppercase tracking-wide">
            This document is valid only with the official dry seal
          </p>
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
const respondent = route.query.respondent ? decodeURIComponent(route.query.respondent) : ''
const type = decodeURIComponent(route.query.type || '')
const parseData = rawData ? JSON.parse(rawData) : {}

const appearance_head = ref('This is to certify that ')
const temp = ref('personally appeared before the Barangay Office on ')
const appearance_body = ref(
  'This certificate is being issued upon the request of the aforementioned individual for whatever legal and official purpose it may serve.'
)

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
const lupon = window.env.luponChairman

const summons = ref({
  complainants: parseData.complainants,
  respondents: parseData.respondents,
  created_at: parseData.created_at,
  hearing_date: parseData.hearing_datetime,
  created_by: parseData.created_by_user_id,
  nature_of_complaint: parseData.nature_of_complaint,
  mediation_agreement: JSON.parse(parseData.mediation_agreement) || [],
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
</script>
