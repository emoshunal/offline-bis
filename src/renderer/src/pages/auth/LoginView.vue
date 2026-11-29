<template>
  <div class="relative min-h-screen w-full overflow-hidden bg-background grid lg:grid-cols-2">
    <!-- Ambient animated background -->
    <div class="pointer-events-none absolute inset-0 overflow-hidden">
      <div class="ambient-blob animate-float absolute -top-24 -left-24 h-96 w-96 bg-primary-solid/30"></div>
      <div class="ambient-blob animate-float absolute top-1/3 -right-20 h-80 w-80 bg-destructive/20" style="animation-delay: -2s"></div>
      <div class="ambient-blob animate-float absolute -bottom-24 left-1/4 h-80 w-80 bg-gold/20" style="animation-delay: -4s"></div>
    </div>

    <!-- Brand panel -->
    <div class="relative hidden lg:flex flex-col justify-between p-12 text-white overflow-hidden brand-panel">
      <div class="relative flex items-center gap-2 animate-rise">
        <span class="h-1.5 w-1.5 rounded-full bg-gold"></span>
        <span class="text-[11px] font-semibold uppercase tracking-[0.35em] text-white/80">Republika ng Pilipinas</span>
      </div>

      <div class="relative flex flex-col items-center text-center gap-5 animate-rise" style="animation-delay: 0.08s">
        <div class="relative">
          <div class="absolute inset-0 rounded-full bg-white/10 blur-2xl"></div>
          <img :src="logoUrl" alt="Barangay logo" class="relative w-44 h-44 drop-shadow-2xl animate-float" />
        </div>
        <div>
          <p class="text-xs uppercase tracking-[0.3em] text-white/60">Barangay</p>
          <h1 class="text-4xl font-black tracking-tight">{{ barangayName }}</h1>
          <p v-if="municipality" class="text-sm text-white/70 mt-1">{{ municipality }}</p>
        </div>
      </div>

      <div class="relative animate-rise" style="animation-delay: 0.16s">
        <p class="text-xs font-bold uppercase tracking-[0.25em] text-white/90">Barangay Information System</p>
        <p class="text-[11px] text-white/50 mt-1">Offline records · Certificates · Blotter · Treasury · Permits</p>
        <div class="mt-4 flex gap-1.5">
          <span class="h-1 w-10 rounded-full bg-white/80"></span>
          <span class="h-1 w-5 rounded-full bg-destructive"></span>
          <span class="h-1 w-5 rounded-full bg-gold"></span>
        </div>
      </div>
    </div>

    <!-- Form panel -->
    <div class="relative flex items-center justify-center p-6 sm:p-12">
      <Card class="w-full max-w-md border-hair/80 shadow-xl shadow-primary-solid/5 backdrop-blur-sm bg-card/95 animate-rise" style="animation-delay: 0.1s">
        <CardHeader class="gap-2">
          <!-- logo on small screens -->
          <img :src="logoUrl" alt="Barangay logo" class="lg:hidden w-16 h-16 mx-auto mb-2" />
          <CardTitle class="text-2xl">Mabuhay!</CardTitle>
          <CardDescription>Sign in to your account to continue.</CardDescription>
        </CardHeader>

        <CardContent class="flex flex-col gap-5">
          <Transition name="route-fade">
            <div v-if="error" role="alert" class="flex items-start gap-2 rounded-lg bg-destructive/10 px-3.5 py-3 text-sm text-destructive">
              <AlertCircle class="size-4 mt-0.5 shrink-0" />
              <span>{{ error }}</span>
            </div>
          </Transition>

          <form class="flex flex-col gap-4" @submit.prevent="onLogin">
            <div class="flex flex-col gap-1.5">
              <Label for="username">Username</Label>
              <div class="relative">
                <User class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input id="username" v-model="username" placeholder="Enter your username" autocomplete="username" autofocus class="pl-10" />
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <Label for="password">Password</Label>
              <div class="relative">
                <Lock class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                  class="pl-10 pr-10"
                />
                <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors" @click="showPassword = !showPassword">
                  <component :is="showPassword ? EyeOff : Eye" class="size-4" />
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" :loading="loading" class="mt-1 w-full">
              <span>Sign in</span>
              <ArrowRight v-if="!loading" class="size-4" />
            </Button>
          </form>
        </CardContent>

        <CardFooter class="justify-center">
          <p class="text-[11px] text-muted-foreground text-center">
            Forgot your password? Ask the system administrator to reset it.
          </p>
        </CardFooter>
      </Card>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { AlertCircle, User, Lock, Eye, EyeOff, ArrowRight } from 'lucide-vue-next'
import { useUsers } from '../../composables/useUsers'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Input, Label, Button } from '../../components/ui'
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
    radial-gradient(130% 80% at 15% 10%, rgba(252, 209, 22, 0.14), transparent 55%),
    linear-gradient(160deg, #0038a8 0%, #062c7d 55%, #0b1f4d 100%);
}
.brand-panel::after {
  content: '';
  position: absolute;
  inset: auto 0 0 0;
  height: 6px;
  background: linear-gradient(90deg, #0038a8 0 40%, #ce1126 40% 70%, #fcd116 70% 100%);
}
</style>
