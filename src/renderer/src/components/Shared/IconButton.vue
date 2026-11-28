<template>
  <button
    type="button"
    :class="[
      'btn btn-circle',
      icon === 'plus' ? 'btn-primary' : 'btn-sm',
      icon === 'edit' && 'btn-primary btn-soft',
      icon === 'lock' && 'btn-warning btn-soft',
      icon === 'trash' && 'btn-error btn-soft'
    ]"
    :title="titles[icon]"
  >
    <svg class="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <path v-if="icon === 'plus'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M16 12h4m-2 2v-4M4 18v-1a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Zm8-10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
      <path v-if="icon === 'edit'" stroke="currentColor" stroke-linecap="square" stroke-linejoin="round" stroke-width="2"
        d="M7 19H5a1 1 0 0 1-1-1v-1a3 3 0 0 1 3-3h1m4-6a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm7.441 1.559a1.907 1.907 0 0 1 0 2.698l-6.069 6.069L10 19l.674-3.372 6.07-6.07a1.907 1.907 0 0 1 2.697 0Z" />
      <path v-if="icon === 'lock'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M10 14v3m4-6V7a3 3 0 1 1 6 0v4M5 11h10a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1Z" />
      <path v-if="icon === 'trash'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />
    </svg>
  </button>
</template>

<script setup>
defineProps({ icon: String })
const titles = { plus: 'Add', edit: 'Edit', lock: 'Lock / unlock', trash: 'Delete' }
</script>
