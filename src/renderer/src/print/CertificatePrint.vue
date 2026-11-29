<template>
  <div class="p-6 min-h-screen">
    <div class="max-w-4xl mx-auto">
      <div class="flex items-center justify-center mb-6 print-hide">
        <div class="flex gap-2">
          <button @click="exportPdf" class="btn btn-accent">Export PDF</button>
          <button @click="generatePdf('certificate-area')" class="btn btn-ghost">Print</button>
        </div>
      </div>

      <!-- <div class="card bg-white shadow-md w-[800px] p-6" id="certificate-area"> -->
      <div
        id="certificate-area"
        class="relative bg-white  mx-auto p-12 w-[794px] min-h-[1123px] overflow-hidden"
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

        <div class="relative mb-6" id="certificate-try">
          <div class="flex items-start justify-between">
            <!-- Logo on the left -->
            <img
              src="../assets/barangay-logo.png"
              alt="Barangay Logo"
              class="w-24 h-24 object-contain"
            />

            <!-- Centered header text -->
            <div class="flex-1 text-center">
              <h2 class="text-xl font-semibold">Republic of the Philippines</h2>
              <h3 class="text-lg font-medium">Province of {{ province }}</h3>
              <h3 class="text-lg font-medium">Municipality of {{ municipality }}</h3>
              <h4 class="text-base font-semibold">BARANGAY {{ barangay.toUpperCase() }}</h4>
              <p class="font-bold text-xl uppercase mt-4">OFFICE OF THE PUNONG BARANGAY</p>
            </div>

            <img
              src="../assets/Bagong_Pilipinas_logo.png"
              alt="Barangay Logo"
              class="w-24 h-24 object-contain"
            />
          </div>

          <hr class="my-4 border-gray-300 border-2" />
          <div class="text-right mb-4">
            Control No.: <span class="font-semibold">{{ resident.control_number }}</span>
          </div>
        </div>

        <!-- Body -->
        <div class="relative text-gray-900 leading-relaxed text-justify">
          <h1
            v-if="resident.certification_type === 'Certificate of Good Moral'"
            class="text-2xl font-extrabold text-center uppercase underline mb-8"
          >
            Certificate of Good Moral Character
          </h1>
          <h1
            v-if="resident.certification_type === 'First Time Job Seeker'"
            class="text-2xl font-extrabold text-center uppercase underline mb-8"
          >
            Certificate of First Time Jobseeker
          </h1>
          <h1
            v-else
            class="text-2xl font-extrabold text-center uppercase underline mb-8"
          >
            {{ resident.certification_type }}
          </h1>
          <p class="indent-8 mb-4">
            This is to certify that
            <span class="font-semibold underline decoration-gray-400">{{ resident.name }}</span
            >, of legal age,
            <span class="font-semibold underline decoration-gray-400">{{
              resident.marital_status
            }}</span
            >, and a citizen of the
            <span class="font-semibold underline decoration-gray-400"
              >Republic of the Philippines</span
            >
            is a bonafide resident of
            <span class="font-semibold underline decoration-gray-400"
              >{{ resident.house_no_st }}, {{ resident.sitio }}</span
            >
            <span class="font-semibold underline decoration-gray-400">{{ resident.address }}</span>
            <span class="font-semibold underline decoration-gray-400">
              Barangay {{ barangay }}, {{ municipality }}, {{ province }}</span
            >.
          </p>

          <!-- Certificate of Residency -->
          <div v-if="resident.certification_type === 'Certificate of Residency'">
            <p class="indent-8 mb-4">
              Based on the records of this Barangay, the above-named person has been residing at the
              stated address since
              <span class="font-semibold underline decoration-gray-400">{{
                resident.residingSince
              }}</span>
              up to present.
            </p>
            <p class="indent-8 mb-4">
              This certification is being issued upon the request of the interested party for the
              purpose of
              <span class="font-semibold underline decoration-gray-400"
                >{{ resident.purpose }} </span
              >.
            </p>
          </div>

          <!-- Barangay Clearance -->
          <div v-if="resident.certification_type === 'Barangay Clearance'">
            <p class="indent-8 mb-4">
              Records of this Barangay further show that the said person
              <span class="font-semibold underline decoration-gray-400"
                >has no derogatory record</span
              >
              or pending case filed before this Barangay, either criminal or civil, as of this date.
            </p>
            <p class="indent-8 mb-4">
              This barangay clearance is being issued upon the request of the interested party for
              the purpose of
              <span class="font-semibold underline decoration-gray-400"
                >{{ resident.purpose }} </span
              >.
            </p>
          </div>

          <!-- Certificate of Residency -->
          <div v-if="resident.certification_type === 'Certificate of Indigency'">
            <p class="indent-8 mb-4">
              Based on the records of this Barangay, and to the best of our knowledge, the
              above-named person belongs to an
              <span class="font-semibold underline decoration-gray-400">indigent family</span> and
              has limited means of livelihood or income, thereby qualifying as an indigent resident
              of this Barangay.
            </p>
            <p class="indent-8 mb-4">
              This certification is being issued upon the request of the interested party for the
              purpose of
              <span class="font-semibold underline decoration-gray-400"
                >{{ resident.purpose }} </span
              >.
            </p>
          </div>

          <!-- Certificate of Good Moral -->
          <div v-if="resident.certification_type === 'Certificate of Good Moral'">
            <p class="indent-8 mb-4">
              Based on the records of this Barangay and to the best of our knowledge, the
              above-named person has
              <span class="font-semibold underline decoration-gray-400">
                no derogatory record
              </span>
              or complaint filed against him/her within the jurisdiction of this Barangay. He/She
              has exhibited
              <span class="font-semibold underline decoration-gray-400"
                >good moral character, proper conduct, and good standing</span
              >
              in the community.
            </p>
            <p class="indent-8 mb-4">
              This certification is being issued upon the request of the interested party for the
              purpose of
              <span class="font-semibold underline decoration-gray-400"
                >{{ resident.purpose }} </span
              >.
            </p>
          </div>

          <!-- Certificate of Good Moral -->
          <div v-if="resident.certification_type === 'Certificate of Low Income'">
            <p class="indent-8 mb-4">
              Based on the records of this Barangay and to the best of our knowledge, the
              above-named person belongs to a
              <span class="font-semibold underline decoration-gray-400">low-income household</span>,
              with earnings insufficient to meet the basic needs of his/her family. This
              certification is issued to affirm the person’s current financial status as a resident
              of this Barangay.
            </p>
            <p class="indent-8 mb-4">
              This certification is being issued upon the request of the interested party for the
              purpose of
              <span class="font-semibold underline decoration-gray-400"
                >{{ resident.purpose }} </span
              >.
            </p>
          </div>

          <!-- Certificate of Good Moral -->
          <div v-if="resident.certification_type === 'First Time Job Seeker'">
            <p class="indent-8 mb-4">
              Based on the records of this Barangay, and to the best of our knowledge, the
              above-named person is a
              <span class="font-semibold underline decoration-gray-400">first-time jobseeker </span>
              as defined under Republic Act No. 11261, otherwise known as the First Time Jobseekers
              Assistance Act of 2019.
            </p>

            <p class="indent-8 mb-4">
              He/She has no previous record of employment, whether local or abroad, and is applying
              for this certification to avail of government services that grant
              <span class="font-semibold underline decoration-gray-400"
                >exemption from fees and charges</span
              >
              in connection with the application for employment documents.
            </p>
            <p class="indent-8 mb-4">
              This certification is being issued upon the request of the interested party for the
              purpose of
              <span class="font-semibold underline decoration-gray-400"
                >{{ resident.purpose }} </span
              >.
            </p>
          </div>

          <p class="mt-8">
            Given this
            <span class="font-semibold underline decoration-gray-400">{{ day }}</span>
            day of
            <span class="font-semibold underline decoration-gray-400">{{ monthYear }}</span>
            , at Barangay {{ barangay }}, {{ municipality }}, {{ province }}.
          </p>
        </div>

        <!-- Footer (Signatures) -->
        <div class="relative mt-16 flex justify-between">
          <!-- Left Section -->
          <div class="w-1/2">
            <p class="text-sm tracking-wide mb-8">Certified by:</p>
            <p class="font-semibold uppercase underline decoration-gray-400">Hon. {{ punongBarangay }}</p>
            <p class="text-sm uppercase tracking-wide">Punong Barangay</p>
          </div>

          <!-- Right Section (Signature Box) -->
          <div class="w-1/3 text-center">
            <div class="border border-dashed p-4 h-24 flex flex-col justify-end">
              <p class="font-semibold text-sm uppercase tracking-narrow">{{ resident.name }}</p>
              <p class="text-sm italic text-gray-600">Signature over printed name</p>
            </div>
          </div>
        </div>

        <!-- Footer line -->
        <!-- Footer -->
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

const { generatePdf } = usePrintPdf()
const { downloadPdf, busy } = usePdfExport()
const route = useRoute()
const rawData = route.query.data ? decodeURIComponent(route.query.data) : null
const parseData = rawData ? JSON.parse(rawData) : {}
const barangay = window.env.barangayName
const municipality = window.env.barangayMunicipality
const province = window.env.barangayProvince
const punongBarangay = window.env.barangayChairman

console.log('Received certificate data:', parseData)
const resident = ref({
  name: parseData.resident_name,
  purpose: parseData.purpose,
  marital_status: parseData.marital_status,
  house_no_st: parseData.house_no_st,
  sitio: parseData.sitio,
  control_number: parseData.control_number,
  residingSince: parseData.resident_since
    ? new Date(parseData.resident_since).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
      })
    : '',
  date_issued: parseData.date_issued
    ? (() => {
        const date = new Date(parseData.date_issued)
        const day = date.getDate()
        const month = date.toLocaleString('en-US', { month: 'long' })
        const year = date.getFullYear()
        return `Issued this ${day} day of ${month}, ${year}`
      })()
    : '',
  certification_type: parseData.certification_type
})

function formatOrdinal(n) {
  const s = ["th", "st", "nd", "rd"]
  const v = n % 100
  return n + (s[(v-20) %10]|| s[v] || s[0])
}

const issuedAtInput = ref(new Date().toISOString().slice(0, 10))

const issuedAt = computed(() => new Date(issuedAtInput.value))
const day = computed(() => formatOrdinal(issuedAt.value.getDate()))
const monthYear = computed(() => {
  const opts = { month: 'long', year: 'numeric' }
  return issuedAt.value.toLocaleDateString(undefined, opts)
})
const formattedDate = computed(() => issuedAt.value.toLocaleDateString())

const exportPdf = () => {
  downloadPdf(
    'certificate-area',
    `${resident.value.certification_type.replace(/\s+/g, '_').toLowerCase()}_${new Date().toISOString().slice(0, 10)}.pdf`
  )
}


</script>


