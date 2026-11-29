<template>
  <div class="space-y-4">
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <RouterLink
        v-for="(card, i) in cards"
        :key="card.label"
        :to="card.to"
        class="group relative overflow-hidden rounded-xl border border-hair bg-card p-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 animate-rise"
        :style="{ animationDelay: i * 60 + 'ms' }"
      >
        <div class="absolute inset-x-0 top-0 h-1 transition-all group-hover:h-1.5" :style="{ background: card.color }"></div>
        <div class="flex items-start justify-between">
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{{ card.label }}</p>
            <p class="text-3xl font-black text-foreground mt-1">{{ format(card.value) }}</p>
            <p class="text-[11px] font-semibold mt-1" :class="card.noteClass">{{ card.note }}</p>
          </div>
          <div
            class="w-11 h-11 rounded-xl grid place-items-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
            :style="{ background: card.color + '14', color: card.color }"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" class="w-6 h-6">
              <path stroke-linecap="round" stroke-linejoin="round" :d="card.icon" />
            </svg>
          </div>
        </div>
      </RouterLink>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div
        v-for="(chip, i) in chips"
        :key="chip.label"
        class="flex items-center justify-between rounded-xl border border-hair bg-card px-4 py-3 transition-colors hover:border-primary-solid/30 animate-rise"
        :style="{ animationDelay: 240 + i * 60 + 'ms' }"
      >
        <span class="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{{ chip.label }}</span>
        <span class="text-sm font-black text-foreground">
          {{ format(chip.value) }}
          <span class="text-[10px] font-bold text-muted-foreground ml-1">{{ chip.pct }}%</span>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useDashboard } from '../../../composables/useDashboard'
import { FLAG, percent } from '../../../composables/useChart'

const { summary } = useDashboard()
const format = (n) => (n ?? 0).toLocaleString()

const ICONS = {
  people:
    'M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z',
  home: 'm2.25 12 8.954-8.955a1.126 1.126 0 0 1 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25',
  scale:
    'M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0 0 12 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .522m-3-.522 2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 0 1-2.031.352 5.988 5.988 0 0 1-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971Zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0 2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 0 1-2.031.352 5.989 5.989 0 0 1-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971Z',
  doc: 'M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z'
}

const cards = computed(() => {
  const s = summary.value
  const t = s?.totals || {}
  const b = s?.blotters || {}
  const c = s?.certificates || {}
  return [
    {
      label: 'Residents',
      value: t.residents,
      note: t.newResidents30d ? `+${t.newResidents30d} in the last 30 days` : 'No new residents in 30 days',
      noteClass: t.newResidents30d ? 'text-emerald-600' : 'text-slate-400',
      color: FLAG.blue,
      icon: ICONS.people,
      to: '/residents'
    },
    {
      label: 'Households',
      value: t.households,
      note: `${format(t.families)} families`,
      noteClass: 'text-slate-500',
      color: FLAG.blueLight,
      icon: ICONS.home,
      to: '/households'
    },
    {
      label: 'Active Blotter Cases',
      value: b.active,
      note: b.hearingsUpcoming ? `${b.hearingsUpcoming} upcoming hearing(s)` : `${format(b.vawc)} VAWC on record`,
      noteClass: b.active ? 'text-secondary' : 'text-slate-400',
      color: FLAG.red,
      icon: ICONS.scale,
      to: '/regular-blotter'
    },
    {
      label: 'Certificates This Month',
      value: c.thisMonth,
      note: `${format(c.total)} issued in total`,
      noteClass: 'text-slate-500',
      color: FLAG.gold,
      icon: ICONS.doc,
      to: '/issued-docs'
    }
  ]
})

const chips = computed(() => {
  const t = summary.value?.totals || {}
  const total = t.residents || 0
  return [
    { label: 'Registered Voters', value: t.voters, pct: percent(t.voters || 0, total) },
    { label: 'Senior Citizens', value: t.seniors, pct: percent(t.seniors || 0, total) },
    { label: 'PWD', value: t.pwd, pct: percent(t.pwd || 0, total) },
    { label: '4Ps Beneficiaries', value: t.fourPs, pct: percent(t.fourPs || 0, total) }
  ]
})
</script>
