<template>
  <div class="py-8">
   <div class="mb-10">
      <nav class="flex items-center gap-2 mb-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
        <a href="#" class="hover:text-primary transition-colors">Home</a>
        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><path d="m9 18 6-6-6-6"/></svg>
        <a href="#" class="hover:text-primary transition-colors">Registry</a>
        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><path d="m9 18 6-6-6-6"/></svg>
        <span class="text-primary">Households</span>
      </nav>
    </div>

    <HouseholdsTable />

    <!-- Pagination -->

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useResidents } from "../../../composables/useResidents";
import HouseholdsTable from "./components/HouseholdsTable.vue";

const { households, fetchHouseholds } = useResidents();

onMounted(async () => {
  await fetchHouseholds();
})
</script>

<style scoped>
.table-zebra tbody tr:nth-child(odd) {
  background-color: #f9fafb;
}
</style>
