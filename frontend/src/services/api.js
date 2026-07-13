import axios from 'axios'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import router from '@/router'

// Instance axios pusat: semua request ke backend Eco-Share lewat sini.
// Ini bagian dari "Reliabilitas" di soal - satu titik penanganan error (unified).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 10000
})

// Interceptor request: sisipkan JWT token dari middleware auth backend
api.interceptors.request.use((config) => {
  const auth = useAuthStore()
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`
  }
  return config
}, (error) => Promise.reject(normalizeError(error)))

// Interceptor response: SEMUA error di-normalisasi jadi 1 bentuk yang seragam,
// biar tiap halaman/komponen tidak perlu re-parsing struktur error API sendiri-sendiri.
api.interceptors.response.use(
  (response) => {
    // Backend Eco-Share selalu membungkus hasil sukses sebagai
    // { success, message, data }. Kita unwrap di sini biar seluruh
    // kode pemanggil (services/views) cukup pakai `data` langsung,
    // tanpa perlu tau soal pembungkus ini di banyak tempat.
    if (response.data && typeof response.data === 'object' && 'data' in response.data) {
      response.data = response.data.data
    }
    return response
  },
  (error) => {
    const normalized = normalizeError(error)

    // Token invalid/expired -> paksa logout & redirect ke login (authorization middleware)
    if (normalized.status === 401) {
      const auth = useAuthStore()
      auth.logout()
      router.push({ name: 'login', query: { expired: '1' } })
    }

    // Role tidak sesuai (mis. penyewa akses endpoint khusus pemilik)
    if (normalized.status === 403) {
      router.push({ name: 'unauthorized' })
    }

    // Tampilkan pesan error secara seragam di seluruh aplikasi
    const notif = useNotificationStore()
    notif.error(normalized.message)

    return Promise.reject(normalized)
  }
)

// Bentuk error yang seragam di seluruh aplikasi
function normalizeError(error) {
  if (error.response) {
    const { status, data } = error.response
    return {
      status,
      message: data?.message || mapStatusToMessage(status),
      details: data?.errors || null,
      isNetworkError: false
    }
  }
  if (error.request) {
    return {
      status: 0,
      message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      details: null,
      isNetworkError: true
    }
  }
  return {
    status: -1,
    message: error.message || 'Terjadi kesalahan tak terduga.',
    details: null,
    isNetworkError: false
  }
}

function mapStatusToMessage(status) {
  const map = {
    400: 'Data yang dikirim tidak valid.',
    401: 'Sesi Anda telah berakhir. Silakan login kembali.',
    403: 'Anda tidak memiliki akses untuk aksi ini.',
    404: 'Data yang diminta tidak ditemukan.',
    409: 'Stok barang tidak tersedia / konflik data.',
    422: 'Validasi data gagal.',
    500: 'Terjadi kesalahan pada server. Coba lagi nanti.'
  }
  return map[status] || 'Terjadi kesalahan. Silakan coba lagi.'
}

export default api
