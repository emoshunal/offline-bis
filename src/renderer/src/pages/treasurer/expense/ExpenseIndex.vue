<template>
  <div  class="flex h-screen">
    <SidebarTreas />
    <main class="flex-1 p-6 bg-base-200 overflow-hidden print:p-0 print:bg-white">
      <NavbarTreas />
        <ExpenseCategory/>
    </main>
  </div>
</template>
<script setup>
import SidebarTreas from '../../../components/SidebarTreas.vue';
import NavbarTreas from '../../../components/NavBarTreas.vue';
import ExpenseCategory from './pages/ExpenseCategory.vue';
</script>