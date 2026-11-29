<template>
  <div class="min-h-screen bg-base-200 py-8 print:bg-white print:py-0">
    <div class="max-w-3xl mx-auto flex justify-between items-center mb-6 print:hidden">
      <button class="btn btn-ghost btn-sm" @click="router.back()">← Back</button>
      <p class="text-xs text-muted-foreground">Prints at ID-card size (85.6 × 54 mm). Cut along the border.</p>
      <button class="btn btn-primary btn-sm" :disabled="!pet" @click="print">Print ID Tag</button>
    </div>

    <div v-if="error" class="max-w-xl mx-auto alert alert-error">{{ error }}</div>
    <div v-else-if="!pet" class="text-center py-20"><span class="loading loading-spinner loading-lg text-primary"></span></div>

    <div v-else class="flex flex-wrap gap-6 justify-center print:justify-start print:gap-4">
      <!-- Front -->
      <div class="card-tag bg-white text-black">
        <div class="h-[5mm] flex">
          <div class="flex-1 bg-[#0038A8]"></div><div class="flex-1 bg-[#CE1126]"></div><div class="flex-1 bg-[#FCD116]"></div>
        </div>
        <div class="flex items-center gap-[2mm] px-[3mm] pt-[2mm]">
          <img :src="logo" class="w-[9mm] h-[9mm] object-contain" />
          <div class="leading-tight">
            <p class="text-[5.5pt] uppercase">Barangay {{ env.barangayName }}, {{ env.barangayMunicipality }}</p>
            <p class="text-[7.5pt] font-black uppercase text-[#0038A8]">Animal Registration ID</p>
          </div>
        </div>
        <div class="flex gap-[3mm] px-[3mm] pt-[2mm]">
          <div class="w-[20mm] h-[24mm] bg-muted rounded overflow-hidden grid place-items-center border border-input">
            <img v-if="pet.photo" :src="pet.photo" class="w-full h-full object-cover" />
            <span v-else class="text-[16pt]">🐾</span>
          </div>
          <div class="flex-1 min-w-0 leading-tight">
            <p class="text-[13pt] font-black truncate">{{ pet.name }}</p>
            <p class="text-[6.5pt]">{{ pet.species }}{{ pet.breed ? ' · ' + pet.breed : '' }}{{ pet.sex ? ' · ' + pet.sex : '' }}</p>
            <p class="text-[6.5pt]">Color: {{ pet.color || '—' }}</p>
            <p class="text-[5.5pt] uppercase mt-[1.5mm] text-muted-foreground">Owner</p>
            <p class="text-[7pt] font-bold truncate">{{ pet.owner_name }}</p>
            <p class="text-[6pt]">{{ pet.owner_contact || '' }}</p>
          </div>
        </div>
        <p class="absolute bottom-[2mm] left-[3mm] font-mono text-[7pt] font-black text-[#CE1126]">{{ pet.registration_no }}</p>
      </div>

      <!-- Back -->
      <div class="card-tag bg-white text-black">
        <div class="flex h-full">
          <div class="flex flex-col items-center justify-center px-[3mm] border-r border-dashed border-input">
            <QrcodeVue :value="pet.registration_no" :size="110" level="M" render-as="svg" />
            <p class="font-mono text-[6pt] mt-[1mm]">{{ pet.registration_no }}</p>
          </div>
          <div class="flex-1 p-[3mm] leading-tight">
            <p class="text-[6pt] uppercase text-muted-foreground">Anti-rabies vaccination</p>
            <p class="text-[8pt] font-black" :class="pet.vaccination_status === 'Vaccinated' ? 'text-green-700' : 'text-red-700'">
              {{ pet.vaccination_status }}
            </p>
            <p class="text-[6.5pt]">Last: {{ formatDate(pet.last_rabies_date) }}</p>
            <p class="text-[6.5pt]">Next due: {{ formatDate(pet.rabies_next_due) }}</p>
            <p class="text-[5.5pt] text-muted-foreground mt-[2mm]">
              If found, please return to the owner or the Barangay Hall. Scan the QR to verify this registration.
            </p>
            <p class="text-[5.5pt] text-muted-foreground mt-[1.5mm]">Registered {{ formatDate(pet.created_at?.slice(0, 10)) }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import QrcodeVue from 'qrcode.vue'
import { petsApi } from '../../../composables/usePets'
import { formatDate } from '../../../composables/useTreasury'
import defaultLogo from '../../../assets/lgu-logo.svg'

const env = window.env || {}
const route = useRoute()
const router = useRouter()
const pet = ref(null)
const error = ref('')
const logo = computed(() => defaultLogo)

onMounted(async () => {
  try {
    pet.value = await petsApi.get(route.params.id)
  } catch (err) {
    error.value = err.message
  }
})

function print() {
  window.print()
}
</script>

<style scoped>
.card-tag {
  position: relative;
  width: 85.6mm;
  height: 54mm;
  border: 0.3mm solid #999;
  border-radius: 3mm;
  overflow: hidden;
  box-shadow: 0 6px 20px rgb(0 0 0 / 0.12);
}
@media print {
  @page {
    size: A4;
    margin: 12mm;
  }
  .card-tag {
    box-shadow: none;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
</style>
