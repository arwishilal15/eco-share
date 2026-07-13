import api from './api'

export default {
  getAll(params = {}) {
    return api.get('/items', { params })
  },
  getById(id) {
    return api.get(`/items/${id}`)
  },
  create(payload) {
    // khusus role 'pemilik'
    return api.post('/items', payload)
  },
  update(id, payload) {
    return api.put(`/items/${id}`, payload)
  },
  remove(id) {
    return api.delete(`/items/${id}`)
  },
  checkAvailability(id) {
    // Endpoint yang memvalidasi ketersediaan stok secara real-time
    // sebelum transaksi peminjaman dibuat
    return api.get(`/items/${id}/availability`)
  }
}
