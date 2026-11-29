<template>
  <TreasuryCrud
    title="Asset Assignment"
    subtitle="Who is accountable for each asset. Set a return date when the asset is handed back."
    entity="assignments"
    pk="assignment_id"
    noun="assignment"
    add-label="Assign Asset"
    :columns="columns"
    :fields="fields"
    :filters="filters"
    :search-keys="['asset_name', 'assigned_to', 'role', 'property_no']"
    search-placeholder="Search asset or custodian"
    :stats="stats"
    :defaults="() => ({ asset_id: null, date_assigned: today(), condition: 'Good' })"
    needs-lookups
    empty-text="No assignments yet. Add assets first, then assign them here."
  />
</template>

<script setup>
import TreasuryCrud from '../../../../components/treasury/TreasuryCrud.vue'
import { today } from '../../../../composables/useTreasury'

const isActive = (r) => !r.date_returned

const columns = [
  { key: 'asset_name', label: 'Asset', class: 'font-bold' },
  { key: 'assigned_to', label: 'Assigned To' },
  { key: 'role', label: 'Position' },
  { key: 'date_assigned', label: 'Assigned', type: 'date' },
  { key: 'date_returned', label: 'Returned', type: 'date' },
  { key: 'condition', label: 'Condition' },
  {
    key: 'state',
    label: 'Status',
    type: 'badge',
    value: (r) => (isActive(r) ? 'Active' : 'Returned'),
    badge: (r) => (isActive(r) ? 'badge-primary badge-soft' : 'badge-ghost')
  }
]

const fields = [
  {
    key: 'asset_id',
    label: 'Asset',
    type: 'select',
    required: true,
    span: 2,
    placeholder: 'Select asset…',
    options: (lk) => lk.assets.map((a) => ({ value: a.asset_id, label: `${a.name}${a.property_no ? ' (' + a.property_no + ')' : ''}` }))
  },
  { key: 'assigned_to', label: 'Assigned To', required: true },
  { key: 'role', label: 'Position', placeholder: 'e.g. Barangay Secretary' },
  { key: 'date_assigned', label: 'Date Assigned', type: 'date' },
  { key: 'date_returned', label: 'Date Returned', type: 'date' },
  { key: 'condition', label: 'Condition at Assignment', type: 'select', options: ['New', 'Good', 'Fair', 'Poor'] },
  { key: 'remarks', label: 'Remarks', type: 'textarea', span: 2 }
]

const filters = [
  {
    key: 'state',
    label: 'Status',
    options: ['Active', 'Returned'],
    match: (r, v) => (v === 'Active' ? isActive(r) : !isActive(r))
  }
]

function stats(all) {
  const active = all.filter(isActive)
  return [
    { label: 'Active Assignments', value: active.length.toLocaleString(), tone: 'primary' },
    { label: 'Custodians', value: new Set(active.map((r) => r.assigned_to)).size.toLocaleString() },
    { label: 'Returned', value: (all.length - active.length).toLocaleString() },
    { label: 'Total Records', value: all.length.toLocaleString() }
  ]
}
</script>
