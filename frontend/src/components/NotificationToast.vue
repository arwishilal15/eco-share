<script setup>
import { useNotificationStore } from '@/stores/notification'

const notif = useNotificationStore()
</script>

<template>
  <div class="toast-container">
    <transition-group name="toast">
      <div
        v-for="item in notif.items"
        :key="item.id"
        class="toast"
        :class="item.type"
      >
        <span>{{ item.message }}</span>
        <button @click="notif.dismiss(item.id)">×</button>
      </div>
    </transition-group>
  </div>
</template>

<style scoped>
.toast-container {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-width: 320px;
  width: calc(100% - 2rem);
}
.toast {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.7rem 0.9rem;
  border-radius: 8px;
  font-size: 0.88rem;
  color: #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}
.toast.error { background: #d64545; }
.toast.success { background: #2e7d4f; }
.toast.info { background: #2b6cb0; }
.toast button {
  background: none;
  border: none;
  color: #fff;
  font-size: 1rem;
  cursor: pointer;
  margin-left: 0.5rem;
}
.toast-enter-active, .toast-leave-active { transition: all 0.25s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(20px); }
</style>
