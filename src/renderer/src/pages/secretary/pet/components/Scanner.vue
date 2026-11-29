<template>
  <div class="py-6 max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.25em] text-secondary">Animal Registry</p>
        <h1 class="text-3xl font-black">Verify an Animal</h1>
        <p class="text-sm text-muted-foreground">Scan the QR on the animal's ID tag, or type the registration number.</p>
      </div>
      <RouterLink to="/pet-registration" class="btn btn-ghost btn-sm">← Back to registry</RouterLink>
    </div>

    <div class="grid md:grid-cols-5 gap-6">
      <!-- Camera -->
      <div class="md:col-span-3 bg-base-100 border border-base-300 rounded-2xl p-5 space-y-3">
        <div class="relative aspect-video rounded-xl overflow-hidden bg-neutral grid place-items-center">
          <video ref="video" class="w-full h-full object-cover" :class="{ hidden: !scanning }" muted playsinline></video>
          <div v-if="scanning" class="absolute inset-8 border-2 border-accent/80 rounded-xl pointer-events-none"></div>
          <div v-if="!scanning" class="text-center text-neutral-content/70 p-6">
            <p class="font-bold">Camera is off</p>
            <p class="text-xs mt-1">{{ cameraError || 'Start the camera and hold the QR tag inside the frame.' }}</p>
          </div>
        </div>
        <canvas ref="canvas" class="hidden"></canvas>
        <div class="flex flex-wrap gap-2 items-center">
          <button v-if="!scanning" class="btn btn-primary btn-sm" @click="startCamera">Start camera</button>
          <button v-else class="btn btn-sm" @click="stopCamera">Stop camera</button>
          <select v-if="cameras.length > 1" v-model="cameraId" class="select select-sm" @change="restart">
            <option v-for="c in cameras" :key="c.deviceId" :value="c.deviceId">{{ c.label || 'Camera' }}</option>
          </select>
          <span v-if="scanning" class="text-xs text-muted-foreground ml-auto flex items-center gap-1">
            <span class="w-2 h-2 rounded-full bg-success animate-pulse"></span> Looking for a QR code…
          </span>
        </div>
      </div>

      <!-- Manual / USB scanner -->
      <div class="md:col-span-2 bg-base-100 border border-base-300 rounded-2xl p-5 space-y-3">
        <h2 class="font-black text-sm uppercase tracking-widest text-muted-foreground">Registration number</h2>
        <form class="flex flex-col gap-2" @submit.prevent="lookup(manual)">
          <input
            ref="manualInput"
            v-model="manual"
            class="input w-full font-mono uppercase"
            placeholder="BRGY-PET-2026-0001"
            autofocus
          />
          <button class="btn btn-primary btn-sm" :disabled="!manual.trim()">Look up</button>
        </form>
        <p class="text-[11px] text-muted-foreground">
          A USB barcode/QR scanner works here too: click the box and scan.
        </p>
        <div v-if="notFound" role="alert" class="alert alert-error alert-soft text-sm">{{ notFound }}</div>

        <div v-if="history.length" class="pt-2 border-t border-base-300">
          <p class="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Recent scans</p>
          <ul class="space-y-1">
            <li v-for="h in history" :key="h">
              <button class="link link-primary font-mono text-xs" @click="lookup(h)">{{ h }}</button>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <PetProfileDialog ref="profile" />
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue'
import jsQR from 'jsqr'
import PetProfileDialog from './PetProfileDialog.vue'

const video = ref(null)
const canvas = ref(null)
const profile = ref(null)
const manualInput = ref(null)

const scanning = ref(false)
const cameraError = ref('')
const cameras = ref([])
const cameraId = ref('')
const manual = ref('')
const notFound = ref('')
const history = ref([])

let stream = null
let frame = null
let lastCode = ''
let lastAt = 0

async function startCamera() {
  cameraError.value = ''
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: cameraId.value ? { deviceId: { exact: cameraId.value } } : { facingMode: 'environment' }
    })
    video.value.srcObject = stream
    await video.value.play()
    scanning.value = true
    const devices = await navigator.mediaDevices.enumerateDevices()
    cameras.value = devices.filter((d) => d.kind === 'videoinput')
    if (!cameraId.value) cameraId.value = stream.getVideoTracks()[0]?.getSettings().deviceId || ''
    tick()
  } catch (err) {
    cameraError.value =
      err.name === 'NotAllowedError'
        ? 'Camera access was denied. Allow camera access for this app in your system settings.'
        : err.name === 'NotFoundError'
          ? 'No camera found. Type the registration number instead.'
          : `Could not start the camera: ${err.message}`
    stopCamera()
  }
}

function stopCamera() {
  cancelAnimationFrame(frame)
  stream?.getTracks().forEach((t) => t.stop())
  stream = null
  scanning.value = false
}

async function restart() {
  stopCamera()
  await startCamera()
}

function tick() {
  if (!scanning.value) return
  const v = video.value
  if (v.readyState === v.HAVE_ENOUGH_DATA) {
    const c = canvas.value
    c.width = v.videoWidth
    c.height = v.videoHeight
    const ctx = c.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(v, 0, 0, c.width, c.height)
    const img = ctx.getImageData(0, 0, c.width, c.height)
    const code = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' })
    const now = Date.now()
    // Ignore the same code for 3 s so one tag does not reopen the profile repeatedly.
    if (code?.data && (code.data !== lastCode || now - lastAt > 3000)) {
      lastCode = code.data
      lastAt = now
      lookup(code.data)
    }
  }
  frame = requestAnimationFrame(tick)
}

async function lookup(raw) {
  const key = String(raw || '').trim().toUpperCase()
  if (!key) return
  notFound.value = ''
  const found = await profile.value.open(key)
  if (found) {
    history.value = [key, ...history.value.filter((h) => h !== key)].slice(0, 5)
    manual.value = ''
  } else {
    profile.value.close()
    notFound.value = `No registered animal matches "${key}".`
  }
  manualInput.value?.focus()
}

onBeforeUnmount(stopCamera)
</script>
