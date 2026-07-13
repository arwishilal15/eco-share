<template>
  <div class="card error-page">
    <h2>🚫 Akses Ditolak</h2>
    <p>Anda tidak memiliki hak akses (role) untuk membuka halaman ini.</p>
    <router-link class="btn btn-primary" to="/">Kembali ke Dashboard</router-link>
  </div>
</template>

<style scoped>
.error-page { text-align: center; max-width: 420px; margin: 2rem auto; }
</style>
