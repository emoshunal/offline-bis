<template>
  <TreasuryCrud
    ref="crud"
    title="Household Contributions"
    subtitle="Fees collected from registered households. Each payment issues an OR and counts as a collection."
    entity="collections"
    pk="collection_id"
    noun="contribution"
    add-label="Record Contribution"
    :base-filter="(r) => r.stream === 'household'"
    :columns="columns"
    :fields="fields"
    :filters="filters"
    :search-keys="['payer', 'household_head', 'or_number', 'remarks']"
    search-placeholder="Search payer, household head, OR no."
    date-key="date"
    :stats="stats"
    :defaults="defaults"
    :before-open="beforeOpen"
    :can-edit="(r) => !r.voided"
    :can-delete="false"
    :row-class="(r) => (r.voided ? 'opacity-50 line-through' : '')"
    needs-lookups
    empty-text="No household contributions recorded yet."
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
import { treasuryApi, peso, today, HOUSEHOLD_CATEGORIES } from '../../../../composables/useTreasury'

const crud = ref(null)
const voidDialog = ref(null)

const hhLabel = (r) => (r.household_id ? `HH-${String(r.household_id).padStart(4, '0')}` : '—')

const columns = [
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'household_id', label: 'Household', value: hhLabel, class: 'font-mono' },
  { key: 'household_head', label: 'Household Head' },
  { key: 'payer', label: 'Paid By' },
  { key: 'category', label: 'Type', type: 'badge', badge: () => 'badge-secondary badge-soft' },
  { key: 'or_number', label: 'OR No.', class: 'font-mono' },
  { key: 'amount', label: 'Amount', type: 'money' }
]

const fields = [
  { key: 'date', label: 'Date', type: 'date', required: true },
  { key: 'or_number', label: 'OR Number', help: 'Pre-filled with the next number.' },
  {
    key: 'household_id',
    label: 'Household',
    type: 'select',
    required: true,
    span: 2,
    placeholder: 'Select household…',
    options: (lk) =>
      lk.households.map((h) => ({
        value: h.household_id,
        label: `HH-${String(h.household_id).padStart(4, '0')} · ${h.head}${h.sitio ? ' · ' + h.sitio : ''}`
      })),
    onChange: (form, lk) => {
      const h = lk.households.find((x) => x.household_id === form.household_id)
      if (h && !form.payer) form.payer = h.head
    }
  },
  { key: 'payer', label: 'Paid By', required: true, help: 'Defaults to the household head.' },
  { key: 'category', label: 'Contribution Type', type: 'select', options: HOUSEHOLD_CATEGORIES, required: true },
  { key: 'amount', label: 'Amount (₱)', type: 'number', required: true, step: '0.01' },
  { key: 'remarks', label: 'Remarks', type: 'textarea', span: 2 }
]

const filters = [{ key: 'category', label: 'Type', options: HOUSEHOLD_CATEGORIES }]

const defaults = () => ({ date: today(), stream: 'household', household_id: null, category: null, amount: null })

async function beforeOpen(form, isNew) {
  if (isNew) form.or_number = (await treasuryApi.nextNumbers(form.date)).or_number
}

function stats(all, visible) {
  const valid = visible.filter((r) => !r.voided)
  const byHh = {}
  all.filter((r) => !r.voided).forEach((r) => (byHh[r.household_id] = (byHh[r.household_id] || 0) + r.amount))
  const top = Object.entries(byHh).sort((a, b) => b[1] - a[1])[0]
  const topRow = top && all.find((r) => String(r.household_id) === top[0])
  return [
    { label: 'Total (filtered)', value: peso(valid.reduce((a, r) => a + r.amount, 0)), tone: 'success' },
    { label: 'Payments', value: valid.length.toLocaleString() },
    { label: 'Contributing Households', value: new Set(valid.map((r) => r.household_id)).size.toLocaleString() },
    { label: 'Top Contributor', value: topRow ? hhLabel(topRow) : '—', note: topRow ? `${topRow.household_head || ''} · ${peso(top[1])}` : '' }
  ]
}
</script>
