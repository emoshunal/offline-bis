<script setup>
import { ref } from "vue"
import actionTaken from "../data/actionTaken.js"

const selected = defineModel()
</script>

<template>
  <div class="w-full">
    <!-- Scrollable DaisyUI select -->
    <select
      v-model="selected"
      class="select select-bordered w-full"
       
    >
      <option disabled value="">Select action taken</option>

      <option
        v-for="(item, index) in actionTaken"
        :key="index"
        :value="item"
      >
        {{ item }}
      </option>
    </select>
  </div>
</template>
