<script setup>
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

function handleLogout() {
  auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <nav class="navbar" v-if="auth.isAuthenticated">
    <div class="navbar-brand">
      <span class="logo">🌿 Eco-Share</span>
    </div>
    <div class="navbar-links">
      <router-link to="/">Dashboard</router-link>
      <router-link to="/items">Barang</router-link>
      <router-link to="/transactions">Riwayat Transaksi</router-link>
      <router-link v-if="auth.isPemilik" to="/items/new">+ Tambah Barang</router-link>
    </div>
    <div class="navbar-user">
      <span class="user-badge">{{ auth.user?.name }} ({{ auth.role }})</span>
      <button class="btn-logout" @click="handleLogout">Keluar</button>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1.25rem;
  background: #1b5e3a;
  color: #fff;
  gap: 0.75rem;
}
.logo { font-weight: 700; font-size: 1.1rem; }
.navbar-links {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}
.navbar-links a {
  color: #e6f4ea;
  text-decoration: none;
  font-size: 0.92rem;
}
.navbar-links a.router-link-exact-active {
  font-weight: 700;
  border-bottom: 2px solid #ffd166;
}
.navbar-user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.85rem;
}
.btn-logout {
  background: #ffd166;
  color: #1b5e3a;
  border: none;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}
@media (max-width: 640px) {
  .navbar { flex-direction: column; align-items: flex-start; }
}
</style>
