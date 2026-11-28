<template>
  <div class="p-6 min-h-screen">
    <div class="max-w-4xl mx-auto">
      <!-- Top buttons -->
      <div class="flex items-center justify-center mb-6 print-hide">
        <div class="flex gap-2">
          <button @click="exportPdf" class="btn btn-accent">Export PDF</button>
          <button @click="generatePdf('permit-area')" class="btn btn-ghost">Print</button>
        </div>
      </div>

      <!-- Printable area -->
      <div
        id="permit-area"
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

        <!-- Header -->
        <div class="relative mb-6">
          <div class="flex items-start justify-between">
            <img
              src="../assets/barangay-logo.png"
              alt="Barangay Logo"
              class="w-24 h-24 object-contain"
            />

            <div class="flex-1 text-center">
              <h2 class="text-xl font-semibold">Republic of the Philippines</h2>
              <h3 class="text-lg font-medium">Province of {{ province }}</h3>
              <h3 class="text-lg font-medium">Municipality of {{ municipality }}</h3>
              <h4 class="text-base font-semibold">BARANGAY {{ barangay.toUpperCase() }}</h4>
              <p class="font-bold text-xl uppercase mt-4">OFFICE OF THE PUNONG BARANGAY</p>
            </div>

            <img
              src="../assets/Bagong_Pilipinas_logo.png"
              alt="Bagong Pilipinas Logo"
              class="w-24 h-24 object-contain"
            />
          </div>

          <hr class="my-4 border-gray-300 border-2" />
          <div class="text-right mb-4">
            Business Permit No.: <span class="font-semibold">{{ permit.permit_no }}</span>
          </div>
        </div>

        <!-- Title -->
        <h1 class="text-2xl font-extrabold text-center uppercase underline mb-8">
          Barangay Business Clearance
        </h1>

        <!-- Body -->
        <div class="relative text-gray-900 leading-relaxed text-justify">
          <p class="indent-8 mb-4">
            This is to certify that the business establishment operating under the name
            <span class="font-semibold underline decoration-gray-400 capitalize">{{
              permit.business_name
            }}</span>, owned and managed by
            <span class="font-semibold underline decoration-gray-400 capitalize">{{
              permit.owner_name
            }}</span>, with business address located at
            <span class="font-semibold underline decoration-gray-400 capitalize">{{
              permit.business_address
            }}</span>, has been duly inspected and verified by this Barangay and has complied with
            the existing barangay ordinances and regulations governing the operation of business
            within this jurisdiction.
          </p>

          <p class="indent-8 mb-4">
            The said business is hereby granted permission to operate within the territorial
            jurisdiction of Barangay
            <span class="font-semibold underline decoration-gray-400">{{ barangay }}</span>,
            Municipality of
            <span class="font-semibold underline decoration-gray-400">{{ municipality }}</span>,
            Province of
            <span class="font-semibold underline decoration-gray-400">{{ province }}</span>,
            subject to the rules, regulations, and policies of this Barangay and other concerned
            government agencies.
          </p>

          <p class="indent-8 mb-4">
            Business Type:
            <span class="font-semibold underline decoration-gray-400 capitalize">{{
              permit.business_type
            }}</span>
            <br />
            Nature of Business:
            <span class="font-semibold underline decoration-gray-400 capitalize">{{
              permit.nature_of_business
            }}</span>
          </p>

          <p class="indent-8 mb-4">
            This clearance is valid from
            <span class="font-semibold underline decoration-gray-400">{{
              formatDate(permit.date_issued)
            }}</span>
            until
            <span class="font-semibold underline decoration-gray-400">{{
              formatDate(permit.validity_date)
            }}</span
            >, unless sooner revoked or suspended.
          </p>

          <p class="indent-8 mb-4">
            This Barangay Business Clearance is issued upon the request of the above-named owner for
            whatever legal purpose it may serve.
          </p>

          <p class="mt-8">
            Issued this
            <span class="font-semibold underline decoration-gray-400">{{ day }}</span>
            day of
            <span class="font-semibold underline decoration-gray-400">{{ monthYear }}</span>
            , at Barangay {{ barangay }}, {{ municipality }}, {{ province }}.
          </p>

          <div v-if="permit.remarks" class="mt-6 text-sm">
            <p><span class="font-semibold">Remarks:</span> {{ permit.remarks }}</p>
          </div>
        </div>

        <!-- Signatures -->
        <div class="relative mt-16 flex justify-between">
          <div class="w-1/2">
            <p class="text-sm tracking-wide mb-8">Certified by:</p>
            <p class="font-semibold underline decoration-gray-400">Hon. {{ punongBarangay }}</p>
            <p class="text-sm uppercase tracking-wide">Punong Barangay</p>
          </div>

          <div class="w-1/3 text-center">
            <div class="border border-dashed p-4 h-24 flex flex-col justify-end">
              <p class="font-semibold text-sm uppercase tracking-narrow">
                {{ permit.owner_name }}
              </p>
              <p class="text-sm italic text-gray-600">Signature over printed name</p>
            </div>
          </div>
        </div>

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

    <!-- Loading overlay -->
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

console.log('Received business permit data:', parseData)

const permit = ref({
  permit_no: parseData.permit_no || '',
  business_name: parseData.business_name || '',
  owner_name: parseData.owner_name || '',
  business_address: parseData.business_address || '',
  business_type: parseData.business_type || '',
  nature_of_business: parseData.nature_of_business || '',
  date_issued: parseData.date_issued || '',
  validity_date: parseData.validity_date || '',
  status: parseData.status || '',
  remarks: parseData.remarks || ''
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

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

const type = 'Business Permit'
const exportPdf = () => {
  downloadPdf(
    'permit-area',
    `${type.replace(/\s+/g, '_').toLowerCase()}_${new Date().toISOString().slice(0, 10)}.pdf`
  )
}


</script>

<style scoped>
@media print {
  body * {
    display: none !important;
  }
  .print-hide {
    display: none !important;
  }
  #permit-area {
    display: block !important;
    position: relative;
    width: 210mm;
    height: 297mm;
    margin: 0 auto;
    -webkit-print-color-adjust: exact;
    background: white !important;
  }
}
</style>
