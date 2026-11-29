<template>
  <div class="py-6 space-y-8">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-rise">
      <div>
        <h1 class="text-3xl font-black text-foreground tracking-tight">Barangay Overview</h1>
        <p class="text-muted-foreground font-medium text-sm">
          <template v-if="version">System version {{ version }} · </template>
          <template v-if="updatedAt">Updated {{ updatedAt }}</template>
          <template v-else>Loading data…</template>
        </p>
      </div>
      <div class="flex gap-2">
        <Button variant="outline" size="sm" :loading="loading" @click="loadSummary">
          <RefreshCw v-if="!loading" class="size-4" /> Refresh
        </Button>
        <Button variant="outline" size="sm" :disabled="!summary" @click="exportCsv">
          <Download class="size-4" /> Export CSV
        </Button>
        <Button size="sm" @click="$router.push('/generate-report')">
          <FileText class="size-4" /> Generate Report
        </Button>
      </div>
    </div>

    <div v-if="error" role="alert" class="flex items-center justify-between gap-3 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive animate-rise">
      <span>Could not load dashboard data: {{ error }}</span>
      <Button variant="destructive" size="sm" @click="loadSummary">Try again</Button>
    </div>

    <CardStatsView />

    <div class="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">
      <span class="h-px flex-1 bg-hair"></span>Demographics &amp; Analytics<span class="h-px flex-1 bg-hair"></span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-12 gap-6">
      <div class="md:col-span-8">
        <BarHouseHoldStatus />
      </div>
      <div class="md:col-span-4">
        <GenderDistribution />
      </div>
      <div class="md:col-span-4">
        <PieAgeDistribution />
      </div>
      <div class="md:col-span-8">
        <BarGraphSitio />
      </div>
      <div class="md:col-span-6">
        <ChartIncome />
      </div>
      <div class="md:col-span-6">
        <ChartSocioEconomic />
      </div>
    </div>

    <RecentActivityTable />
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { saveAs } from 'file-saver'
import { RefreshCw, Download, FileText } from 'lucide-vue-next'
import { Button } from '../../components/ui'
import { useDashboard } from '../../composables/useDashboard'
import CardStatsView from './dashboard/CardStatsView.vue'
import RecentActivityTable from './dashboard/RecentActivityTable.vue'
import BarGraphSitio from './dashboard/BarGraphSitio.vue'
import GenderDistribution from './dashboard/GenderDistribution.vue'
import PieAgeDistribution from './dashboard/PieAgeDistribution.vue'
import BarHouseHoldStatus from './dashboard/BarHouseHoldStatus.vue'
import ChartIncome from './dashboard/ChartIncome.vue'
import ChartSocioEconomic from './dashboard/ChartSocioEconomic.vue'

const version = window.env?.appVersion
const { summary, loading, error, loadSummary } = useDashboard()

const updatedAt = computed(() =>
  summary.value
    ? new Date(summary.value.generatedAt).toLocaleString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      })
    : ''
)

onMounted(loadSummary)

function exportCsv() {
  const s = summary.value
  if (!s) return
  const rows = [['Section', 'Item', 'Count']]
  const add = (section, item, count) => rows.push([section, item, count ?? 0])

  add('Totals', 'Residents', s.totals.residents)
  add('Totals', 'Households', s.totals.households)
  add('Totals', 'Families', s.totals.families)
  add('Totals', 'New residents (last 30 days)', s.totals.newResidents30d)
  add('Totals', 'Registered voters', s.totals.voters)
  add('Totals', 'Senior citizens', s.totals.seniors)
  add('Totals', 'PWD', s.totals.pwd)
  add('Totals', '4Ps beneficiaries', s.totals.fourPs)
  add('Blotter', 'Active cases', s.blotters.active)
  add('Blotter', 'Regular blotter (all time)', s.blotters.regular)
  add('Blotter', 'VAWC (all time)', s.blotters.vawc)
  add('Certificates', 'Issued this month', s.certificates.thisMonth)
  add('Certificates', 'Issued in total', s.certificates.total)
  add('Business permits', 'Active', s.permits.active)
  Object.entries(s.gender).forEach(([k, v]) => add('Gender', k, v))
  s.ageGroups.forEach((g) => add('Age group', g.label, g.count))
  add('Age group', 'No date of birth', s.ageUnknown)
  s.population.forEach((p) => add(`Population per ${s.unitLabel}`, p.name, p.count))
  Object.entries(s.livelihood).forEach(([k, v]) => add('Livelihood', k, v))
  add('Livelihood', 'Unemployed / none', s.notWorking)
  add('Livelihood', 'Not recorded', s.livelihoodUnknown)
  s.incomeClasses.forEach((c) => add('Household income class', c.label, c.count))
  add('Household income class', 'No income recorded', s.incomeUnknown)
  Object.entries(s.water).forEach(([k, v]) => add('Household water system', k, v))

  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
  const stamp = new Date().toISOString().slice(0, 10)
  saveAs(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), `barangay-dashboard-${stamp}.csv`)
}
</script>
