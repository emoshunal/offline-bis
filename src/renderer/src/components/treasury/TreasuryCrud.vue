<template>
  <div class="space-y-5 mt-4 overflow-y-auto max-h-[85vh] pr-1">
    <!-- Header -->
    <div class="flex flex-wrap justify-between items-end gap-3">
      <div>
        <h1 class="text-2xl font-black text-base-content">{{ title }}</h1>
        <p v-if="subtitle" class="text-sm text-base-content/60">{{ subtitle }}</p>
      </div>
      <div class="flex gap-2">
        <slot name="toolbar" :rows="rows" :reload="reload" />
        <button class="btn btn-ghost btn-sm" :disabled="!visibleRows.length" @click="exportCsv">Export CSV</button>
        <button v-if="canAdd" class="btn btn-primary btn-sm" @click="openForm()">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          {{ addLabel }}
        </button>
      </div>
    </div>

    <div v-if="error" role="alert" class="alert alert-error alert-soft text-sm">{{ error }}</div>

    <!-- Summary cards -->
    <div v-if="statCards.length" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="s in statCards" :key="s.label" class="bg-base-100 border border-base-300 rounded-2xl p-4 shadow-sm">
        <p class="text-[10px] font-black uppercase tracking-widest text-base-content/50">{{ s.label }}</p>
        <p class="text-xl font-black mt-1" :class="toneClass(s.tone)">{{ s.value }}</p>
        <p v-if="s.note" class="text-[11px] text-base-content/50 mt-0.5">{{ s.note }}</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap gap-3 items-center bg-base-100 border border-base-300 p-3 rounded-xl">
      <label class="input input-sm w-full sm:w-72">
        <svg class="h-4 w-4 opacity-50" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
        <input v-model="search" type="search" :placeholder="searchPlaceholder" />
      </label>
      <select
        v-for="f in filters"
        :key="f.key"
        v-model="filterValues[f.key]"
        class="select select-sm w-full sm:w-48"
      >
        <option value="">{{ f.label }}: All</option>
        <option v-for="o in normalize(resolve(f.options))" :key="o.value" :value="o.value">{{ o.label }}</option>
      </select>
      <template v-if="dateKey">
        <input v-model="dateFrom" type="date" class="input input-sm w-40" title="From" />
        <span class="text-xs text-base-content/50">to</span>
        <input v-model="dateTo" type="date" class="input input-sm w-40" title="To" />
      </template>
      <button class="btn btn-sm btn-ghost" @click="resetFilters">Reset</button>
      <span class="ml-auto text-xs text-base-content/50">{{ visibleRows.length }} record(s)</span>
    </div>

    <!-- Table -->
    <div class="overflow-x-auto bg-base-100 border border-base-300 rounded-2xl shadow-sm">
      <table class="table table-zebra table-sm">
        <thead class="bg-base-200/60">
          <tr>
            <th v-for="c in columns" :key="c.key" :class="c.type === 'money' ? 'text-right' : ''">{{ c.label }}</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading && !rows.length">
            <td :colspan="columns.length + 1" class="text-center py-10">
              <span class="loading loading-spinner loading-md text-primary"></span>
            </td>
          </tr>
          <tr v-for="row in pagedRows" :key="row[pk]" :class="rowClass ? rowClass(row) : ''">
            <td v-for="c in columns" :key="c.key" :class="[c.type === 'money' ? 'text-right font-semibold tabular-nums' : '', c.class]">
              <span v-if="c.type === 'badge'" class="badge badge-sm whitespace-nowrap" :class="c.badge ? c.badge(row) : 'badge-ghost'">
                {{ cell(row, c) }}
              </span>
              <template v-else>{{ cell(row, c) }}</template>
            </td>
            <td class="text-right whitespace-nowrap">
              <slot name="row-actions" :row="row" :reload="reload" />
              <button v-if="editable(row)" class="btn btn-xs btn-ghost text-primary" @click="openForm(row)">Edit</button>
              <button v-if="deletable(row)" class="btn btn-xs btn-ghost text-error" @click="onDelete(row)">Delete</button>
            </td>
          </tr>
          <tr v-if="!loading && !visibleRows.length">
            <td :colspan="columns.length + 1" class="text-center py-10 text-base-content/50">
              {{ rows.length ? 'No records match your filters.' : emptyText }}
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="pageCount > 1" class="flex justify-end items-center gap-2 p-3 border-t border-base-300">
        <button class="btn btn-xs" :disabled="page === 1" @click="page--">Previous</button>
        <span class="text-xs">Page {{ page }} of {{ pageCount }}</span>
        <button class="btn btn-xs" :disabled="page === pageCount" @click="page++">Next</button>
      </div>
    </div>

    <!-- Add / edit form -->
    <dialog ref="modalRef" class="modal">
      <div class="modal-box max-w-2xl">
        <h3 class="text-lg font-black mb-1">{{ form[pk] ? `Edit ${noun}` : `New ${noun}` }}</h3>
        <div class="flag-stripe -mx-6 mb-4"></div>
        <div v-if="formError" role="alert" class="alert alert-error alert-soft text-sm mb-3">{{ formError }}</div>
        <form class="grid grid-cols-1 md:grid-cols-2 gap-4" @submit.prevent="onSave">
          <template v-for="f in fields" :key="f.key">
            <label v-if="!f.hidden || !f.hidden(form)" class="flex flex-col gap-1" :class="f.span === 2 ? 'md:col-span-2' : ''">
              <span class="text-xs font-bold text-base-content/70">
                {{ f.label }} <span v-if="f.required" class="text-error">*</span>
              </span>
              <textarea
                v-if="f.type === 'textarea'"
                v-model="form[f.key]"
                class="textarea w-full"
                rows="2"
                :placeholder="f.placeholder"
              ></textarea>
              <select
                v-else-if="f.type === 'select'"
                v-model="form[f.key]"
                class="select w-full"
                :required="f.required"
                @change="f.onChange && f.onChange(form, lookups)"
              >
                <option :value="null">{{ f.placeholder || 'Select…' }}</option>
                <option v-for="o in normalize(resolve(f.options))" :key="o.value" :value="o.value">{{ o.label }}</option>
              </select>
              <input
                v-else-if="f.type === 'checkbox'"
                v-model="form[f.key]"
                type="checkbox"
                class="toggle toggle-primary"
                :true-value="1"
                :false-value="0"
              />
              <input
                v-else
                v-model="form[f.key]"
                :type="f.type || 'text'"
                :step="f.type === 'number' ? f.step || 'any' : undefined"
                :min="f.type === 'number' ? f.min ?? 0 : undefined"
                class="input w-full"
                :required="f.required"
                :placeholder="f.placeholder"
              />
              <span v-if="f.help" class="text-[11px] text-base-content/50">{{ f.help }}</span>
            </label>
          </template>
          <div class="modal-action md:col-span-2">
            <button type="button" class="btn btn-ghost" @click="closeForm">Cancel</button>
            <button class="btn btn-primary" :disabled="saving">
              <span v-if="saving" class="loading loading-spinner loading-xs"></span>
              Save
            </button>
          </div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>close</button></form>
    </dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { saveAs } from 'file-saver'
import { useTreasuryEntity, treasuryApi, peso, formatDate } from '../../composables/useTreasury'

const props = defineProps({
  title: { type: String, required: true },
  subtitle: String,
  entity: { type: String, required: true },
  pk: { type: String, required: true },
  noun: { type: String, default: 'record' },
  addLabel: { type: String, default: 'Add New' },
  columns: { type: Array, required: true },
  fields: { type: Array, default: () => [] },
  filters: { type: Array, default: () => [] },
  searchKeys: { type: Array, default: () => [] },
  searchPlaceholder: { type: String, default: 'Search…' },
  dateKey: String,
  stats: Function,
  defaults: { type: Function, default: () => ({}) },
  baseFilter: Function,
  rowClass: Function,
  canAdd: { type: Boolean, default: true },
  canEdit: { type: [Boolean, Function], default: true },
  canDelete: { type: [Boolean, Function], default: true },
  beforeOpen: Function,
  needsLookups: Boolean,
  emptyText: { type: String, default: 'No records yet.' },
  pageSize: { type: Number, default: 25 }
})

const { rows, loading, error, load, save, remove } = useTreasuryEntity(props.entity)
const lookups = ref({ households: [], permits: [], assets: [], categories: [], appropriations: [] })

const search = ref('')
const filterValues = reactive(Object.fromEntries(props.filters.map((f) => [f.key, ''])))
const dateFrom = ref('')
const dateTo = ref('')
const page = ref(1)

const modalRef = ref(null)
const form = ref({})
const formError = ref('')
const saving = ref(false)

const resolve = (opts) => (typeof opts === 'function' ? opts(lookups.value, rows.value) : opts || [])
const normalize = (opts) => opts.map((o) => (typeof o === 'object' ? o : { value: o, label: o }))

const baseRows = computed(() => (props.baseFilter ? rows.value.filter(props.baseFilter) : rows.value))

const visibleRows = computed(() => {
  const q = search.value.trim().toLowerCase()
  return baseRows.value.filter((r) => {
    if (q && !props.searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(q))) return false
    for (const f of props.filters) {
      const v = filterValues[f.key]
      if (v === '' || v === null) continue
      if (f.match ? !f.match(r, v) : String(r[f.key]) !== String(v)) return false
    }
    if (props.dateKey) {
      const d = r[props.dateKey] || ''
      if (dateFrom.value && d < dateFrom.value) return false
      if (dateTo.value && d > dateTo.value) return false
    }
    return true
  })
})

watch([search, dateFrom, dateTo, () => ({ ...filterValues })], () => (page.value = 1))
const pageCount = computed(() => Math.max(1, Math.ceil(visibleRows.value.length / props.pageSize)))
const pagedRows = computed(() => visibleRows.value.slice((page.value - 1) * props.pageSize, page.value * props.pageSize))

const statCards = computed(() => (props.stats ? props.stats(baseRows.value, visibleRows.value) : []))

function cell(row, c) {
  const v = c.value ? c.value(row) : row[c.key]
  if (c.type === 'money') return peso(v)
  if (c.type === 'date') return formatDate(v)
  return v === null || v === undefined || v === '' ? '—' : v
}

const toneClass = (tone) =>
  ({ success: 'text-success', error: 'text-error', primary: 'text-primary', warning: 'text-warning' })[tone] || ''

const editable = (row) => (typeof props.canEdit === 'function' ? props.canEdit(row) : props.canEdit)
const deletable = (row) => (typeof props.canDelete === 'function' ? props.canDelete(row) : props.canDelete)

async function loadLookups() {
  if (!props.needsLookups) return
  try {
    lookups.value = await treasuryApi.lookups()
  } catch (err) {
    error.value = err.message
  }
}

async function reload() {
  await Promise.all([load(), loadLookups()])
}

async function openForm(row) {
  formError.value = ''
  await loadLookups()
  form.value = row ? { ...row } : { ...props.defaults() }
  if (props.beforeOpen) await props.beforeOpen(form.value, !row)
  modalRef.value?.showModal()
}

function closeForm() {
  modalRef.value?.close()
}

async function onSave() {
  formError.value = ''
  saving.value = true
  try {
    await save(form.value)
    closeForm()
  } catch (err) {
    formError.value = err.message
  } finally {
    saving.value = false
  }
}

async function onDelete(row) {
  if (!confirm(`Delete this ${props.noun}? This cannot be undone.`)) return
  try {
    await remove(row[props.pk])
  } catch (err) {
    alert(err.message)
  }
}

function resetFilters() {
  search.value = ''
  dateFrom.value = ''
  dateTo.value = ''
  Object.keys(filterValues).forEach((k) => (filterValues[k] = ''))
}

function exportCsv() {
  const header = props.columns.map((c) => c.label)
  const lines = visibleRows.value.map((r) =>
    props.columns.map((c) => {
      const raw = c.type === 'money' ? Number(c.value ? c.value(r) : r[c.key] || 0).toFixed(2) : cell(r, c)
      return `"${String(raw).replace(/"/g, '""')}"`
    })
  )
  const csv = [header.map((h) => `"${h}"`).join(','), ...lines.map((l) => l.join(','))].join('\n')
  const name = props.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  saveAs(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), `${name}-${new Date().toISOString().slice(0, 10)}.csv`)
}

onMounted(reload)
defineExpose({ reload, openForm, rows })
</script>
