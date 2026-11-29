<template>
  <TreasuryCrud
    ref="crud"
    title="Collection Records"
    subtitle="Every peso received by the barangay. Each entry is one official receipt (OR)."
    entity="collections"
    pk="collection_id"
    noun="collection"
    add-label="Record Collection"
    :columns="columns"
    :fields="fields"
    :filters="filters"
    :search-keys="['payer', 'or_number', 'remarks', 'category']"
    search-placeholder="Search payer, OR no., remarks"
    date-key="date"
    :stats="stats"
    :defaults="defaults"
    :before-open="beforeOpen"
    :can-edit="(r) => !r.voided && r.stream === 'general'"
    :can-delete="false"
    :row-class="(r) => (r.voided ? 'opacity-50 line-through' : '')"
    needs-lookups
  >
    <template #row-actions="{ row }">
      <RouterLink :to="`/treasurer/receipt/${row.collection_id}`" class="btn btn-xs btn-ghost">Receipt</RouterLink>
      <button v-if="!row.voided" class="btn btn-xs btn-ghost text-error" @click="voidDialog.open(row)">Void</button>
    </template>
  </TreasuryCrud>
  <VoidReceiptDialog ref="voidDialog" @voided="crud.reload()" />
</template>

<script setup>
import { ref } from 'vue'
import TreasuryCrud from '../../../../components/treasury/TreasuryCrud.vue'
import VoidReceiptDialog from '../../../../components/treasury/VoidReceiptDialog.vue'
import { treasuryApi, peso, today, INCOME_CATEGORIES, HOUSEHOLD_CATEGORIES } from '../../../../composables/useTreasury'

const crud = ref(null)
const voidDialog = ref(null)

const STREAM_LABEL = { general: 'General', household: 'Household', permit: 'Permit fee' }
const CATEGORY_BADGE = {
  'Business Permit': 'badge-primary',
  'Barangay Clearance': 'badge-warning',
  Certificate: 'badge-success',
  'Community Tax': 'badge-info'
}

const columns = [
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'or_number', label: 'OR No.', class: 'font-mono' },
  { key: 'payer', label: 'Payer' },
  {
    key: 'category',
    label: 'Category',
    type: 'badge',
    badge: (r) => (HOUSEHOLD_CATEGORIES.includes(r.category) ? 'badge-secondary badge-soft' : CATEGORY_BADGE[r.category] || 'badge-ghost')
  },
  { key: 'stream', label: 'Source', value: (r) => (r.voided ? 'VOID' : STREAM_LABEL[r.stream] || r.stream) },
  { key: 'amount', label: 'Amount', type: 'money' },
  { key: 'remarks', label: 'Remarks', value: (r) => (r.voided ? `Void: ${r.void_reason}` : r.remarks) }
]

const fields = [
  { key: 'date', label: 'Date', type: 'date', required: true },
  { key: 'or_number', label: 'OR Number', help: 'Pre-filled with the next number. Change it to match the printed OR.' },
  { key: 'payer', label: 'Payer', required: true, span: 2 },
  { key: 'category', label: 'Category', type: 'select', options: INCOME_CATEGORIES, required: true },
  { key: 'amount', label: 'Amount (₱)', type: 'number', required: true, step: '0.01' },
  { key: 'remarks', label: 'Remarks', type: 'textarea', span: 2 }
]

const filters = [
  { key: 'category', label: 'Category', options: [...INCOME_CATEGORIES, ...HOUSEHOLD_CATEGORIES] },
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: 'valid', label: 'Valid' },
      { value: 'void', label: 'Voided' }
    ],
    match: (r, v) => (v === 'void' ? !!r.voided : !r.voided)
  }
]

const defaults = () => ({ date: today(), stream: 'general', category: null, amount: null })

async function beforeOpen(form, isNew) {
  if (isNew) form.or_number = (await treasuryApi.nextNumbers(form.date)).or_number
}

function stats(all, visible) {
  const valid = visible.filter((r) => !r.voided)
  const month = today().slice(0, 7)
  const thisMonth = all.filter((r) => !r.voided && r.date?.startsWith(month))
  const byCat = {}
  all.filter((r) => !r.voided).forEach((r) => (byCat[r.category] = (byCat[r.category] || 0) + r.amount))
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0]
  return [
    { label: 'Total (filtered)', value: peso(valid.reduce((a, r) => a + r.amount, 0)), tone: 'success' },
    { label: 'Receipts (filtered)', value: valid.length.toLocaleString() },
    { label: 'This Month', value: peso(thisMonth.reduce((a, r) => a + r.amount, 0)), tone: 'primary' },
    { label: 'Top Source', value: top ? top[0] : '—', note: top ? peso(top[1]) : '' }
  ]
}
</script>
