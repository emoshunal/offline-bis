<template>
  <div class="min-h-screen bg-base-200 py-8 print:bg-white print:py-0">
    <div class="max-w-xl mx-auto flex justify-between items-center mb-4 print:hidden">
      <button class="btn btn-ghost btn-sm" @click="router.back()">← Back</button>
      <button class="btn btn-primary btn-sm" :disabled="!receipt" @click="print">Print Receipt</button>
    </div>

    <div v-if="error" class="max-w-xl mx-auto alert alert-error">{{ error }}</div>
    <div v-else-if="!receipt" class="text-center py-20"><span class="loading loading-spinner loading-lg text-primary"></span></div>

    <div v-else class="receipt relative max-w-xl mx-auto bg-white text-black shadow-lg print:shadow-none border border-black/20 p-8">
      <div v-if="receipt.voided" class="absolute inset-0 grid place-items-center pointer-events-none">
        <span class="text-[110px] font-black text-red-600/25 -rotate-12 tracking-widest">VOID</span>
      </div>

      <div class="flex items-center gap-4 border-b-2 border-black pb-3">
        <img :src="settings.logo || defaultLogo" alt="Logo" class="w-16 h-16 object-contain" />
        <div class="flex-1 text-center leading-tight">
          <p class="text-[11px]">Republic of the Philippines</p>
          <p class="text-[11px]">Province of {{ settings.province }}</p>
          <p class="text-[11px]">Municipality of {{ settings.municipality }}</p>
          <p class="font-black uppercase">Barangay {{ settings.barangay }}</p>
          <p v-if="settings.contact" class="text-[10px]">{{ settings.contact }}</p>
        </div>
        <div class="w-16"></div>
      </div>

      <div class="flex justify-between items-end mt-4">
        <h2 class="text-xl font-black tracking-widest">OFFICIAL RECEIPT</h2>
        <div class="text-right">
          <p class="text-[10px] uppercase">No.</p>
          <p class="font-mono text-lg font-black text-red-700">{{ receipt.or_number }}</p>
        </div>
      </div>

      <div class="grid grid-cols-[110px_1fr] gap-y-2 text-sm mt-4">
        <span class="text-[11px] uppercase">Date</span>
        <span class="border-b border-black/40 font-semibold">{{ formatDate(receipt.date) }}</span>
        <span class="text-[11px] uppercase">Received from</span>
        <span class="border-b border-black/40 font-semibold">{{ receipt.payer }}</span>
        <template v-if="receipt.household_id">
          <span class="text-[11px] uppercase">Household</span>
          <span class="border-b border-black/40">
            HH-{{ String(receipt.household_id).padStart(4, '0') }} {{ receipt.household_head ? '· ' + receipt.household_head : '' }}
          </span>
        </template>
      </div>

      <table class="w-full text-sm mt-5 border border-black">
        <thead>
          <tr class="border-b border-black bg-black/5">
            <th class="text-left p-2 text-[11px] uppercase">Nature of Collection</th>
            <th class="text-right p-2 text-[11px] uppercase w-36">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr class="align-top h-20">
            <td class="p-2">
              {{ receipt.category }}
              <p v-if="receipt.remarks" class="text-[11px] text-black/60 mt-1">{{ receipt.remarks }}</p>
            </td>
            <td class="p-2 text-right tabular-nums">{{ peso(receipt.amount) }}</td>
          </tr>
          <tr class="border-t border-black font-black">
            <td class="p-2 text-right uppercase text-[11px]">Total</td>
            <td class="p-2 text-right tabular-nums">{{ peso(receipt.amount) }}</td>
          </tr>
        </tbody>
      </table>

      <p class="text-[11px] mt-3">
        <span class="uppercase">Amount in words:</span>
        <span class="font-semibold italic"> {{ amountInWords(receipt.amount) }}</span>
      </p>

      <div class="flex justify-end mt-10">
        <div class="text-center w-60">
          <p class="border-b border-black font-bold uppercase">{{ settings.treasurer || receipt.collected_by || '' }}&nbsp;</p>
          <p class="text-[11px]">Barangay Treasurer / Collecting Officer</p>
        </div>
      </div>

      <p v-if="receipt.voided" class="text-[11px] text-red-700 mt-4">VOIDED: {{ receipt.void_reason }}</p>
      <p v-if="settings.footerNote" class="text-[10px] text-center text-black/60 mt-6 border-t border-black/20 pt-2">
        {{ settings.footerNote }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { peso, formatDate } from '../../../composables/useTreasury'
import { amountInWords } from '../../../utils/amountInWords'
import defaultLogo from '../../../assets/barangay-logo.png'
import { useReceiptSettings } from './useReceiptSettings'

const route = useRoute()
const router = useRouter()
const receipt = ref(null)
const error = ref('')
const { settings, loadSettings } = useReceiptSettings()

onMounted(async () => {
  try {
    await loadSettings()
    const res = await window.api.treasuryList('collections')
    if (!res.success) throw new Error(res.error)
    receipt.value = res.rows.find((r) => String(r.collection_id) === String(route.params.id))
    if (!receipt.value) error.value = 'Receipt not found.'
  } catch (err) {
    error.value = err.message
  }
})

function print() {
  window.print()
}

</script>

<style scoped>
@media print {
  @page {
    size: A5 portrait;
    margin: 10mm;
  }
  .receipt {
    border: none;
    max-width: none;
  }
}
</style>
