<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import transactionService from '@/services/transactionService'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const auth = useAuthStore()
const notif = useNotificationStore()

const transactions = ref([])
const loading = ref(true)
const updatingId = ref(null)

const statusLabel = {
  pending: 'Menunggu Persetujuan',
  approved: 'Disetujui',
  rejected: 'Ditolak',
  returned: 'Selesai / Dikembalikan'
}

async function fetchHistory() {
  loading.value = true
  try {
    const { data } = await transactionService.getHistory()
    transactions.value = data.transactions || data
  } finally {
    loading.value = false
  }
}

async function updateStatus(trx, status) {
  updatingId.value = trx.id
  try {
    await transactionService.updateStatus(trx.id, status)
    notif.success(`Transaksi berhasil di-${statusLabel[status].toLowerCase()}.`)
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
      <div v-if="transactions.length === 0" class="card">Belum ada transaksi.</div>

      <div v-for="trx in transactions" :key="trx.id" class="card trx-card">
        <div class="trx-top">
          <h3>{{ trx.item?.nama || trx.namaBarang }}</h3>
          <span class="badge" :class="`badge-${trx.status}`">
            {{ statusLabel[trx.status] || trx.status }}
          </span>
        </div>
        <p class="trx-meta">
          {{ trx.tanggalPinjam }} &rarr; {{ trx.tanggalKembali }}
        </p>
        <p v-if="trx.catatan" class="trx-note">Catatan: {{ trx.catatan }}</p>

        <div v-if="auth.isPemilik && trx.status === 'pending'" class="trx-actions">
          <button
            class="btn btn-primary"
            :disabled="updatingId === trx.id"
            @click="updateStatus(trx, 'approved')"
          >
            Setujui
          </button>
          <button
            class="btn btn-danger"
            :disabled="updatingId === trx.id"
            @click="updateStatus(trx, 'rejected')"
          >
            Tolak
          </button>
        </div>

        <div v-if="auth.isPemilik && trx.status === 'approved'" class="trx-actions">
          <button
            class="btn btn-secondary"
            :disabled="updatingId === trx.id"
            @click="updateStatus(trx, 'returned')"
          >
            Tandai Dikembalikan
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.trx-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; }
.trx-meta { color: #666; font-size: 0.85rem; margin: 0.4rem 0; }
.trx-note { font-size: 0.85rem; color: #444; }
.trx-actions { display: flex; gap: 0.5rem; margin-top: 0.6rem; flex-wrap: wrap; }
</style>
