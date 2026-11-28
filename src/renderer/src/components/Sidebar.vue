<script setup>
import { computed } from 'vue'
import { useUsers } from '../composables/useUsers'
import logoUrl from '../assets/lgu-logo.svg'

const { logout, currentUser } = useUsers()
const env = window.env || {}
const barangayName = env.barangayName || 'Barangay'
const municipality = [env.barangayMunicipality, env.barangayProvince].filter(Boolean).join(', ')
const appVersion = env.appVersion ? `v${env.appVersion}` : ''

const displayName = computed(() => currentUser.value?.fullname || currentUser.value?.username || 'User')
const role = computed(() => currentUser.value?.user_role || '')
const initials = computed(() =>
  displayName.value
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
)
</script>

<template>
  <aside class="sidebar flex flex-col w-72 h-screen text-white overflow-hidden shrink-0">
    <div class="flag-stripe"></div>
    <div class="px-6 pt-6 pb-5 flex items-center gap-3 border-b border-white/10">
      <div class="w-14 h-14 rounded-2xl bg-white/95 grid place-items-center shadow-lg shadow-black/20 shrink-0">
        <img :src="logoUrl" alt="Barangay logo" class="w-12 h-12" />
      </div>
      <div class="min-w-0">
        <p class="text-[10px] font-bold uppercase tracking-[0.25em] text-accent">Republika ng Pilipinas</p>
        <p class="text-base font-black leading-tight truncate">Brgy. {{ barangayName }}</p>
        <p v-if="municipality" class="text-[10px] text-white/60 truncate">{{ municipality }}</p>
      </div>
    </div>

    <nav class="flex-1 overflow-y-auto px-4 py-6 custom-scrollbar">
      
      <div class="mb-6">
        <p class="px-4 mb-3 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Core Dashboard</p>
        <RouterLink to="/home" class="nav-link" active-class="nav-link-active">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
          </svg>
          Analytics & Overview
        </RouterLink>
      </div>

      <div class="mb-6">
        <p class="px-4 mb-3 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Demographics</p>
        
        <details class="group">
          <summary class="nav-link cursor-pointer list-none flex justify-between items-center group-open:bg-white/10 group-open:text-white">
            <div class="flex items-center gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" /></svg>
              Residents & Stats
            </div>
            <svg class="w-4 h-4 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
          </summary>
          <div class="mt-1 ml-4 pl-4 border-l-2 border-white/15 flex flex-col gap-1">
            <RouterLink to="/residents" class="sub-link" >Resident Masterlist</RouterLink>
            <RouterLink to="/households" class="sub-link" >Household Records</RouterLink>
            <RouterLink to="/newresident" class="sub-link" >Registration Desk</RouterLink>
          </div>
        </details>

        <details class="group mt-2">
          <summary class="nav-link cursor-pointer list-none flex justify-between items-center group-open:bg-white/10 group-open:text-white">
            <div class="flex items-center gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>
              Certifications
            </div>
            <svg class="w-4 h-4 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
          </summary>
          <div class="mt-1 ml-4 pl-4 border-l-2 border-white/15 flex flex-col gap-1">
            <RouterLink to="/barangay-clearance" class="sub-link">Clearance</RouterLink>
            <RouterLink to="/residency" class="sub-link">Residency</RouterLink>
            <RouterLink to="/indigency" class="sub-link">Indigency</RouterLink>
            <RouterLink to="/good-moral" class="sub-link">Good Moral</RouterLink>
            <RouterLink to="/low-income" class="sub-link">Low Income</RouterLink>
            <RouterLink to="/jobseeker" class="sub-link">Job Seeker</RouterLink>
            <RouterLink to="/issued-docs" class="sub-link border-t border-white/10 mt-2 pt-2">Issuance Logs</RouterLink>
          </div>
        </details>
      </div>

      <div class="mb-6">
        <p class="px-4 mb-3 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Public Services</p>
        <RouterLink to="/business-permit" class="nav-link mb-1" active-class="nav-link-active">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615 3.001 3.001 0 0 0 3.75.615 3.001 3.001 0 0 0 3.75-.615 3.001 3.001 0 0 0 3.75.615m-15 0-1.083-.361A1.125 1.125 0 0 1 2.25 7.747V6a2.25 2.25 0 0 1 2.25-2.25h15A2.25 2.25 0 0 1 21.75 6v1.747a1.125 1.125 0 0 1-.417 1.242l-1.083.361" /></svg>
          Business Licensing
        </RouterLink>
        <RouterLink to="/pet-registration" class="nav-link mb-1" active-class="nav-link-active">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" /></svg>
          Animal Tracking
        </RouterLink>
      </div>
      <div class="mb-6">
        <p class="px-4 mb-3 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Justice & Security</p>
        
        <RouterLink to="/regular-blotter" class="nav-link mb-1" active-class="nav-link-active">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0 0 12 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .522m-3-.522 1.621 11.347a1.125 1.125 0 0 1-.983 1.28c-.898.064-1.802.106-2.713.125m1.216-12.752A44.26 44.26 0 0 0 18.75 4.5m-13.5 0c-1.01.143-2.01.317-3 .522m3-.522L4.129 15.869a1.125 1.125 0 0 0 .983 1.28c.898.064 1.802.106 2.713.125m1.216-12.752A44.26 44.26 0 0 1 5.25 4.5V1.5" />
          </svg>
          Blotter Records
        </RouterLink>

        <RouterLink to="/vawc" class="nav-link mb-1" active-class="nav-link-active">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
          </svg>
          VAWC Cases
        </RouterLink>
      </div>
      <div class="mb-4">
        <p class="px-4 mb-3 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">System Governance</p>
            <RouterLink to="/generate-report" class="nav-link" active-class="nav-link-active">
         <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>
             Generate Reports
        </RouterLink>
   
        <RouterLink to="/transactions" class="nav-link" active-class="nav-link-active">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
          Audit Logs
        </RouterLink>

        <RouterLink to="/disclosure-policy" class="nav-link" active-class="nav-link-active">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
          Full Disclosure
        </RouterLink>
      </div>

    </nav>

    <div class="p-4 border-t border-white/10 bg-black/10">
      <div class="flex items-center gap-3 mb-3">
        <div class="h-10 w-10 rounded-xl bg-accent text-accent-content grid place-items-center font-black text-xs shrink-0">
          {{ initials }}
        </div>
        <div class="flex flex-col min-w-0">
          <span class="text-xs font-bold truncate">{{ displayName }}</span>
          <span class="text-[10px] font-semibold text-white/50 uppercase tracking-widest">{{ role }}</span>
        </div>
      </div>
      <button
        @click="logout"
        class="w-full h-10 bg-secondary hover:bg-secondary/85 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" /></svg>
        Sign Out
      </button>
      <p v-if="appVersion" class="text-center text-[9px] text-white/30 mt-3 tracking-widest uppercase">Barangay Information System {{ appVersion }}</p>
    </div>
  </aside>

</template>

<style scoped>
.sidebar {
  background:
    radial-gradient(120% 60% at 0% 0%, rgba(252, 209, 22, 0.10), transparent 60%),
    linear-gradient(180deg, #0038a8 0%, #062c7d 55%, #0b1f4d 100%);
}

/* CUSTOM NAV LINKS */


/* Scrollbar styling */
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}

@media print {
  aside { display: none !important; }
}
</style>