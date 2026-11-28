<template>
  <div  class="flex h-screen">
    <SidebarTreas />
    <main class="flex-1 p-6 bg-base-200 overflow-hidden print:p-0 print:bg-white">
      <NavbarTreas />
        <CollectionRecords />
    </main>
  </div>
</template>
<script setup>
import CollectionRecords from './pages/CollectionRecords.vue'
import SidebarTreas from '../../../components/SidebarTreas.vue';
import NavbarTreas from '../../../components/NavBarTreas.vue';
</script>