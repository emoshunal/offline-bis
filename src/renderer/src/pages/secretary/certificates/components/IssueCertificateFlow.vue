<template>
  <!-- Step 1: pick a resident -->
  <Dialog :open="pickOpen" @update:open="pickOpen = $event">
    <DialogContent class="max-w-lg">
      <DialogHeader>
        <DialogTitle>Issue {{ certType }}</DialogTitle>
        <DialogDescription>Search for the resident this certificate is for.</DialogDescription>
      </DialogHeader>

      <div class="relative">
        <Search class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input v-model="query" placeholder="Search resident name…" class="pl-9" autofocus @input="onSearch" />
      </div>

      <div class="max-h-72 overflow-y-auto -mx-1 px-1">
        <button
          v-for="r in results"
          :key="r.resident_id"
          class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-subtle"
          @click="choose(r)"
        >
          <span class="grid size-8 place-items-center rounded-lg bg-subtle text-primary-solid text-xs font-black uppercase">
            {{ (r.resident_name || '?').charAt(0) }}
          </span>
          <span class="min-w-0">
            <span class="block font-semibold text-foreground truncate">{{ r.resident_name }}</span>
            <span class="block text-xs text-muted-foreground truncate">{{ r.address || '—' }}</span>
          </span>
        </button>
        <p v-if="query.length >= 2 && !results.length" class="px-3 py-6 text-center text-sm text-muted-foreground">
          No residents found.
        </p>
        <p v-else-if="query.length < 2" class="px-3 py-6 text-center text-sm text-muted-foreground">
          Type at least 2 characters to search.
        </p>
      </div>

      <DialogFooter>
        <Button variant="ghost" @click="pickOpen = false">Cancel</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <!-- Step 2: purpose + issue (existing modal) -->
  <IssueCertificateModal
    :visible="issueOpen"
    :cert-type="certType"
    :selected-resident="selected"
    @close="issueOpen = false"
    @saved="onSaved"
  />
</template>

<script setup>
import { ref } from 'vue'
import { Search } from 'lucide-vue-next'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, Input, Button
} from '../../../../components/ui'
import IssueCertificateModal from '../../../../components/IssueCertificateModal.vue'

const props = defineProps({ certType: { type: String, required: true } })
const emit = defineEmits(['issued'])

const pickOpen = ref(false)
const issueOpen = ref(false)
const query = ref('')
const results = ref([])
const selected = ref(null)
let timer = null

function open() {
  query.value = ''
  results.value = []
  selected.value = null
  pickOpen.value = true
}

function onSearch() {
  clearTimeout(timer)
  const q = query.value.trim()
  if (q.length < 2) {
    results.value = []
    return
  }
  timer = setTimeout(async () => {
    const res = await window.api.searchResident(q)
    results.value = res.success ? res.residents : []
  }, 220)
}

function choose(r) {
  selected.value = r
  pickOpen.value = false
  issueOpen.value = true
}

function onSaved() {
  issueOpen.value = false
  emit('issued')
}

defineExpose({ open })
</script>
