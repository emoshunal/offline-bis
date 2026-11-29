<template>
  <TreasuryCrud
    title="Disbursements"
    subtitle="Disbursement vouchers (DV). Approved and Paid vouchers count as spending against the budget."
    entity="disbursements"
    pk="disbursement_id"
    noun="disbursement"
    add-label="New Voucher"
    :columns="columns"
    :fields="fields"
    :filters="filters"
    :search-keys="['payee', 'purpose', 'voucher_no', 'category']"
    search-placeholder="Search payee, purpose, DV no."
    date-key="date"
    :stats="stats"
    :defaults="defaults"
    :before-open="beforeOpen"
    :can-delete="(r) => r.status === 'Pending' || r.status === 'Cancelled'"
    needs-lookups
    empty-text="No disbursements recorded yet."
  />
</template>

<script setup>
import TreasuryCrud from '../../../../components/treasury/TreasuryCrud.vue'
import { treasuryApi, peso, today } from '../../../../composables/useTreasury'

const STATUSES = ['Pending', 'Approved', 'Paid', 'Cancelled']
const STATUS_BADGE = { Pending: 'badge-warning', Approved: 'badge-info', Paid: 'badge-success', Cancelled: 'badge-ghost' }

const columns = [
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'voucher_no', label: 'DV No.', class: 'font-mono' },
  { key: 'payee', label: 'Payee' },
  { key: 'purpose', label: 'Purpose' },
  { key: 'category', label: 'Category' },
  { key: 'appropriation_name', label: 'Appropriation' },
  { key: 'amount', label: 'Amount', type: 'money' },
  { key: 'status', label: 'Status', type: 'badge', badge: (r) => STATUS_BADGE[r.status] }
]

const fields = [
  { key: 'date', label: 'Date', type: 'date', required: true },
  { key: 'voucher_no', label: 'Voucher No.', help: 'Leave as is to use the next DV number.' },
  { key: 'payee', label: 'Payee', required: true, span: 2 },
  { key: 'purpose', label: 'Purpose / Particulars', type: 'textarea', span: 2 },
  {
    key: 'category',
    label: 'Expense Category',
    type: 'select',
    required: true,
    options: (lk, rows) => {
      // keep a no-longer-active category selectable on old records
      const set = new Set(lk.categories)
      rows.forEach((r) => r.category && set.add(r.category))
      return [...set].sort()
    }
  },
  {
    key: 'appropriation_id',
    label: 'Charge to Appropriation',
    type: 'select',
    placeholder: 'None',
    options: (lk) =>
      lk.appropriations.map((a) => ({ value: a.appropriation_id, label: `${a.year} · ${a.department}${a.purpose ? ' – ' + a.purpose : ''}` }))
  },
  { key: 'amount', label: 'Amount (₱)', type: 'number', required: true, step: '0.01' },
  { key: 'status', label: 'Status', type: 'select', options: STATUSES, required: true },
  { key: 'remarks', label: 'Remarks', type: 'textarea', span: 2 }
]

const filters = [
  { key: 'status', label: 'Status', options: STATUSES },
  { key: 'category', label: 'Category', options: (lk, rows) => [...new Set(rows.map((r) => r.category).filter(Boolean))].sort() }
]

const defaults = () => ({ date: today(), status: 'Pending', category: null, appropriation_id: null, amount: null })

async function beforeOpen(form, isNew) {
  if (isNew) form.voucher_no = (await treasuryApi.nextNumbers(form.date)).voucher_no
}

function stats(all, visible) {
  const spent = visible.filter((r) => r.status === 'Approved' || r.status === 'Paid')
  const pending = all.filter((r) => r.status === 'Pending')
  const month = today().slice(0, 7)
  return [
    { label: 'Spent (filtered)', value: peso(spent.reduce((a, r) => a + r.amount, 0)), tone: 'error' },
    {
      label: 'This Month',
      value: peso(all.filter((r) => (r.status === 'Approved' || r.status === 'Paid') && r.date?.startsWith(month)).reduce((a, r) => a + r.amount, 0))
    },
    { label: 'Pending Approval', value: pending.length.toLocaleString(), tone: 'warning', note: peso(pending.reduce((a, r) => a + r.amount, 0)) },
    { label: 'Vouchers (filtered)', value: visible.length.toLocaleString() }
  ]
}
</script>
