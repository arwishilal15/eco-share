<template>
  <div class="card error-page">
    <h2>404</h2>
    <p>Halaman yang Anda cari tidak ditemukan.</p>
    <router-link class="btn btn-primary" to="/">Kembali ke Dashboard</router-link>
  </div>
</template>

<style scoped>
.error-page { text-align: center; max-width: 420px; margin: 2rem auto; }
</style>
