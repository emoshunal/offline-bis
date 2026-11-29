<template>
  <header class="bg-base-100 border-b border-base-300 shadow-sm">
    <div class="flag-stripe"></div>
    <div class="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <img src="../assets/lgu-logo.svg" alt="Barangay logo" class="w-12 h-12" />
        <div>
          <p class="text-[10px] font-bold uppercase tracking-[0.25em] text-secondary">System Administration</p>
          <p class="text-lg font-black text-primary leading-tight">Barangay {{ barangayName }}</p>
        </div>
      </div>
      <nav class="flex items-center gap-1">
        <RouterLink to="/superadmin" class="btn btn-ghost btn-sm" exact-active-class="btn-active text-primary">Users</RouterLink>
        <RouterLink to="/superadmin/unit" class="btn btn-ghost btn-sm" exact-active-class="btn-active text-primary">Units</RouterLink>
        <div class="w-px h-6 bg-base-300 mx-2"></div>
        <Logout />
      </nav>
    </div>
  </header>
</template>

<script setup>
import Logout from './Logout.vue'
const barangayName = window.env?.barangayName || ''
</script>
