<template>
  <TreasuryCrud
    title="Maintenance Logs"
    subtitle="Scheduled and completed servicing of barangay assets."
    entity="maintenance"
    pk="maintenance_id"
    noun="maintenance log"
    add-label="Log Maintenance"
    :columns="columns"
    :fields="fields"
    :filters="filters"
    :search-keys="['asset_name', 'service_type', 'provider', 'remarks']"
    search-placeholder="Search asset, service, provider"
    date-key="date"
    :stats="stats"
    :defaults="() => ({ asset_id: null, date: today(), status: 'Scheduled', cost: 0 })"
    needs-lookups
    empty-text="No maintenance logged yet."
  />
</template>

<script setup>
import TreasuryCrud from '../../../../components/treasury/TreasuryCrud.vue'
import { peso, today } from '../../../../composables/useTreasury'

const STATUSES = ['Scheduled', 'Pending', 'Completed']
const BADGE = { Scheduled: 'badge-info badge-soft', Pending: 'badge-warning', Completed: 'badge-success' }

const columns = [
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'asset_name', label: 'Asset', class: 'font-bold' },
  { key: 'service_type', label: 'Service' },
  { key: 'provider', label: 'Provider' },
  { key: 'cost', label: 'Cost', type: 'money' },
  { key: 'status', label: 'Status', type: 'badge', badge: (r) => BADGE[r.status] },
  { key: 'remarks', label: 'Remarks' }
]

const fields = [
  {
    key: 'asset_id',
    label: 'Asset',
    type: 'select',
    required: true,
    span: 2,
    placeholder: 'Select asset…',
    options: (lk) => lk.assets.map((a) => ({ value: a.asset_id, label: a.name }))
  },
  { key: 'date', label: 'Date', type: 'date', required: true },
  { key: 'status', label: 'Status', type: 'select', options: STATUSES, required: true },
  { key: 'service_type', label: 'Service Type', placeholder: 'e.g. Oil change, repair' },
  { key: 'provider', label: 'Service Provider' },
  { key: 'cost', label: 'Cost (₱)', type: 'number', step: '0.01', help: 'Record the payment itself as a disbursement voucher.' },
  { key: 'remarks', label: 'Remarks', type: 'textarea', span: 2 }
]

const filters = [{ key: 'status', label: 'Status', options: STATUSES }]

function stats(all, visible) {
  const t = today()
  const upcoming = all.filter((r) => r.status !== 'Completed' && r.date >= t)
  const overdue = all.filter((r) => r.status !== 'Completed' && r.date < t)
  return [
    { label: 'Upcoming', value: upcoming.length.toLocaleString(), tone: 'primary' },
    { label: 'Past Due', value: overdue.length.toLocaleString(), tone: 'error' },
    { label: 'Completed', value: all.filter((r) => r.status === 'Completed').length.toLocaleString(), tone: 'success' },
    { label: 'Cost (filtered, completed)', value: peso(visible.filter((r) => r.status === 'Completed').reduce((a, r) => a + (r.cost || 0), 0)) }
  ]
}
</script>
