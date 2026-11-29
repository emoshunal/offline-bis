<template>
  <div class="card bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
    <div class="px-6 py-4 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
      <h3 class="text-sm font-black text-slate-700 uppercase tracking-widest">Recent Activity</h3>
      <div class="flex gap-2">
        <input v-model="query" type="text" placeholder="Filter recent activity..." class="input input-bordered input-xs w-56 rounded-lg" />
        <RouterLink to="/transactions" class="btn btn-xs btn-ghost text-primary">View all logs</RouterLink>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="table table-zebra w-full">
        <thead class="bg-slate-50/50">
          <tr class="text-[10px] font-black uppercase text-slate-400 border-b border-slate-100">
            <th class="pl-6">Activity</th>
            <th>Details</th>
            <th>By</th>
            <th class="pr-6">Date &amp; Time</th>
          </tr>
        </thead>
        <tbody class="text-xs font-medium text-slate-600">
          <tr v-for="item in rows" :key="item.log_id" class="hover:bg-primary/5 transition-colors">
            <td class="pl-6 py-3 whitespace-nowrap">
              <span :class="item.meta.badge" class="badge badge-sm font-black uppercase text-[9px] px-3 py-2 border-none">
                {{ item.meta.label }}
              </span>
            </td>
            <td class="max-w-[480px]">
              <span class="line-clamp-2">{{ item.action_detail }}</span>
            </td>
            <td class="whitespace-nowrap font-bold text-slate-500">{{ item.fullname || item.username || 'System' }}</td>
            <td class="pr-6 text-[11px] whitespace-nowrap">
              <div>{{ item.date }}</div>
              <div class="opacity-50">{{ item.time }}</div>
            </td>
          </tr>
          <tr v-if="!rows.length">
            <td colspan="4" class="text-center py-10 text-slate-400 font-bold">
              {{ query ? 'No matching activity.' : 'No activity recorded yet.' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useDashboard } from '../../../composables/useDashboard'

const { summary } = useDashboard()
const query = ref('')

const ACTIONS = {
  ADD_RESIDENT: { label: 'New Resident', badge: 'bg-blue-100 text-blue-700' },
  DELETE_RESIDENT: { label: 'Resident Removed', badge: 'bg-slate-200 text-slate-700' },
  ADD_CERTIFICATION: { label: 'Certificate Issued', badge: 'bg-emerald-100 text-emerald-700' },
  ADD_BLOTTER: { label: 'Blotter Filed', badge: 'bg-red-100 text-red-700' },
  EDIT_BLOTTER: { label: 'Blotter Updated', badge: 'bg-orange-100 text-orange-700' },
  ISSUE_PERMIT: { label: 'Permit Issued', badge: 'bg-yellow-100 text-yellow-800' },
  UPDATE_PERMIT: { label: 'Permit Updated', badge: 'bg-yellow-100 text-yellow-800' },
  DELETE_PERMIT: { label: 'Permit Deleted', badge: 'bg-slate-200 text-slate-700' }
}

// SQLite stores datetime('now') in UTC without a timezone marker.
function toLocal(ts) {
  const d = new Date(String(ts).replace(' ', 'T') + 'Z')
  if (Number.isNaN(d.getTime())) return { date: ts, time: '' }
  return {
    date: d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }),
    time: d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })
  }
}

const rows = computed(() => {
  const q = query.value.trim().toLowerCase()
  return (summary.value?.recent || [])
    .map((r) => ({
      ...r,
      ...toLocal(r.timestamp),
      meta: ACTIONS[r.action_type] || {
        label: (r.action_type || 'Activity').replace(/_/g, ' ').toLowerCase(),
        badge: 'bg-slate-100 text-slate-700'
      }
    }))
    .filter(
      (r) =>
        !q ||
        [r.action_detail, r.meta.label, r.fullname, r.username].some((v) => String(v || '').toLowerCase().includes(q))
    )
})
</script>
