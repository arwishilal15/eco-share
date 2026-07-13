<template>
  <div class="spinner-wrap">
    <div class="spinner"></div>
    <span v-if="label">{{ label }}</span>
  </div>
</template>

<script setup>
defineProps({ label: { type: String, default: 'Memuat...' } })
</script>

<style scoped>
.spinner-wrap {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #555;
  font-size: 0.9rem;
  padding: 1rem 0;
}
.spinner {
  width: 18px;
  height: 18px;
  border: 3px solid #cfe8d8;
  border-top-color: #1b5e3a;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
