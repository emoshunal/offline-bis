<template>
  <div class="min-h-screen flex items-center justify-center bg-base-200 p-6">
    <div class="w-full max-w-4xl bg-base-100 rounded-3xl shadow-2xl overflow-hidden grid md:grid-cols-2">
      <!-- Brand panel -->
      <div class="brand-panel relative text-white p-10 flex flex-col justify-between overflow-hidden">
        <!-- Flag triangle + sun motif -->
        <svg class="absolute inset-0 w-full h-full" viewBox="0 0 400 520" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
          <polygon points="0,0 260,260 0,520" fill="#ffffff" opacity="0.06" />
          <g fill="#FCD116" opacity="0.12" transform="translate(70 260)">
            <circle r="34" />
            <g v-for="a in 8" :key="a" :transform="`rotate(${a * 45})`">
              <polygon points="0,-80 -8,-44 8,-44" />
            </g>
          </g>
        </svg>

        <div class="relative flex items-center gap-3">
          <span class="text-[10px] font-bold uppercase tracking-[0.3em] text-accent">Republika ng Pilipinas</span>
        </div>

        <div class="relative flex flex-col items-center text-center gap-4 py-6">
          <img :src="logoUrl" alt="Barangay logo" class="w-40 h-40 drop-shadow-[0_10px_25px_rgba(0,0,0,0.35)]" />
          <div>
            <p class="text-sm uppercase tracking-[0.25em] text-white/70">Barangay</p>
            <h1 class="text-3xl font-black tracking-tight">{{ barangayName }}</h1>
            <p v-if="municipality" class="text-sm text-white/70 mt-1">{{ municipality }}</p>
          </div>
        </div>

        <div class="relative">
          <p class="text-xs font-bold uppercase tracking-[0.2em]">Barangay Information System</p>
          <p class="text-[11px] text-white/60">Offline records &middot; Certificates &middot; Blotter &middot; Permits</p>
        </div>
      </div>

      <!-- Form panel -->
      <div class="flex flex-col">
        <div class="flag-stripe"></div>
        <div class="flex-1 flex flex-col justify-center p-10">
          <h2 class="text-2xl font-black">Mabuhay!</h2>
          <p class="text-sm text-base-content/60 mb-6">Sign in to your account to continue.</p>

          <div role="alert" v-if="error" class="alert alert-error alert-soft mb-4 text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{{ error }}</span>
          </div>

          <form @submit.prevent="onLogin" class="flex flex-col gap-4">
            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold uppercase tracking-wider text-base-content/60">Username</span>
              <label class="input w-full focus-within:outline-primary">
                <svg class="h-4 w-4 opacity-50" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.118a7.5 7.5 0 0 1 15 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.5-1.632Z" />
                </svg>
                <input type="text" v-model="username" placeholder="Enter your username" autocomplete="username" autofocus />
              </label>
            </label>

            <label class="flex flex-col gap-1">
              <span class="text-xs font-bold uppercase tracking-wider text-base-content/60">Password</span>
              <label class="input w-full focus-within:outline-primary">
                <svg class="h-4 w-4 opacity-50" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                </svg>
                <input :type="showPassword ? 'text' : 'password'" v-model="password" placeholder="Enter your password" autocomplete="current-password" />
                <button type="button" class="text-xs font-bold text-primary" @click="showPassword = !showPassword">
                  {{ showPassword ? 'Hide' : 'Show' }}
                </button>
              </label>
            </label>

            <button class="btn btn-primary btn-block mt-2" :disabled="loading">
              <span v-if="loading" class="loading loading-spinner loading-sm"></span>
              Sign in
            </button>
          </form>

          <p class="text-[11px] text-base-content/40 mt-8 text-center">
            Forgot your password? Ask the system administrator to reset it.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUsers } from '../../composables/useUsers'
import logoUrl from '../../assets/lgu-logo.svg'

const env = window.env || {}
const barangayName = env.barangayName || ''
const municipality = [env.barangayMunicipality, env.barangayProvince].filter(Boolean).join(', ')

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

const { loginUser, currentUser, loginError, logout } = useUsers()
const router = useRouter()

const homeByRole = {
  Admin: '/superadmin',
  Secretary: '/home',
  Treasurer: '/treasurer'
}

async function onLogin() {
  error.value = ''
  if (!username.value || !password.value) {
    error.value = 'Please enter your username and password.'
    return
  }
  loading.value = true
  try {
    const success = await loginUser(username.value.trim(), password.value)
    if (!success) {
      error.value = loginError.value || 'Login failed. Please check your credentials.'
      return
    }
    const target = homeByRole[currentUser.value?.user_role]
    if (target) {
      router.push(target)
    } else {
      // e.g. "Kagawad" has no screens yet: don't leave a half-logged-in session behind.
      logout()
      error.value = `The "${currentUser.value?.user_role}" role has no access to this system yet.`
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.brand-panel {
  background:
    linear-gradient(160deg, #0038a8 0%, #062c7d 60%, #0b1f4d 100%);
}
.brand-panel::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 6px;
  background: #ce1126;
}
</style>
