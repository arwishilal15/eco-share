<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const email = ref('')
const password = ref('')
const loading = ref(false)

const auth = useAuthStore()
const notif = useNotificationStore()
const router = useRouter()
const route = useRoute()

async function handleSubmit() {
  loading.value = true
  try {
    await auth.login({ email: email.value, password: password.value })
    notif.success('Login berhasil. Selamat datang kembali!')
    router.push(route.query.redirect || { name: 'dashboard' })
  } catch (err) {
    // Error sudah otomatis ditampilkan lewat interceptor (unified handling)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-wrap">
    <div class="card auth-card">
      <h2>Masuk ke Eco-Share</h2>
      <p class="subtitle">Platform peminjaman barang antar pengguna</p>

      <p v-if="route.query.expired" class="notice">
        Sesi Anda telah berakhir, silakan login kembali.
      </p>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="email">Email</label>
          <input id="email" v-model="email" type="email" required placeholder="nama@email.com" />
        </div>
        <div class="form-group">
          <label for="password">Password</label>
          <input id="password" v-model="password" type="password" required placeholder="••••••••" />
        </div>
        <button class="btn btn-primary" type="submit" :disabled="loading" style="width:100%">
          {{ loading ? 'Memproses...' : 'Masuk' }}
        </button>
        <LoadingSpinner v-if="loading" label="Menghubungi server..." />
      </form>

      <p class="switch-link">
        Belum punya akun?
        <router-link to="/register">Daftar sebagai Penyewa/Pemilik</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
.auth-wrap {
  display: flex;
  justify-content: center;
  padding-top: 2rem;
}
.auth-card { width: 100%; max-width: 380px; }
.subtitle { color: #666; font-size: 0.85rem; margin-top: -0.5rem; }
.notice { background: #fff3cd; color: #8a6d00; padding: 0.6rem; border-radius: 6px; font-size: 0.85rem; }
.switch-link { text-align: center; font-size: 0.85rem; margin-top: 1rem; }
</style>
