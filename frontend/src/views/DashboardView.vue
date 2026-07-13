<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <div>
    <h2>Selamat datang, {{ auth.user?.name }} 👋</h2>
    <p class="role-desc">
      Anda login sebagai <strong>{{ auth.role }}</strong>.
    </p>

    <div class="grid">
      <div class="card">
        <h3>📦 Barang</h3>
        <p v-if="auth.isPemilik">Kelola barang yang Anda sewakan.</p>
        <p v-else>Cari dan pinjam barang yang tersedia.</p>
        <router-link class="btn btn-primary" to="/items">Lihat Barang</router-link>
      </div>

      <div class="card">
        <h3>🧾 Transaksi</h3>
        <p v-if="auth.isPemilik">Kelola pengajuan peminjaman & riwayat.</p>
        <p v-else>Lihat status pinjaman & riwayat transaksi Anda.</p>
        <router-link class="btn btn-primary" to="/transactions">Lihat Transaksi</router-link>
      </div>

      <div class="card" v-if="auth.isPemilik">
        <h3>➕ Tambah Barang</h3>
        <p>Daftarkan barang baru untuk disewakan.</p>
        <router-link class="btn btn-secondary" to="/items/new">Tambah Barang</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.role-desc { color: #555; margin-bottom: 1.25rem; }
</style>
