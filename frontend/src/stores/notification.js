import { defineStore } from 'pinia'

// Store terpusat untuk semua notifikasi (error / success / info) di seluruh app.
// Ini yang menjamin "keseragaman penanganan error" sesuai requirement soal.
export const useNotificationStore = defineStore('notification', {
  state: () => ({
    items: []
  }),
  actions: {
    push(message, type = 'error', timeout = 4000) {
      const id = Date.now() + Math.random()
      this.items.push({ id, message, type })
      if (timeout) {
        setTimeout(() => this.dismiss(id), timeout)
      }
    },
    error(message) {
      this.push(message, 'error')
    },
    success(message) {
      this.push(message, 'success')
    },
    dismiss(id) {
      this.items = this.items.filter((i) => i.id !== id)
    }
  }
})
