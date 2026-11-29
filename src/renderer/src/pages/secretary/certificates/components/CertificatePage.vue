<template>
  <div class="py-6 space-y-6">
    <nav class="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground animate-rise">
      <RouterLink to="/home" class="hover:text-primary-solid transition-colors">Home</RouterLink>
      <ChevronRight class="size-2.5" />
      <span class="hover:text-primary-solid transition-colors">Certificates</span>
      <ChevronRight class="size-2.5" />
      <span class="text-primary-solid">{{ title }}</span>
    </nav>

    <div class="flex flex-col md:flex-row md:items-end justify-between gap-5 animate-rise">
      <div>
        <h1 class="text-3xl font-black text-foreground tracking-tight">
          {{ title }}
        </h1>
        <p class="text-sm text-muted-foreground mt-1 max-w-lg">{{ subtitle }}</p>
      </div>
      <div class="flex items-center gap-4">
        <div class="hidden lg:flex flex-col items-end border-r border-hair pr-4">
          <span class="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Total Issued</span>
          <span class="text-2xl font-black text-foreground">{{ total.toLocaleString() }}</span>
        </div>
        <Button size="lg" @click="flowRef?.open()">
          <Plus class="size-5" /> New Issuance
        </Button>
      </div>
    </div>

    <Card class="overflow-hidden animate-rise" style="animation-delay: 80ms">
      <slot />
    </Card>

    <div class="flex justify-between items-center px-1 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/70">
      <span class="flex items-center gap-2">
        <span class="h-1.5 w-1.5 rounded-full bg-success"></span> Database connection active
      </span>
      <span>Barangay Information System</span>
    </div>

    <IssueCertificateFlow ref="flowRef" :cert-type="certType" @issued="onIssued" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ChevronRight, Plus } from 'lucide-vue-next'
import { Card, Button } from '../../../../components/ui'
import { useCertifications } from '../../../../composables/useCertifications'
import IssueCertificateFlow from './IssueCertificateFlow.vue'

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: 'Manage and issue this certificate. Every release is recorded in the audit trail.' },
  certType: { type: String, required: true }
})

const flowRef = ref(null)
const { certs, fetchCerts } = useCertifications()

// certs is a shared ref populated by the table for this certificate type.
const total = computed(() => certs.value.filter((c) => c.certification_type === props.certType).length)

function onIssued() {
  fetchCerts(props.certType)
}
</script>
