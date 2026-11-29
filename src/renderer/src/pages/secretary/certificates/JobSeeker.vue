<template>
  <div class="p-8 min-h-screen bg-gray-50/50 dark:bg-gray-950">
    
    <header class="mb-10">
      <nav class="flex items-center gap-2 mb-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
        <a href="#" class="hover:text-primary transition-colors">Home</a>
        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><path d="m9 18 6-6-6-6"/></svg>
        <a href="#" class="hover:text-primary transition-colors">Registry</a>
        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><path d="m9 18 6-6-6-6"/></svg>
        <span class="text-primary">Certificate Issuance</span>
      </nav>

      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 class="text-4xl font-black text-gray-900 dark:text-white tracking-tight uppercase">
            Firts time job seeker <span class="text-primary">Certificate</span>
          </h1>
          <p class="text-xs font-bold text-gray-500 mt-2 max-w-md leading-relaxed">
            Manage and issue official first time job seeker certificates. Monitor all recorded releases and maintain digital audit trails.
          </p>
        </div>

        <div class="flex items-center gap-3">
          <div class="hidden lg:flex flex-col items-end mr-6 border-r border-gray-200 pr-6">
            <span class="text-[9px] font-black uppercase tracking-widest text-gray-400">Total Issued</span>
            <span class="text-xl font-black text-gray-900 dark:text-white">1,284</span>
          </div>

          <button 
            @click="openModal" 
            class="btn h-14 px-8 bg-primary hover:bg-blue-800 border-none rounded-2xl shadow-xl shadow-blue-700/20 group transition-all"
          >
            <div class="flex items-center gap-3">
              <div class="bg-white/20 p-1.5 rounded-lg group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="white" stroke-width="3">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              </div>
              <span class="text-white text-[11px] font-black uppercase tracking-widest">New Issuance</span>
            </div>
          </button>
        </div>
      </div>
    </header>

    <main class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
      <FirstTimeJobSeekerTable />
    </main>

    <footer class="mt-6 flex justify-between items-center px-4 text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">
      <div class="flex items-center gap-2">
        <div class="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></div>
        Database Connection Active
      </div>
      <div>© 2026 Barangay Digital Management System</div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import FirstTimeJobSeekerTable from './components/FirstTimeJobSeekerTable.vue';

// Since the table is in a child component, usually the "New Issuance" 
// modal state is handled via an Event Bus or a shared ref in a parent store.
const openModal = () => {
  // Logic to trigger the New Issuance Modal
  // e.g., modalRef.value?.showModal()
}
</script>

<style scoped>
/* Ensure the Satoshi font is applied across the whole view */
div, a, button, h1, p {
  font-family: 'Satoshi', sans-serif !important;
}

.font-black {
  font-weight: 900;
}
</style>