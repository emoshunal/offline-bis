<template>
  <div class="p-6 min-h-screen">
    <div class="max-w-4xl mx-auto">
      <!-- Top Control Buttons (Hidden on Print) -->
      <div class="flex items-center justify-center mb-6 print-hide">
        <div class="flex gap-2">
          <button @click="exportPdf" class="btn btn-accent">Export PDF</button>
          <button @click="generatePdf('blotter-area')" class="btn btn-ghost">Print</button>
        </div>
      </div>

      <!-- Printable Blotter Report Area -->
      <div
        id="blotter-area"
        class="relative bg-white mx-auto p-12 w-[794px] min-h-[1123px] overflow-hidden"
      >
        <!-- Watermark -->
        <div
          class="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10"
        >
          <img
            src="../assets/barangay-logo.png"
            alt="Watermark"
            class="w-[500px] h-[500px] object-contain"
          />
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
            <img
              src="../assets/Bagong_Pilipinas_logo.png"
              alt="Bagong Pilipinas Logo"
              class="w-24 h-24"
            />
          </div>

          <hr class="my-4 border-gray-300 border-2" />
        </div>

        <!-- Report Title -->
        <h1 class="text-2xl font-extrabold text-center uppercase underline mb-8 tracking-wide">
          {{ sequence }}
        </h1>
        <p class="mb-12">{{ formatDate(new Date()) }}</p>
        <!-- Report Content -->
        <div class="text-gray-900 leading-relaxed text-justify space-y-4">
          <p>
            <span class="font-semibold">To Respondent(s):</span><br />
            <span class="whitespace-pre-line capitalize">
              {{
                (() => {
                  try {
                    const raw = summons.respondents
                    const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                    if (!Array.isArray(arr) || arr.length === 0) return 'N/A'
                    return arr.map((p) => `${p.name || 'N/A'}`).join('\n')
                  } catch (e) {
                    return 'N/A'
                  }
                })()
              }}
            </span>
          </p>
          <p class="">
            You are hereby summoned to appear before the
            {{ purpose === 'Mediation Proceedings' ? 'Punong Barangay' : 'Lupon Tagapamayapa' }} for
            <span class="font-bold">{{ purpose }}</span> pursuant to the Katarungang Pambarangay Law
            (Republic Act No. 7160). The purpose of this conference is to to amicably settle dispute
            filed against you.
          </p>
          <p>
            Details of
            {{ purpose === 'Mediation Proceedings' ? 'Mediation Conference' : 'Conciliation' }} :
          </p>
          <ul class="list-disc ml-6">
            <li>
              Date :
              <span class="font-bold">{{
                formatDate(summons.hearing_date || 'No hearing scheduled')
              }}</span>
            </li>
            <li>
              Time: <span class="font-bold">{{ formatTime(summons.hearing_date) || '' }}</span>
            </li>
            <li>Venue: <span class="font-bold">Barangay Hall</span></li>
          </ul>

          <p>
            <span class="font-semibold">Complainant(s):</span><br />
            <span class="whitespace-pre-line capitalize">
              {{
                (() => {
                  try {
                    const raw = summons.complainants
                    const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                    if (!Array.isArray(arr) || arr.length === 0) return 'N/A'
                    return arr.map((p) => `${p.name}`).join('\n')
                  } catch (e) {
                    return 'N/A'
                  }
                })()
              }}
            </span>
          </p>
          <p>
            Nature of Complaint:
            <span class="font-bold capitalize">{{ summons.nature_of_complaint }}</span>
          </p>
          <p v-if="purpose === 'Mediation Proceedings'">
            Failure to appear will result in the elevation of the case to the Pangkat ng
            Tagapagkasundo for conciliation.
          </p>
          <p v-if="purpose === 'Conciliation Proceedings'">
            Your presence is required. Failure to appear without valid cause may result in the
            issuance of a Certificate to File Action, allowing the complainant/s to file the case in
            the proper court.
          </p>
        </div>

        <!-- Signatures -->
        <div class="relative mt-16 flex justify-between">
          <div v-if="purpose === 'Conciliation Proceedings'">
            <p class="text-sm tracking-wide mb-8">Attested by:</p>
            <p class="font-semibold underline uppercase decoration-gray-400">
              {{ luponChairman }}
            </p>
            <p class="text-sm capitalize tracking-wide">Lupon Chairman</p>
          </div>
          <div>
            <p class="text-sm tracking-wide mb-8">{{ purpose==='Conciliation Proceedings' ? 'Noted' : 'Issued' }} by:</p>
            <p class="font-semibold underline uppercase decoration-gray-400">
              {{ punongBarangay }}
            </p>
            <p class="text-sm capitalize tracking-wide">Barangay Chairman</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Overlay -->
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

const { generatePdf } = usePrintPdf()
const { downloadPdf, busy } = usePdfExport()
const route = useRoute()
const rawData = route.query.data ? decodeURIComponent(route.query.data) : null
const purpose = decodeURIComponent(route.query.purpose || '')
const sequence = decodeURIComponent(route.query.sequence || '')
const parseData = rawData ? JSON.parse(rawData) : {}
const barangay = window.env.barangayName
const municipality = window.env.barangayMunicipality
const province = window.env.barangayProvince
const punongBarangay = window.env.barangayChairman
const luponChairman = window.env.luponChairman

const summons = ref({
  complainants: parseData.complainants,
  respondents: parseData.respondents,
  hearing_date: parseData.hearing_datetime,
  created_by: parseData.created_by_user_id,
  nature_of_complaint: parseData.nature_of_complaint,
  purpose: purpose,
  sequence: sequence
})
console.log('Summons Data:', summons.value)
const issuedAtInput = ref(new Date().toISOString().slice(0, 10))
const issuedAt = computed(() => new Date(issuedAtInput.value))
const day = computed(() => issuedAt.value.getDate())
const monthYear = computed(() =>
  issuedAt.value.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
)

const exportPdf = () => {
  downloadPdf(
    'blotter-area',
    `${purpose.replace(/\s+/g, '_').toLowerCase()}_${new Date().toISOString().slice(0, 10)}.pdf`
  )
}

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
