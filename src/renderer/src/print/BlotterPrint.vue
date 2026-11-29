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
            <img
              src="../assets/Bagong_Pilipinas_logo.png"
              alt="Bagong Pilipinas Logo"
              class="w-24 h-24"
            />
          </div>

          <hr class="my-4 border-gray-300 border-2" />
          <div class="text-right mb-4">
            <span class="font-semibold">Blotter Case No.:</span> {{ blotter.case_no }}
          </div>
        </div>

        <!-- Report Title -->
        <h1 class="text-2xl font-extrabold text-center uppercase underline mb-8 tracking-wide">
          Barangay Blotter Report
        </h1>

        <!-- Report Content -->
        <div class="text-gray-900 leading-relaxed text-justify space-y-4">
          <p>
            <span class="font-semibold">Complainant(s):</span><br />
            <span class="whitespace-pre-line">
              {{
                (() => {
                  try {
                    const raw = blotter.complainants
                    const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                    if (!Array.isArray(arr) || arr.length === 0) return 'N/A'
                    return arr
                      .map(
                        (p) =>
                          `${p.name || 'N/A'}\n ${p.contact || 'No contact'}\n ${p.address || 'No address'}`
                      )
                      .join('\n\n')
                  } catch (e) {
                    return 'N/A'
                  }
                })()
              }}
            </span>
          </p>
          <p>
            <span class="font-semibold">Respondent(s):</span><br />
            <span class="whitespace-pre-line">
              {{
                (() => {
                  try {
                    const raw = blotter.respondents
                    const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                    if (!Array.isArray(arr) || arr.length === 0) return 'N/A'
                    return arr
                      .map(
                        (p) =>
                          `${p.name || 'N/A'}\n ${p.contact || 'No contact'}\n ${p.address || 'No address'}`
                      )
                      .join('\n\n')
                  } catch (e) {
                    return 'N/A'
                  }
                })()
              }}
            </span>
          </p>

  
          <p>
            <span class="font-semibold">Case Status:</span>
            {{ blotter.case_status }}
          </p>

          <p>
            <span class="font-semibold">Date of Incident:</span>
            {{ formatDate(blotter.date_filed) }} {{ formatTime(blotter.date_filed) }}
          </p>

          <p>
            <span class="font-semibold">Hearing Date:</span>
            {{ formatDate(blotter.hearing_date) || 'No hearing scheduled' }} {{ formatTime(blotter.hearing_date) }}
          </p>

          <div>
            <p class="font-semibold mb-1">Description of Incident:</p>
            <div class="border border-gray-300 rounded-md p-4 bg-gray-50 whitespace-pre-wrap">
              {{ blotter.description || 'No description provided.' }}
            </div>
          </div>

          <p class="mt-8">
            This report is issued this
            <span class="font-semibold underline decoration-gray-400">{{ day }}</span>
            day of
            <span class="font-semibold underline decoration-gray-400">{{ monthYear }}</span
            >, at Barangay {{ barangay }}, {{ municipality }}, Province of {{ province }}.
          </p>
          <p>Lorem ipsum dolor sit, amet consectetur adipisicing elit. At est repellendus neque enim veritatis voluptates doloribus sapiente rerum recusandae. Fugit ab alias laborum molestiae similique. Obcaecati earum minus vitae maxime ut rerum reiciendis! Minima, ad earum. Autem harum in esse facilis ducimus eius quos accusantium explicabo ab eveniet excepturi perferendis praesentium ea doloremque veniam facere, cum nulla laborum possimus dolor. Sunt eveniet a, distinctio iste quis praesentium incidunt similique nulla voluptates atque aperiam quasi ut assumenda suscipit non rerum quidem, sapiente laudantium saepe! Quo id voluptates dolorem maiores? Sunt nemo accusamus tempora molestias repudiandae mollitia eveniet perspiciatis voluptatem modi! Error, fugit totam. Itaque impedit fugiat aliquid eos, necessitatibus accusantium quam tempore nisi? Totam nihil quasi eaque quis dolorum doloribus reiciendis, nemo dignissimos tenetur cum voluptatibus temporibus inventore. Dolore nihil quas nemo, officia ab odio error esse rem sequi, corporis deleniti eius laboriosam sint molestiae asperiores voluptatibus numquam quis inventore architecto eveniet debitis a ad repudiandae. Assumenda rerum odio reprehenderit error dolorem magni vero explicabo sapiente cupiditate ipsam eaque velit magnam ullam eum similique, quod doloribus hic porro asperiores dolorum. Ut, nam rem dolorem similique in ex architecto possimus ea iure quasi, obcaecati beatae assumenda! Quam dolorum, delectus eum vel assumenda reprehenderit dolor, doloribus maiores velit similique tempora libero animi nulla excepturi perferendis accusantium illum est, repellat culpa officia. Magni ex nihil magnam cumque hic fugiat nulla tenetur, quis optio. Non inventore voluptatibus mollitia iste quam iure natus omnis voluptatem repudiandae, molestiae nam debitis repellat dolorem sint harum a repellendus. Adipisci totam minima inventore, facilis, voluptate veritatis, eius ipsa impedit aspernatur nihil obcaecati ex quae ullam sequi. Atque vero natus ad officiis sed eos velit provident facilis minus sint numquam quis, dignissimos qui perferendis repellat ab exercitationem. Voluptate, excepturi vitae iusto dicta nesciunt id doloremque similique laborum, asperiores dolore debitis minus nemo ex fugit illum harum error possimus, culpa provident magni? Laboriosam obcaecati at dolores tempora, soluta eaque nihil ut similique alias repellendus aliquid commodi id enim dicta totam cumque neque ea doloremque placeat, sapiente excepturi earum officiis quae. Inventore numquam explicabo possimus ex iusto odit animi minus quidem quos quam assumenda eum, recusandae velit blanditiis quasi labore perspiciatis officiis provident incidunt sunt voluptas! Excepturi architecto sint officia nobis iure rem provident voluptate dolores dicta voluptatum sapiente, quod cupiditate laborum saepe eligendi non explicabo dolorum impedit repudiandae. Vel odit quisquam labore a enim aut nihil accusamus beatae nam? Quo cum quis sequi excepturi illum laborum maiores. Quidem, minus! Aliquid officia architecto aperiam in, deserunt asperiores incidunt, eum voluptas suscipit dolorem similique a consequuntur culpa, impedit quis nihil eaque praesentium veritatis! Rem atque porro totam, ipsam voluptate odit eligendi assumenda repellat autem possimus natus? Repellat distinctio corporis ipsam consectetur maiores incidunt modi vel optio nihil, quia maxime non iusto corrupti fugiat ea deleniti sit voluptas sed nostrum. Obcaecati praesentium nisi magnam tempore sit odio ea saepe fugit ab, minus deleniti dolore doloribus, vitae distinctio enim beatae? Porro atque, rem non aperiam molestiae tenetur quam! In nesciunt doloribus quibusdam aut, modi accusamus nostrum?</p>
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
        <div class="absolute bottom-6 left-0 right-0 text-center text-xs text-gray-600 font-serif">
          <hr class="mb-2 border-gray-300 w-[80%] mx-auto" />
          <p>Barangay {{ barangay }}, {{ municipality }}, Province of {{ province }}</p>
          <p class="mt-1 font-semibold text-gray-700 uppercase tracking-wide">
            This document is valid only with the official dry seal
          </p>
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

const route = useRoute()
const rawData = route.query.data ? decodeURIComponent(route.query.data) : null
const parseData = rawData ? JSON.parse(rawData) : {}

const { generatePdf } = usePrintPdf()
const { downloadPdf, busy } = usePdfExport()

const exportPdf = () => {
  downloadPdf(
    'blotter-area',
    `blotter_report_${new Date().toISOString().slice(0,10).pdf}`
  )
}

const barangay = window.env.barangayName
const municipality = window.env.barangayMunicipality
const province = window.env.barangayProvince
const punongBarangay = window.env.barangayChairman

const blotter = ref({
  case_no: parseData.blotter_case_no,
  blotter_type: parseData.blotter_type,
  complainants: parseData.complainants,
  respondents: parseData.respondents,
  case_status: parseData.case_status,
  date_filed: parseData.incident_datetime,
  hearing_date: parseData.hearing_datetime,
  description: parseData.description,
  created_by: parseData.created_by
})
console.log('Blotter Data:', blotter.value)


function printPreview() {
  window.print()
}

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


// async function exportArea() {
//   try {
//     busy.value = true
//     const el = document.getElementById('blotter-area')
//     if (!el) return alert('Printable area not found')

//     await new Promise((r) => setTimeout(r, 200))
//     const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#fff' })
//     const imgData = canvas.toDataURL('image/png')
//     const pdf = new jsPDF('portrait', 'mm', 'a4')

//     const pageWidth = pdf.internal.pageSize.getWidth()
//     const pageHeight = pdf.internal.pageSize.getHeight()
//     const margin = 10
//     const imgWidth = pageWidth - margin * 2
//     const imgHeight = (canvas.height * imgWidth) / canvas.width

//     let heightLeft = imgHeight
//     let position = margin
//     pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight)
//     heightLeft -= pageHeight - margin * 2

//     while (heightLeft > 0) {
//       position = heightLeft - imgHeight + margin
//       pdf.addPage()
//       pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight)
//       heightLeft -= pageHeight - margin * 2
//     }

//     pdf.save(`Blotter_Report_${blotter.value.case_no}.pdf`)
//   } catch (error) {
//     console.error('PDF export failed:', error)
//     alert('Error generating PDF.')
//   } finally {
//     busy.value = false
//   }
// }
</script>
<!-- 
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
</style> -->
