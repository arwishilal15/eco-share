import { defineStore } from 'pinia'
import authService from '@/services/authService'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('eco_token') || null,
    user: JSON.parse(localStorage.getItem('eco_user') || 'null')
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    role: (state) => state.user?.role || null,
    isPemilik: (state) => state.user?.role === 'pemilik',
    isPenyewa: (state) => state.user?.role === 'penyewa'
  },

  actions: {
    async login(credentials) {
      const { data } = await authService.login(credentials)
      // Kontrak respons diasumsikan: { token, user: { id, name, email, role } }
      this.setSession(data.token, data.user)
      return data.user
    },

    async register(payload) {
      const { data } = await authService.register(payload)
      this.setSession(data.token, data.user)
      return data.user
    },

    setSession(token, user) {
      this.token = token
      this.user = user
      localStorage.setItem('eco_token', token)
      localStorage.setItem('eco_user', JSON.stringify(user))
    },

    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('eco_token')
      localStorage.removeItem('eco_user')
    }
  }
})
