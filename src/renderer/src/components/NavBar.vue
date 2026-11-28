<template>
  <nav
    class="sticky top-0 z-40 w-full rounded-2xl bg-base-100/90 backdrop-blur-md border border-base-300 shadow-sm overflow-hidden print:hidden"
  >
    <div class="px-5 h-16 flex items-center justify-between gap-4">
      <div class="flex items-center gap-4 min-w-0">
        <button
          @click="goBack"
          title="Back"
          class="group grid place-items-center h-10 w-10 rounded-xl bg-base-200 hover:bg-primary text-base-content/60 hover:text-primary-content transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="group-active:-translate-x-0.5 transition-transform">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div class="h-8 w-px bg-base-300"></div>

        <div class="flex flex-col min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-bold uppercase tracking-[0.25em] text-base-content/50">Barangay Hall</span>
            <span class="px-1.5 py-0.5 rounded bg-accent text-accent-content text-[9px] font-black uppercase tracking-wider">Opisyal</span>
          </div>
          <p class="text-sm font-black uppercase tracking-tight truncate">
            Barangay <span class="text-primary">{{ barangayName }}</span>
          </p>
        </div>
      </div>

      <div class="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-base-200 text-xs font-semibold text-base-content/70">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
        </svg>
        {{ today }}
      </div>

      <div class="dropdown dropdown-end">
        <div tabindex="0" role="button" class="flex items-center gap-3 p-1.5 pr-3 rounded-xl hover:bg-base-200 transition-all">
          <div class="w-9 h-9 rounded-lg bg-primary text-primary-content grid place-items-center text-xs font-black">
            {{ initials }}
          </div>
          <div class="hidden lg:flex flex-col text-left">
            <span class="text-[11px] font-bold leading-tight">{{ displayName }}</span>
            <span class="text-[9px] font-bold text-success uppercase tracking-widest">{{ role }}</span>
          </div>
        </div>

        <ul tabindex="0" class="dropdown-content z-50 menu p-2 mt-3 shadow-xl bg-base-100 border border-base-300 rounded-2xl w-56">
          <li class="menu-title text-[10px] uppercase tracking-widest">Signed in as {{ currentUser?.username }}</li>
          <li>
            <a @click="logout" class="text-secondary font-bold">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" x2="9" y1="12" y2="12" />
              </svg>
              Sign out
            </a>
          </li>
        </ul>
      </div>
    </div>
    <div class="flag-stripe"></div>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUsers } from '../composables/useUsers'

const router = useRouter()
const { logout, currentUser } = useUsers()

const barangayName = window.env?.barangayName || ''
const today = new Date().toLocaleDateString('en-PH', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric'
})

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

function goBack() {
  router.back()
}
</script>

<style scoped>
@media print {
  nav {
    display: none !important;
  }
}
</style>
