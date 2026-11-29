<template>
  <div class="space-y-5 mt-4 overflow-y-auto max-h-[85vh] pr-1">
    <div>
      <h1 class="text-2xl font-black">Receipt Template</h1>
      <p class="text-sm text-muted-foreground">Header, signatory and footer printed on every official receipt.</p>
    </div>

    <div v-if="message" role="alert" class="alert text-sm" :class="messageType === 'error' ? 'alert-error' : 'alert-success'">
      {{ message }}
    </div>

    <div class="grid lg:grid-cols-2 gap-6">
      <form class="bg-base-100 border border-base-300 rounded-2xl p-6 space-y-4" @submit.prevent="save">
        <div class="grid grid-cols-2 gap-4">
          <label class="flex flex-col gap-1 col-span-2">
            <span class="text-xs font-bold">Barangay</span>
            <input v-model="form.barangay" class="input w-full" required />
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-xs font-bold">Municipality / City</span>
            <input v-model="form.municipality" class="input w-full" />
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-xs font-bold">Province</span>
            <input v-model="form.province" class="input w-full" />
          </label>
          <label class="flex flex-col gap-1 col-span-2">
            <span class="text-xs font-bold">Contact line</span>
            <input v-model="form.contact" class="input w-full" placeholder="Phone or e-mail shown under the header" />
          </label>
          <label class="flex flex-col gap-1 col-span-2">
            <span class="text-xs font-bold">Barangay Treasurer (signatory)</span>
            <input v-model="form.treasurer" class="input w-full" placeholder="Full name printed above the signature line" />
          </label>
          <label class="flex flex-col gap-1 col-span-2">
            <span class="text-xs font-bold">Footer note</span>
            <textarea v-model="form.footerNote" class="textarea w-full" rows="2"></textarea>
          </label>
          <div class="col-span-2 flex items-center gap-4">
            <img :src="form.logo || defaultLogo" class="w-16 h-16 object-contain border border-base-300 rounded-lg p-1" />
            <div class="flex flex-col gap-1">
              <span class="text-xs font-bold">Logo / seal</span>
              <input type="file" accept="image/png,image/jpeg,image/svg+xml" class="file-input file-input-sm" @change="onLogoUpload" />
              <button v-if="form.logo" type="button" class="btn btn-xs btn-ghost self-start" @click="form.logo = ''">
                Use default barangay seal
              </button>
            </div>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" class="btn btn-ghost" @click="reset">Discard changes</button>
          <button class="btn btn-primary" :disabled="saving">
            <span v-if="saving" class="loading loading-spinner loading-xs"></span>
            Save Template
          </button>
        </div>
      </form>

      <!-- Live preview -->
      <div class="bg-white text-black border border-base-300 rounded-2xl p-6 shadow-sm">
        <p class="text-[10px] uppercase tracking-widest text-black/40 mb-3">Preview</p>
        <div class="flex items-center gap-3 border-b-2 border-black pb-3">
          <img :src="form.logo || defaultLogo" class="w-14 h-14 object-contain" />
          <div class="flex-1 text-center leading-tight">
            <p class="text-[10px]">Republic of the Philippines</p>
            <p class="text-[10px]">Province of {{ form.province }}</p>
            <p class="text-[10px]">Municipality of {{ form.municipality }}</p>
            <p class="font-black uppercase text-sm">Barangay {{ form.barangay }}</p>
            <p v-if="form.contact" class="text-[9px]">{{ form.contact }}</p>
          </div>
          <div class="w-14"></div>
        </div>
        <div class="flex justify-between mt-3">
          <p class="font-black tracking-widest">OFFICIAL RECEIPT</p>
          <p class="font-mono font-black text-red-700">0000123</p>
        </div>
        <div class="text-xs space-y-1 mt-3">
          <p>Received from: <span class="font-semibold">Juan Dela Cruz</span></p>
          <p>Nature of collection: <span class="font-semibold">Barangay Clearance</span></p>
          <p>Amount: <span class="font-semibold">₱ 100.00</span> <span class="italic">(One Hundred Pesos Only)</span></p>
        </div>
        <div class="flex justify-end mt-8">
          <div class="text-center w-48">
            <p class="border-b border-black font-bold uppercase text-sm">{{ form.treasurer || ' ' }}</p>
            <p class="text-[10px]">Barangay Treasurer</p>
          </div>
        </div>
        <p v-if="form.footerNote" class="text-[9px] text-center text-black/60 mt-4 border-t border-black/20 pt-2">{{ form.footerNote }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import defaultLogo from '../../../../assets/barangay-logo.png'
import { useReceiptSettings } from '../../receipts/useReceiptSettings'

const { loadSettings, saveSettings } = useReceiptSettings()
const form = ref({})
const saving = ref(false)
const message = ref('')
const messageType = ref('success')

async function reset() {
  message.value = ''
  form.value = { ...(await loadSettings()) }
}

function onLogoUpload(event) {
  const file = event.target.files[0]
  if (!file) return
  if (file.size > 500 * 1024) {
    message.value = 'Please choose an image smaller than 500 KB.'
    messageType.value = 'error'
    return
  }
  const reader = new FileReader()
  reader.onload = (e) => (form.value.logo = e.target.result)
  reader.readAsDataURL(file)
}

async function save() {
  saving.value = true
  try {
    await saveSettings(form.value)
    message.value = 'Receipt template saved.'
    messageType.value = 'success'
  } catch (err) {
    message.value = err.message
    messageType.value = 'error'
  } finally {
    saving.value = false
  }
}

onMounted(reset)
</script>
