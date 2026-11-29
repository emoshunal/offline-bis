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
                <!-- Report Content -->
                <div class="text-gray-900 leading-relaxed text-justify space-y-0">
                    <p>
                        <span class="font-semibold">Complainant<span
                                v-if="summons.complainants.length > 1">s</span>:</span>
                    </p>
                    <p>
                        <span class="pl-5 block" v-html="(() => {
                            try {
                                const raw = summons.complainants
                                const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                                if (!Array.isArray(arr) || arr.length === 0) return 'N/A'

                                return arr
                                    .map((p) => `<span class='capitalize block'>${p.name || 'N/A'}</span>`)
                                    .join('')
                            } catch {
                                return 'N/A'
                            }
                        })()
                            ">
                        </span>
                    </p>
                    <p>
                        <span class="font-semibold">Respondent<span
                                v-if="summons.respondents.length > 1">s</span>:</span>
                    </p>
                    <p>
                        <span class="pl-5 block" v-html="(() => {
                            try {
                                const raw = summons.respondents
                                const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                                if (!Array.isArray(arr) || arr.length === 0) return 'N/A'

                                return arr
                                    .map((p) => `<span class='capitalize block'>${p.name || 'N/A'}</span>`)
                                    .join('\n')
                            } catch {
                                return 'N/A'
                            }
                        })()
                            ">
                        </span>
                    </p>

                    <p class="pt-4">Nature of Complaint: <span>{{ summons.nature_of_complaint }}</span></p>
                    <p>Date Filed: <span>{{ formatDate(summons.created_at) }} {{ formatTime(summons.created_at)
                    }}</span></p>
                    <p v-if="summons.witnesses">Witness<span v-if="summons.witnesses.length > 1">es</span>: <span class="" v-html="(() => {
                        try {
                            const raw = summons.witnesses
                            const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                            if (!Array.isArray(arr) || arr.length === 0) return 'N/A'

                            return arr
                                .map((p) => `<span class='capitalize'>${p.name || 'N/A'}</span>`)
                                .join(', ')
                        } catch {
                            return 'N/A'
                        }
                    })()
                        ">
                        </span></p>

                    <p class="pt-4">This Arbitration Award is issued after both parties voluntarily
                        submitted to arbitration following unsuccessful mediation and conciliation proceedings
                        conducted before the Lupon Tagapamayapa.</p>
                    <p class="pt-4">After careful consideration of the facts and circumstances presented during the
                        arbitration process,
                        the Lupon Tagapamayapa hereby issues the following award:</p>
                    <ul class="text-decoration-list list-disc ml-8 mt-2">
                        <li class="first-letter:uppercase font-semibold">
                            {{ summons.arbitration_award }}
                        </li>
                    </ul>
                    <p class="pt-4">
                        Issued this {{ day }} day of {{ monthYear }} at Barangay {{ barangay }}, Municipality of {{
                            municipality }}, Province
                        of {{ province }}.
                    </p>
                </div>

                <!-- Signatures -->
                <div class="relative mt-16 flex flex-col">
                    <div class="flex justify-between items-start">
                        <div class="text-left">
                            <p class="tracking-wide text-sm mb-8 font-semibold">SIGNED:</p>
                            <p class="font-semibold underline uppercase decoration-gray-400">
                                {{ punongBarangay }}
                            </p>
                            <p class="text-sm capitalize tracking-wide mb-4">Barangay Chairman</p>
                        </div>
                        <div class="text-left">
                            <p class="tracking-wide text-sm mb-8 font-semibold">SIGNED:</p>
                            <p class="font-semibold underline uppercase decoration-gray-400">
                                {{ lupon }}
                            </p>
                            <p class="text-sm capitalize tracking-wide mb-4">Lupon Chairman</p>
                        </div>
                    </div>
                    <p class="tracking-wide font-semibold mt-4">CONFORME OF THE PARTIES</p>
                    <div class="flex justify-start items-start gap-20">

                        <div class="text-left">

                            <p class="font-semibold uppercase decoration-gray-400" v-html="(() => {
                                try {
                                    const raw = summons.complainants
                                    const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                                    if (!Array.isArray(arr) || arr.length === 0) return 'N/A'

                                    return arr
                                        .map(
                                            (p) =>
                                                `<span class='block underline text-sm mt-4'>${p.name || 'N/A'}</span>`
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
                            <p class="font-semibold uppercase decoration-gray-400" v-html="(() => {
                                try {
                                    const raw = summons.respondents
                                    const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
                                    if (!Array.isArray(arr) || arr.length === 0) return 'N/A'

                                    return arr
                                        .map(
                                            (p) =>
                                                `<span class='block underline text-sm mt-4'>${p.name || 'N/A'}</span>`
                                        )
                                        .join('')
                                } catch {
                                    return 'N/A'
                                }
                            })()
                                "></p>

                            <p class="text-sm tracking-wide">Respondent(s)</p>
                        </div>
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
const lupon = window.env.luponChairman

const summons = ref({
    complainants: parseData.complainants,
    respondents: parseData.respondents,
    created_at: parseData.created_at,
    hearing_date: parseData.hearing_datetime,
    created_by: parseData.created_by_user_id,
    nature_of_complaint: parseData.nature_of_complaint,
    arbitration_award: parseData.arbitration_award,
    witnesses: parseData.witnesses,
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
