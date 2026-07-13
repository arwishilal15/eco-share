<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import transactionService from '@/services/transactionService'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const auth = useAuthStore()
const notif = useNotificationStore()

const rentals = ref([])
const loading = ref(true)
const updatingId = ref(null)

// Status persis sesuai enum di model Rental backend
const statusLabel = {
  pending: 'Menunggu Persetujuan',
  active: 'Sedang Berjalan',
  completed: 'Selesai',
  cancelled: 'Dibatalkan'
}

async function fetchHistory() {
  loading.value = true
  try {
    const { data } = auth.isPemilik
      ? await transactionService.getOwnerRentals()
      : await transactionService.getMyRentals()
    rentals.value = data
  } finally {
    loading.value = false
  }
}

async function updateStatus(rental, status) {
  updatingId.value = rental.id
  try {
    await transactionService.updateStatus(rental.id, status)
    notif.success(`Status berhasil diubah menjadi "${statusLabel[status]}".`)
    fetchHistory()
  } catch (e) {
    // unified handler
  } finally {
    updatingId.value = null
  }
}

onMounted(fetchHistory)
</script>

<template>
  <div>
    <h2>Riwayat Transaksi</h2>
    <LoadingSpinner v-if="loading" label="Memuat riwayat transaksi..." />

    <div v-else>
      <div v-if="rentals.length === 0" class="card">Belum ada transaksi.</div>

      <div v-for="rental in rentals" :key="rental.id" class="card trx-card">
        <div class="trx-top">
          <h3>{{ rental.item?.name }}</h3>
          <span class="badge" :class="`badge-${rental.status === 'active' || rental.status === 'completed' ? 'approved' : rental.status === 'cancelled' ? 'rejected' : 'pending'}`">
            {{ statusLabel[rental.status] || rental.status }}
          </span>
        </div>
        <p class="trx-meta">{{ rental.start_date }} &rarr; {{ rental.end_date }} ({{ rental.duration_days }} hari)</p>
        <p class="trx-meta">Total: Rp {{ Number(rental.total_cost).toLocaleString('id-ID') }}</p>
        <p v-if="rental.notes" class="trx-note">Catatan: {{ rental.notes }}</p>
        <p v-if="auth.isPemilik && rental.renter" class="trx-meta">Penyewa: {{ rental.renter.name }}</p>

        <div v-if="auth.isPemilik && rental.status === 'pending'" class="trx-actions">
          <button class="btn btn-primary" :disabled="updatingId === rental.id" @click="updateStatus(rental, 'active')">
            Setujui
          </button>
          <button class="btn btn-danger" :disabled="updatingId === rental.id" @click="updateStatus(rental, 'cancelled')">
            Tolak
          </button>
        </div>

        <div v-if="auth.isPemilik && rental.status === 'active'" class="trx-actions">
          <button class="btn btn-secondary" :disabled="updatingId === rental.id" @click="updateStatus(rental, 'completed')">
            Tandai Selesai
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.trx-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; }
.trx-meta { color: #666; font-size: 0.85rem; margin: 0.2rem 0; }
.trx-note { font-size: 0.85rem; color: #444; }
.trx-actions { display: flex; gap: 0.5rem; margin-top: 0.6rem; flex-wrap: wrap; }
</style>
