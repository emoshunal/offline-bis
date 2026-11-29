<template>
  <div class="space-y-5 mt-2 overflow-y-auto max-h-[86vh] pr-1">
    <!-- Header -->
    <div class="flex flex-wrap justify-between items-end gap-3 animate-rise">
      <div>
        <h1 class="text-2xl font-black text-foreground tracking-tight">{{ title }}</h1>
        <p v-if="subtitle" class="text-sm text-muted-foreground mt-0.5 max-w-2xl">{{ subtitle }}</p>
      </div>
      <div class="flex gap-2">
        <slot name="toolbar" :rows="rows" :reload="reload" />
        <Button variant="outline" size="sm" :disabled="!visibleRows.length" @click="exportCsv">
          <Download class="size-4" /> Export CSV
        </Button>
        <Button v-if="canAdd" size="sm" @click="openForm()">
          <Plus class="size-4" /> {{ addLabel }}
        </Button>
      </div>
    </div>

    <div v-if="error" role="alert" class="rounded-lg bg-destructive/10 px-3.5 py-3 text-sm text-destructive animate-rise">{{ error }}</div>

    <!-- Summary cards -->
    <div v-if="statCards.length" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card v-for="(s, i) in statCards" :key="s.label" class="p-4 animate-rise" :style="{ animationDelay: i * 50 + 'ms' }">
        <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{{ s.label }}</p>
        <p class="text-xl font-black mt-1" :class="toneClass(s.tone)">{{ s.value }}</p>
        <p v-if="s.note" class="text-[11px] text-muted-foreground mt-0.5">{{ s.note }}</p>
      </Card>
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap gap-2.5 items-center rounded-xl border border-hair bg-card p-3 shadow-sm">
      <div class="relative">
        <Search class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input v-model="search" type="search" :placeholder="searchPlaceholder" class="h-9 w-full sm:w-72 pl-9 text-sm" />
      </div>
      <Select v-for="f in filters" :key="f.key" v-model="filterValues[f.key]" class="h-9 w-full sm:w-48 text-sm">
        <option value="">{{ f.label }}: All</option>
        <option v-for="o in normalize(resolve(f.options))" :key="o.value" :value="o.value">{{ o.label }}</option>
      </Select>
      <template v-if="dateKey">
        <Input v-model="dateFrom" type="date" class="h-9 w-40 text-sm" title="From" />
        <span class="text-xs text-muted-foreground">to</span>
        <Input v-model="dateTo" type="date" class="h-9 w-40 text-sm" title="To" />
      </template>
      <Button variant="ghost" size="sm" @click="resetFilters">Reset</Button>
      <span class="ml-auto text-xs text-muted-foreground">{{ visibleRows.length }} record(s)</span>
    </div>

    <!-- Table -->
    <Card class="overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-hair bg-muted/50">
              <th v-for="c in columns" :key="c.key" class="h-11 px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground" :class="c.type === 'money' ? 'text-right' : 'text-left'">{{ c.label }}</th>
              <th class="h-11 px-3 text-right text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading && !rows.length">
              <td :colspan="columns.length + 1" class="text-center py-12">
                <span class="inline-block size-6 animate-spin rounded-full border-2 border-primary-solid border-t-transparent"></span>
              </td>
            </tr>
            <tr v-for="row in pagedRows" :key="row[pk]" class="border-b border-hair/70 transition-colors hover:bg-subtle/60" :class="rowClass ? rowClass(row) : ''">
              <td v-for="c in columns" :key="c.key" class="px-3 py-2.5" :class="[c.type === 'money' ? 'text-right font-semibold tabular-nums' : '', c.class]">
                <span v-if="c.type === 'badge'" class="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap" :class="badgeClass(c.badge ? c.badge(row) : '')">
                  {{ cell(row, c) }}
                </span>
                <template v-else>{{ cell(row, c) }}</template>
              </td>
              <td class="px-3 py-2.5 text-right whitespace-nowrap">
                <slot name="row-actions" :row="row" :reload="reload" />
                <Button v-if="editable(row)" variant="ghost" size="sm" class="h-7 px-2 text-primary-solid" @click="openForm(row)">Edit</Button>
                <Button v-if="deletable(row)" variant="ghost" size="sm" class="h-7 px-2 text-destructive hover:bg-destructive/10" @click="onDelete(row)">Delete</Button>
              </td>
            </tr>
            <tr v-if="!loading && !visibleRows.length">
              <td :colspan="columns.length + 1" class="text-center py-12 text-muted-foreground">
                {{ rows.length ? 'No records match your filters.' : emptyText }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="pageCount > 1" class="flex justify-end items-center gap-2 p-3 border-t border-hair">
        <Button variant="outline" size="sm" :disabled="page === 1" @click="page--">Previous</Button>
        <span class="text-xs text-muted-foreground">Page {{ page }} of {{ pageCount }}</span>
        <Button variant="outline" size="sm" :disabled="page === pageCount" @click="page++">Next</Button>
      </div>
    </Card>

    <!-- Add / edit form -->
    <Dialog :open="formOpen" @update:open="formOpen = $event">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{{ form[pk] ? `Edit ${noun}` : `New ${noun}` }}</DialogTitle>
        </DialogHeader>
        <div class="flag-stripe -mx-6"></div>
        <div v-if="formError" role="alert" class="rounded-lg bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">{{ formError }}</div>
        <form class="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[65vh] overflow-y-auto pr-1" @submit.prevent="onSave">
          <template v-for="f in fields" :key="f.key">
            <label v-if="!f.hidden || !f.hidden(form)" class="flex flex-col gap-1.5" :class="f.span === 2 ? 'md:col-span-2' : ''">
              <span class="text-xs font-bold text-foreground">
                {{ f.label }} <span v-if="f.required" class="text-destructive">*</span>
              </span>
              <textarea
                v-if="f.type === 'textarea'"
                v-model="form[f.key]"
                class="flex w-full rounded-lg border border-input bg-card px-3.5 py-2 text-sm shadow-sm outline-none transition-all focus-visible:border-primary-solid/60 focus-visible:ring-2 focus-visible:ring-ring/15"
                rows="2"
                :placeholder="f.placeholder"
              ></textarea>
              <Select
                v-else-if="f.type === 'select'"
                v-model="form[f.key]"
                :required="f.required"
                @update:modelValue="f.onChange && f.onChange(form, lookups)"
              >
                <option :value="null">{{ f.placeholder || 'Select…' }}</option>
                <option v-for="o in normalize(resolve(f.options))" :key="o.value" :value="o.value">{{ o.label }}</option>
              </Select>
              <label v-else-if="f.type === 'checkbox'" class="inline-flex items-center gap-2 cursor-pointer">
                <input v-model="form[f.key]" type="checkbox" class="accent-primary-solid size-4" :true-value="1" :false-value="0" />
                <span class="text-sm text-muted-foreground">Yes</span>
              </label>
              <Input
                v-else
                v-model="form[f.key]"
                :type="f.type || 'text'"
                :step="f.type === 'number' ? f.step || 'any' : undefined"
                :min="f.type === 'number' ? f.min ?? 0 : undefined"
                :required="f.required"
                :placeholder="f.placeholder"
              />
              <span v-if="f.help" class="text-[11px] text-muted-foreground">{{ f.help }}</span>
            </label>
          </template>
          <DialogFooter class="md:col-span-2">
            <Button type="button" variant="ghost" @click="closeForm">Cancel</Button>
            <Button type="submit" :loading="saving">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { saveAs } from 'file-saver'
import { Download, Plus, Search } from 'lucide-vue-next'
import {
  Button, Card, Input, Select,
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '../ui'
import { useTreasuryEntity, treasuryApi, peso, formatDate } from '../../composables/useTreasury'

// Pages return DaisyUI badge tokens; map them to the new pill styles.
function badgeClass(token = '') {
  if (/success/.test(token)) return 'bg-success/12 text-success'
  if (/warning/.test(token)) return 'bg-gold/15 text-[#8a6d00]'
  if (/error|destructive/.test(token)) return 'bg-destructive/12 text-destructive'
  if (/info/.test(token)) return 'bg-primary-solid/10 text-primary-solid'
  if (/secondary/.test(token)) return 'bg-destructive/10 text-destructive'
  if (/primary/.test(token)) return 'bg-primary-solid/10 text-primary-solid'
  return 'bg-muted text-muted-foreground'
}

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

const formOpen = ref(false)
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
  formOpen.value = true
}

function closeForm() {
  formOpen.value = false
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
