<template>
  <TreasuryCrud
    title="Expense Categories"
    subtitle="Categories used to classify disbursements. Totals include Approved and Paid vouchers."
    entity="expenseCategories"
    pk="category_id"
    noun="expense category"
    add-label="Add Category"
    :columns="columns"
    :fields="fields"
    :filters="filters"
    :search-keys="['name', 'description']"
    search-placeholder="Search categories"
    :stats="stats"
    :defaults="() => ({ active: 1 })"
    :can-delete="(r) => !r.usage_count"
  />
</template>

<script setup>
import TreasuryCrud from '../../../../components/treasury/TreasuryCrud.vue'
import { peso } from '../../../../composables/useTreasury'

const columns = [
  { key: 'name', label: 'Category', class: 'font-bold' },
  { key: 'description', label: 'Description' },
  { key: 'usage_count', label: 'Vouchers' },
  { key: 'total', label: 'Total Spent', type: 'money' },
  {
    key: 'active',
    label: 'Status',
    type: 'badge',
    value: (r) => (r.active ? 'Active' : 'Inactive'),
    badge: (r) => (r.active ? 'badge-success badge-soft' : 'badge-ghost')
  }
]

const fields = [
  { key: 'name', label: 'Name', required: true, span: 2, help: 'Renaming a category also updates its existing vouchers.' },
  { key: 'description', label: 'Description', type: 'textarea', span: 2 },
  { key: 'active', label: 'Active (available for new vouchers)', type: 'checkbox' }
]

const filters = [
  {
    key: 'active',
    label: 'Status',
    options: [
      { value: '1', label: 'Active' },
      { value: '0', label: 'Inactive' }
    ]
  }
]

function stats(all) {
  const top = [...all].sort((a, b) => b.total - a.total)[0]
  return [
    { label: 'Categories', value: all.length.toLocaleString() },
    { label: 'Active', value: all.filter((c) => c.active).length.toLocaleString(), tone: 'success' },
    { label: 'Total Spent', value: peso(all.reduce((a, c) => a + c.total, 0)), tone: 'error' },
    { label: 'Largest', value: top && top.total ? top.name : '—', note: top && top.total ? peso(top.total) : '' }
  ]
}
</script>
