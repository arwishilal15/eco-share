import api from './api'

// Semua endpoint di sini diasumsikan sesuai kontrak middleware auth
// yang sudah dibangun pada backend Eco-Share (JWT + role: 'penyewa' | 'pemilik')
export default {
  login(credentials) {
    // credentials: { email, password }
    return api.post('/auth/login', credentials)
  },
  register(payload) {
    // payload: { name, email, password, role }
    return api.post('/auth/register', payload)
  },
  me() {
    return api.get('/auth/me')
  }
}
