<template>
  <div  class="flex h-screen">
    <SidebarTreas />
    <main class="flex-1 p-6 bg-base-200 overflow-hidden print:p-0 print:bg-white">
      <NavbarTreas />
      <DashboardVue />
    </main>
  </div>
</template>
<script setup>
import DashboardVue from './dashboard/DashboardVue.vue';
import SidebarTreas from '../../components/SidebarTreas.vue';
import NavbarTreas from '../../components/NavBarTreas.vue';
</script>