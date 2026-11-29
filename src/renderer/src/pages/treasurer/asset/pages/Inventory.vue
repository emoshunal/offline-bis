<template>
  <TreasuryCrud
    title="Inventory"
    subtitle="Supplies and consumables. Items at or below their reorder level are flagged."
    entity="inventory"
    pk="item_id"
    noun="inventory item"
    add-label="Add Item"
    :columns="columns"
    :fields="fields"
    :filters="filters"
    :search-keys="['name', 'category', 'supplier']"
    search-placeholder="Search item, category, supplier"
    :stats="stats"
    :defaults="() => ({ quantity: 0, reorder_level: 0 })"
  />
</template>

<script setup>
import TreasuryCrud from '../../../../components/treasury/TreasuryCrud.vue'
import { peso } from '../../../../composables/useTreasury'

const CATEGORIES = ['Office Supplies', 'Cleaning & Sanitation', 'Medical Supplies', 'Relief Goods', 'Electrical', 'Fuel', 'Others']

const stock = (r) => (r.quantity <= 0 ? 'Out of stock' : r.quantity <= (r.reorder_level || 0) ? 'Low stock' : 'In stock')
const STOCK_BADGE = { 'Out of stock': 'badge-error', 'Low stock': 'badge-warning', 'In stock': 'badge-success badge-soft' }

const columns = [
  { key: 'name', label: 'Item', class: 'font-bold' },
  { key: 'category', label: 'Category' },
  { key: 'quantity', label: 'Qty', value: (r) => `${r.quantity} ${r.unit || ''}`.trim() },
  { key: 'reorder_level', label: 'Reorder At' },
  { key: 'stock', label: 'Stock', type: 'badge', value: stock, badge: (r) => STOCK_BADGE[stock(r)] },
  { key: 'unit_cost', label: 'Unit Cost', type: 'money' },
  { key: 'supplier', label: 'Supplier' },
  { key: 'date_acquired', label: 'Last Acquired', type: 'date' }
]

const fields = [
  { key: 'name', label: 'Item Name', required: true, span: 2 },
  { key: 'category', label: 'Category', type: 'select', options: CATEGORIES },
  { key: 'unit', label: 'Unit', placeholder: 'pcs, reams, boxes…' },
  { key: 'quantity', label: 'Quantity on Hand', type: 'number', required: true },
  { key: 'reorder_level', label: 'Reorder Level', type: 'number', help: 'Flag as low stock at or below this quantity.' },
  { key: 'unit_cost', label: 'Unit Cost (₱)', type: 'number', step: '0.01' },
  { key: 'supplier', label: 'Supplier' },
  { key: 'date_acquired', label: 'Date Acquired', type: 'date' }
]

const filters = [
  { key: 'category', label: 'Category', options: CATEGORIES },
  { key: 'stock', label: 'Stock', options: ['In stock', 'Low stock', 'Out of stock'], match: (r, v) => stock(r) === v }
]

function stats(all) {
  return [
    { label: 'Items', value: all.length.toLocaleString() },
    { label: 'Low Stock', value: all.filter((r) => stock(r) === 'Low stock').length.toLocaleString(), tone: 'warning' },
    { label: 'Out of Stock', value: all.filter((r) => stock(r) === 'Out of stock').length.toLocaleString(), tone: 'error' },
    { label: 'Stock Value', value: peso(all.reduce((a, r) => a + r.quantity * (r.unit_cost || 0), 0)), tone: 'primary' }
  ]
}
</script>
