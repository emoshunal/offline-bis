<template>
  <TreasuryCrud
    ref="crud"
    title="Issued Receipts"
    subtitle="Official receipts from all collections, household contributions and permit fee payments."
    entity="collections"
    pk="collection_id"
    noun="receipt"
    :columns="columns"
    :filters="filters"
    :search-keys="['payer', 'or_number', 'category', 'collected_by']"
    search-placeholder="Search payer or OR no."
    date-key="date"
    :stats="stats"
    :can-add="false"
    :can-edit="false"
    :can-delete="false"
    :row-class="(r) => (r.voided ? 'opacity-50' : '')"
    empty-text="No receipts yet. Record a collection to issue one."
  >
    <template #row-actions="{ row }">
      <RouterLink :to="`/treasurer/receipt/${row.collection_id}`" class="btn btn-xs btn-primary btn-soft">View / Print</RouterLink>
      <button v-if="!row.voided" class="btn btn-xs btn-ghost text-error" @click="voidDialog.open(row)">Void</button>
    </template>
  </TreasuryCrud>
  <VoidReceiptDialog ref="voidDialog" @voided="crud.reload()" />
</template>

<script setup>
import { ref } from 'vue'
import TreasuryCrud from '../../../../components/treasury/TreasuryCrud.vue'
import VoidReceiptDialog from '../../../../components/treasury/VoidReceiptDialog.vue'
import { peso, formatDate, INCOME_CATEGORIES, HOUSEHOLD_CATEGORIES } from '../../../../composables/useTreasury'

const crud = ref(null)
const voidDialog = ref(null)

const columns = [
  { key: 'or_number', label: 'OR No.', class: 'font-mono font-bold' },
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'payer', label: 'Received From' },
  { key: 'category', label: 'Nature of Collection' },
  { key: 'amount', label: 'Amount', type: 'money' },
  { key: 'collected_by', label: 'Issued By' },
  {
    key: 'voided',
    label: 'Status',
    type: 'badge',
    value: (r) => (r.voided ? 'Void' : 'Valid'),
    badge: (r) => (r.voided ? 'badge-error' : 'badge-success badge-soft')
  }
]

const filters = [
  { key: 'category', label: 'Category', options: [...INCOME_CATEGORIES, ...HOUSEHOLD_CATEGORIES] },
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: 'valid', label: 'Valid' },
      { value: 'void', label: 'Void' }
    ],
    match: (r, v) => (v === 'void' ? !!r.voided : !r.voided)
  }
]

function stats(all, visible) {
  const valid = visible.filter((r) => !r.voided)
  const latest = all.filter((r) => !r.voided)[0]
  return [
    { label: 'Amount (filtered)', value: peso(valid.reduce((a, r) => a + r.amount, 0)), tone: 'success' },
    { label: 'Valid Receipts', value: valid.length.toLocaleString() },
    { label: 'Voided', value: visible.filter((r) => r.voided).length.toLocaleString(), tone: 'error' },
    {
      label: 'Latest OR',
      value: latest?.or_number || '—',
      note: latest ? `${formatDate(latest.date)} · ${latest.payer}` : ''
    }
  ]
}
</script>
