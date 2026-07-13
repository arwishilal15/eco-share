import api from './api'

// Field & endpoint di sini disesuaikan persis dengan backend Eco-Share:
// Item model: { name, description, category, price_per_day, stock, status, owner_id }
export default {
  getAll(params = {}) {
    // GET /api/items -> publik, hanya barang berstatus 'available'
    return api.get('/items', { params })
  },
  getById(id) {
    // GET /api/items/:id -> publik, dipakai juga untuk cek stok terbaru
    return api.get(`/items/${id}`)
  },
  getMyItems() {
    // GET /api/items/my/list -> khusus pemilik, termasuk barang yang stoknya habis
    return api.get('/items/my/list')
  },
  create(payload) {
    // payload: { name, description, category, price_per_day, stock }
    return api.post('/items', payload)
  },
  update(id, payload) {
    return api.put(`/items/${id}`, payload)
  },
  remove(id) {
    return api.delete(`/items/${id}`)
  }
}
