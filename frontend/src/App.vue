<script setup>
import NavBar from '@/components/NavBar.vue'
import NotificationToast from '@/components/NotificationToast.vue'
</script>

<template>
  <NavBar />
  <NotificationToast />
  <main class="app-main">
    <router-view />
  </main>
</template>

<style>
.app-main {
  max-width: 1000px;
  margin: 0 auto;
  padding: 1.25rem;
}
</style>
