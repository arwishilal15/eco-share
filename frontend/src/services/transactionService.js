import api from './api'

// Backend Eco-Share menyebut ini "rental", endpointnya /api/rentals,
// dan aksesnya beda jalur untuk penyewa vs pemilik (lihat rental.routes.js):
//   POST   /rentals          -> khusus penyewa, buat pengajuan baru
//   GET    /rentals/my       -> khusus penyewa, riwayat miliknya
//   GET    /rentals/owner    -> khusus pemilik, semua pengajuan ke barangnya
//   PATCH  /rentals/:id/status -> khusus pemilik, ubah status
// Status yang valid: 'pending' | 'active' | 'completed' | 'cancelled'
export default {
  create(payload) {
    // payload: { item_id, start_date, end_date, notes }
    return api.post('/rentals', payload)
  },
  getMyRentals() {
    return api.get('/rentals/my')
  },
  getOwnerRentals() {
    return api.get('/rentals/owner')
  },
  updateStatus(id, status) {
    return api.patch(`/rentals/${id}/status`, { status })
  }
}
