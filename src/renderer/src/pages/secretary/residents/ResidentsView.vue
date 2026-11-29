<template>
    <div class="py-8">
    <div class="mb-10">
      <nav class="flex items-center gap-2 mb-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground animate-rise">
        <a href="#" class="hover:text-primary-solid transition-colors">Home</a>
        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><path d="m9 18 6-6-6-6"/></svg>
        <a href="#" class="hover:text-primary-solid transition-colors">Registry</a>
        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><path d="m9 18 6-6-6-6"/></svg>
        <span class="text-primary-solid">Residents</span>
      </nav>
    </div>

       
            <ResidentsTable :residents="residents" />
        
    </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useUsers } from '../../../composables/useUsers'
import { useResidents } from '../../../composables/useResidents'
import ResidentsTable from './components/ReidentsTable.vue'

const {residents, fetchResidents } = useResidents()

onMounted(async() => {
    await fetchResidents()
});

const { currentUser } = useUsers()

</script>

