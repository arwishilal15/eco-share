<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'

const form = ref({ name: '', email: '', password: '', role: 'penyewa' })
const loading = ref(false)

const auth = useAuthStore()
const notif = useNotificationStore()
const router = useRouter()

async function handleSubmit() {
  loading.value = true
  try {
    await auth.register(form.value)
    notif.success('Registrasi berhasil!')
    router.push({ name: 'dashboard' })
  } catch (err) {
    // sudah ditangani unified error handler
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-wrap">
    <div class="card auth-card">
      <h2>Daftar Akun Eco-Share</h2>
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label>Nama Lengkap</label>
          <input v-model="form.name" required placeholder="Nama Anda" />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input v-model="form.email" type="email" required placeholder="nama@email.com" />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input v-model="form.password" type="password" required minlength="6" />
        </div>
        <div class="form-group">
          <label>Daftar sebagai</label>
          <select v-model="form.role">
            <option value="penyewa">Penyewa (meminjam barang)</option>
            <option value="pemilik">Pemilik (menyewakan barang)</option>
          </select>
        </div>
        <button class="btn btn-primary" type="submit" :disabled="loading" style="width:100%">
          {{ loading ? 'Memproses...' : 'Daftar' }}
        </button>
      </form>
      <p class="switch-link">
        Sudah punya akun? <router-link to="/login">Masuk</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
.auth-wrap { display: flex; justify-content: center; padding-top: 2rem; }
.auth-card { width: 100%; max-width: 380px; }
.switch-link { text-align: center; font-size: 0.85rem; margin-top: 1rem; }
</style>
