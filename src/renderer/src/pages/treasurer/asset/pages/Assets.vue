<template>
  <TreasuryCrud
    title="Assets"
    subtitle="Barangay property and equipment. Assignment and last maintenance are kept up to date from their own pages."
    entity="assets"
    pk="asset_id"
    noun="asset"
    add-label="Add Asset"
    :columns="columns"
    :fields="fields"
    :filters="filters"
    :search-keys="['name', 'property_no', 'category', 'assigned_to', 'location']"
    search-placeholder="Search name, property no., custodian"
    :stats="stats"
    :defaults="() => ({ condition: 'Good', value: null })"
  />
</template>

<script setup>
import TreasuryCrud from '../../../../components/treasury/TreasuryCrud.vue'
import { peso } from '../../../../composables/useTreasury'

const CATEGORIES = ['IT Equipment', 'Office Equipment', 'Furniture & Fixtures', 'Vehicles', 'Appliances', 'Tools', 'Medical Equipment', 'Disaster Response', 'Buildings & Structures', 'Others']
const CONDITIONS = ['New', 'Good', 'Fair', 'Poor', 'For Repair', 'Unserviceable']
const COND_BADGE = { New: 'badge-success', Good: 'badge-success badge-soft', Fair: 'badge-warning badge-soft', Poor: 'badge-warning', 'For Repair': 'badge-error badge-soft', Unserviceable: 'badge-error' }

const columns = [
  { key: 'property_no', label: 'Property No.', class: 'font-mono' },
  { key: 'name', label: 'Asset', class: 'font-bold' },
  { key: 'category', label: 'Category' },
  { key: 'condition', label: 'Condition', type: 'badge', badge: (r) => COND_BADGE[r.condition] || 'badge-ghost' },
  { key: 'assigned_to', label: 'Assigned To', value: (r) => r.assigned_to || r.location },
  { key: 'date_acquired', label: 'Acquired', type: 'date' },
  { key: 'last_maintenance', label: 'Last Serviced', type: 'date' },
  { key: 'value', label: 'Value', type: 'money' }
]

const fields = [
  { key: 'name', label: 'Asset Name', required: true, span: 2 },
  { key: 'property_no', label: 'Property No.' },
  { key: 'category', label: 'Category', type: 'select', options: CATEGORIES },
  { key: 'condition', label: 'Condition', type: 'select', options: CONDITIONS },
  { key: 'location', label: 'Location', placeholder: 'e.g. Barangay Hall' },
  { key: 'date_acquired', label: 'Date Acquired', type: 'date' },
  { key: 'value', label: 'Acquisition Cost (₱)', type: 'number', step: '0.01' },
  { key: 'remarks', label: 'Remarks', type: 'textarea', span: 2 }
]

const filters = [
  { key: 'category', label: 'Category', options: CATEGORIES },
  { key: 'condition', label: 'Condition', options: CONDITIONS }
]

function stats(all, visible) {
  return [
    { label: 'Assets (filtered)', value: visible.length.toLocaleString() },
    { label: 'Total Value', value: peso(visible.reduce((a, r) => a + (r.value || 0), 0)), tone: 'primary' },
    { label: 'Needs Repair', value: all.filter((r) => ['Poor', 'For Repair'].includes(r.condition)).length.toLocaleString(), tone: 'warning' },
    { label: 'Unassigned', value: all.filter((r) => !r.assigned_to).length.toLocaleString() }
  ]
}
</script>
