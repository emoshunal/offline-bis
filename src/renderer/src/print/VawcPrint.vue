<template>
  <div class="p-6 min-h-screen">
    <div class="max-w-4xl mx-auto">
      <!-- Top Control Buttons (Hidden on Print) -->
      <div class="flex items-center justify-center mb-6 print-hide">
        <div class="flex gap-2">
          <button @click="exportArea" class="btn btn-accent">Export PDF</button>
          <button @click="printPreview" class="btn btn-ghost">Print</button>
        </div>
      </div>

      <!-- Printable Blotter Report Area -->
      <div
        id="blotter-area"
        class="relative bg-white shadow-lg mx-auto p-12 w-[794px] min-h-[1123px] overflow-hidden"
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
            <img src="../assets/Bagong_Pilipinas_logo.png" alt="Bagong Pilipinas Logo" class="w-24 h-24" />
          </div>

          <hr class="my-4 border-gray-300 border-2" />
          <div class="text-right mb-4">
            <span class="font-semibold">Case No.:</span> {{ blotter.case_no }}
          </div>
        </div>

        <!-- Report Title -->
        <h1
          class="text-2xl font-extrabold text-center uppercase underline mb-8 tracking-wide"
        >
          Barangay VAWC Report
        </h1>

        <!-- Report Content -->
        <div class="text-gray-900 leading-relaxed text-justify space-y-4">
          <p>
            <span class="font-semibold">Blotter Type:</span>
            {{ blotter.blotter_type }}
          </p>

          <p>
            <span class="font-semibold">Complainant(s):</span>
            {{ blotter.complainants }}
          </p>

          <p>
            <span class="font-semibold">Respondent(s):</span>
            {{ blotter.respondents }}
          </p>

          <p>
            <span class="font-semibold">Case Type:</span>
            {{ blotter.case_type }}
          </p>

          <p>
            <span class="font-semibold">Case Status:</span>
            {{ blotter.case_status }}
          </p>

          <p>
            <span class="font-semibold">Date Filed:</span>
            {{ blotter.date_filed }}
          </p>

          <p>
            <span class="font-semibold">Hearing Date:</span>
            {{ blotter.hearing_date || 'No hearing scheduled' }}
          </p>

          <div>
            <p class="font-semibold mb-1">Description of Incident:</p>
            <div
              class="border border-gray-300 rounded-md p-4 bg-gray-50 whitespace-pre-wrap"
            >
              {{ blotter.description || 'No description provided.' }}
            </div>
          </div>

          <p class="mt-8">
            This report is issued this
            <span class="font-semibold underline decoration-gray-400">{{ day }}</span>
            day of
            <span class="font-semibold underline decoration-gray-400">{{ monthYear }}</span>,
            at Barangay {{ barangay }}, {{ municipality }}, Province of {{ province }}.
          </p>
        </div>

        <!-- Signatures -->
        <div class="relative mt-16 flex justify-between">
          <div class="w-1/2">
            <p class="text-sm tracking-wide mb-8">Prepared by:</p>
            <p class="font-semibold underline decoration-gray-400">
              {{ blotter.created_by || 'Maria Mansanilya' }}
            </p>
            <p class="text-sm uppercase tracking-wide">Barangay Secretary</p>
          </div>

          <div class="w-1/2 text-right">
            <p class="text-sm tracking-wide mb-8">Noted by:</p>
            <p class="font-semibold underline decoration-gray-400">Hon. {{ punongBarangay }}</p>
            <p class="text-sm uppercase tracking-wide">Punong Barangay</p>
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

    <!-- Loading Overlay -->
    <div
      v-if="busy"
      class="fixed inset-0 bg-black/80 flex items-center justify-center text-white"
    >
      <LoadingIcon />
      <p class="text-2xl ml-3">Generating PDF...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import html2canvas from 'html2canvas-pro'
import jsPDF from 'jspdf'
import LoadingIcon from '../components/Shared/LoadingIcon.vue'

const route = useRoute()
const rawData = route.query.data ? decodeURIComponent(route.query.data) : null
const parseData = rawData ? JSON.parse(rawData) : {}
const busy = ref(false)
const barangay = window.env.barangayName
const municipality = window.env.barangayMunicipality
const province = window.env.barangayProvince
const punongBarangay = window.env.barangayChairman

const blotter = ref({
  case_no: parseData.case_no,
  blotter_type: parseData.blotter_type,
  complainants: parseData.complainants,
  respondents: parseData.respondents,
  case_type: parseData.case_type,
  case_status: parseData.case_status,
  date_filed: parseData.date_filed,
  hearing_date: parseData.hearing_date,
  description: parseData.description,
  created_by: parseData.created_by
})

const issuedAtInput = ref(new Date().toISOString().slice(0, 10))
const issuedAt = computed(() => new Date(issuedAtInput.value))
const day = computed(() => issuedAt.value.getDate())
const monthYear = computed(() =>
  issuedAt.value.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
)

function printPreview() {
  window.print()
}

async function exportArea() {
  try {
    busy.value = true
    const el = document.getElementById('blotter-area')
    if (!el) return alert('Printable area not found')

    await new Promise((r) => setTimeout(r, 200))
    const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#fff' })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('portrait', 'mm', 'a4')

    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const margin = 10
    const imgWidth = pageWidth - margin * 2
    const imgHeight = (canvas.height * imgWidth) / canvas.width

    let heightLeft = imgHeight
    let position = margin
    pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight)
    heightLeft -= pageHeight - margin * 2

    while (heightLeft > 0) {
      position = heightLeft - imgHeight + margin
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight)
      heightLeft -= pageHeight - margin * 2
    }

    pdf.save(`Blotter_Report_${blotter.value.case_no}.pdf`)
  } catch (error) {
    console.error('PDF export failed:', error)
    alert('Error generating PDF.')
  } finally {
    busy.value = false
  }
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
  #blotter-area {
    display: block !important;
    position: relative;
    width: 210mm;
    height: 297mm;
    margin: 0 auto;
    padding: 0;
    box-shadow: none !important;
    background: white !important;
    -webkit-print-color-adjust: exact;
  }
  #blotter-area * {
    box-shadow: none !important;
  }
  html,
  body {
    width: 210mm;
    height: 297mm;
    margin: 0;
    padding: 0;
    background: white;
  }
}
</style>
