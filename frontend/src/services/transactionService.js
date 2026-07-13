import api from './api'

export default {
  // Membuat transaksi peminjaman baru.
  // Backend (service layer) yang bertanggung jawab final terhadap validasi stok,
  // tapi frontend tetap cek availability dulu (fail-fast) sebelum submit.
  create(payload) {
    // payload: { itemId, tanggalPinjam, tanggalKembali, catatan }
    return api.post('/transactions', payload)
  },
  getHistory(params = {}) {
    // Riwayat transaksi sesuai role: penyewa lihat miliknya, pemilik lihat barangnya
    return api.get('/transactions', { params })
  },
  getById(id) {
    return api.get(`/transactions/${id}`)
  },
  updateStatus(id, status) {
    // status: 'approved' | 'rejected' | 'returned' - khusus role 'pemilik'
    return api.patch(`/transactions/${id}/status`, { status })
  }
}
