<template>
  <TreasuryCrud
    ref="crud"
    title="Business Permit Fees"
    subtitle="Assess fees for business permits, then record payment to issue the official receipt."
    entity="permitFees"
    pk="permit_fee_id"
    noun="permit fee"
    add-label="Assess Fee"
    :columns="columns"
    :fields="fields"
    :filters="filters"
    :search-keys="['business_name', 'owner', 'or_number', 'business_type']"
    search-placeholder="Search business, owner, OR no."
    date-key="date"
    :stats="stats"
    :defaults="defaults"
    :can-edit="(r) => r.status !== 'Paid'"
    :can-delete="(r) => r.status !== 'Paid'"
    needs-lookups
    empty-text="No permit fees assessed yet."
  >
    <template #row-actions="{ row }">
      <button v-if="row.status !== 'Paid'" class="btn btn-xs btn-success btn-soft" @click="openPay(row)">Record Payment</button>
      <RouterLink v-else-if="row.collection_id" :to="`/treasurer/receipt/${row.collection_id}`" class="btn btn-xs btn-ghost">
        Receipt
      </RouterLink>
    </template>
  </TreasuryCrud>

  <dialog ref="payDlg" class="modal">
    <div class="modal-box max-w-md">
      <h3 class="text-lg font-black">Record payment</h3>
      <p v-if="payRow" class="text-sm text-muted-foreground">{{ payRow.business_name }} · {{ peso(payRow.amount) }}</p>
      <div v-if="payError" role="alert" class="alert alert-error alert-soft text-sm mt-3">{{ payError }}</div>
      <div class="grid grid-cols-2 gap-3 mt-4">
        <label class="flex flex-col gap-1">
          <span class="text-xs font-bold">Date paid</span>
          <input v-model="payment.date" type="date" class="input" />
        </label>
        <label class="flex flex-col gap-1">
          <span class="text-xs font-bold">OR Number</span>
          <input v-model="payment.or_number" class="input font-mono" />
        </label>
      </div>
      <div class="modal-action">
        <button class="btn btn-ghost" @click="payDlg.close()">Cancel</button>
        <button class="btn btn-success" :disabled="paying" @click="confirmPay">
          <span v-if="paying" class="loading loading-spinner loading-xs"></span>
          Mark as Paid
        </button>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { ref } from 'vue'
import TreasuryCrud from '../../../../components/treasury/TreasuryCrud.vue'
import { treasuryApi, peso, today } from '../../../../composables/useTreasury'

const crud = ref(null)
const payDlg = ref(null)
const payRow = ref(null)
const payment = ref({ date: '', or_number: '' })
const payError = ref('')
const paying = ref(false)

const STATUS_BADGE = { Paid: 'badge-success', Pending: 'badge-warning', Overdue: 'badge-error', Waived: 'badge-ghost' }

const columns = [
  { key: 'date', label: 'Assessed', type: 'date' },
  { key: 'business_name', label: 'Business' },
  { key: 'owner', label: 'Owner' },
  { key: 'business_type', label: 'Type' },
  { key: 'due_date', label: 'Due', type: 'date' },
  { key: 'amount', label: 'Fee', type: 'money' },
  { key: 'display_status', label: 'Status', type: 'badge', badge: (r) => STATUS_BADGE[r.display_status] || 'badge-ghost' },
  { key: 'or_number', label: 'OR No.', class: 'font-mono' }
]

const fields = [
  {
    key: 'business_permit_id',
    label: 'Business Permit (from Secretary records)',
    type: 'select',
    span: 2,
    placeholder: 'Not linked — enter details below',
    options: (lk) =>
      lk.permits.map((p) => ({ value: p.business_permit_id, label: `${p.permit_no || '—'} · ${p.business_name}` })),
    onChange: (form, lk) => {
      const p = lk.permits.find((x) => x.business_permit_id === form.business_permit_id)
      if (p) {
        form.business_name = p.business_name
        form.owner = p.owner_name
        form.business_type = p.business_type
      }
    }
  },
  { key: 'business_name', label: 'Business Name', required: true },
  { key: 'owner', label: 'Owner' },
  { key: 'business_type', label: 'Business Type' },
  { key: 'amount', label: 'Fee Amount (₱)', type: 'number', required: true, step: '0.01' },
  { key: 'date', label: 'Assessment Date', type: 'date', required: true },
  { key: 'due_date', label: 'Due Date', type: 'date', help: 'Unpaid fees past this date show as Overdue.' },
  { key: 'remarks', label: 'Remarks', type: 'textarea', span: 2 }
]

const filters = [
  { key: 'display_status', label: 'Status', options: ['Pending', 'Overdue', 'Paid'] }
]

const defaults = () => ({ date: today(), business_permit_id: null, amount: null })

function stats(all) {
  const paid = all.filter((r) => r.status === 'Paid')
  const unpaid = all.filter((r) => r.status !== 'Paid')
  const overdue = all.filter((r) => r.display_status === 'Overdue')
  return [
    { label: 'Collected', value: peso(paid.reduce((a, r) => a + r.amount, 0)), tone: 'success', note: `${paid.length} paid` },
    { label: 'Outstanding', value: peso(unpaid.reduce((a, r) => a + r.amount, 0)), tone: 'warning', note: `${unpaid.length} unpaid` },
    { label: 'Overdue', value: overdue.length.toLocaleString(), tone: 'error', note: peso(overdue.reduce((a, r) => a + r.amount, 0)) },
    { label: 'Assessments', value: all.length.toLocaleString() }
  ]
}

async function openPay(row) {
  payRow.value = row
  payError.value = ''
  payment.value = { date: today(), or_number: (await treasuryApi.nextNumbers()).or_number }
  payDlg.value.showModal()
}

async function confirmPay() {
  paying.value = true
  payError.value = ''
  try {
    await treasuryApi.payPermitFee(payRow.value.permit_fee_id, payment.value)
    payDlg.value.close()
    await crud.value.reload()
  } catch (err) {
    payError.value = err.message
  } finally {
    paying.value = false
  }
}
</script>
