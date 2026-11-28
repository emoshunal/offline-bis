<template>
  <transition name="fade-slide">
    <div
      v-if="visible"
      class="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium cursor-pointer"
      :class="bgClass"
      @click="hideSnackbar"
    >
      <component :is="icon" class="w-5 h-5" />
      <span>{{ message }}</span>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed } from 'vue'
import { CheckCircle, AlertTriangle, Info, XCircle } from 'lucide-vue-next'

const visible = ref(false)
const message = ref('')
const type = ref('info')
const queue = ref([]) // 🚀 message queue
let currentTimeout = null

const icons = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
  warning: AlertTriangle
}

const icon = computed(() => icons[type.value] || Info)

const bgClass = computed(() => {
  switch (type.value) {
    case 'success':
      return 'bg-success text-success-content'
    case 'error':
      return 'bg-error text-error-content'
    case 'warning':
      return 'bg-warning text-warning-content'
    default:
      return 'bg-info text-info-content'
  }
})

function processQueue() {
  // Do nothing if already showing or queue empty
  if (visible.value || queue.value.length === 0) return

  const { text, variant, duration } = queue.value.shift()
  message.value = text
  type.value = variant
  visible.value = true

  currentTimeout = setTimeout(() => {
    hideSnackbar()
  }, duration)
}

function showSnackbar(text, variant = 'info', duration = 3000) {
  // Prevent back-to-back exact duplicate messages
  if (queue.value.some(q => q.text === text) || (visible.value && message.value === text)) return
  
  queue.value.push({ text, variant, duration })
  processQueue()
}

function hideSnackbar() {
  visible.value = false
  clearTimeout(currentTimeout)

  // Wait for fade-out transition then show next
  setTimeout(() => {
    processQueue()
  }, 300)
}

defineExpose({ showSnackbar })
</script>

<style scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}
.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
