<script setup>
import { ref, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import itemService from '@/services/itemService'
import transactionService from '@/services/transactionService'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const auth = useAuthStore()
const notif = useNotificationStore()

const items = ref([])
const loading = ref(true)

const showModal = ref(false)
const selectedItem = ref(null)
const refreshingStock = ref(false)
const submitting = ref(false)
const rentForm = ref({ start_date: '', end_date: '', notes: '' })

async function fetchItems() {
  loading.value = true
  try {
    if (auth.isPemilik) {
      // Pemilik lihat SEMUA barang miliknya (termasuk yang stoknya habis)
      const { data } = await itemService.getMyItems()
      items.value = data
    } else {
      // Penyewa lihat barang yang tersedia (publik)
      const { data } = await itemService.getAll()
      items.value = data
    }
  } finally {
    loading.value = false
  }
}

async function openRentModal(item) {
  selectedItem.value = item
  showModal.value = true
  rentForm.value = { start_date: '', end_date: '', notes: '' }

  // Ambil ulang data barang terbaru (cek stok real-time) sebelum form diisi
  refreshingStock.value = true
  try {
    const { data } = await itemService.getById(item.id)
    selectedItem.value = data
  } catch (e) {
    // unified handler
  } finally {
    refreshingStock.value = false
  }
}

function closeModal() {
  showModal.value = false
  selectedItem.value = null
}

async function submitRent() {
  if (!selectedItem.value?.stock || selectedItem.value.stock <= 0) {
    notif.error('Stok barang tidak tersedia saat ini.')
    return
  }
  submitting.value = true
  try {
    await transactionService.create({
      item_id: selectedItem.value.id,
      start_date: rentForm.value.start_date,
      end_date: rentForm.value.end_date,
      notes: rentForm.value.notes
    })
    notif.success('Pengajuan peminjaman berhasil dikirim!')
    closeModal()
    fetchItems()
  } catch (e) {
    // unified handler
  } finally {
    submitting.value = false
  }
}

async function deleteItem(item) {
  if (!confirm(`Hapus barang "${item.name}"?`)) return
  try {
    await itemService.remove(item.id)
    notif.success('Barang berhasil dihapus.')
    fetchItems()
  } catch (e) {
    // unified handler
  }
}

onMounted(fetchItems)
</script>

<template>
  <div>
    <div class="header-row">
      <h2>{{ auth.isPemilik ? 'Barang Saya' : 'Daftar Barang Tersedia' }}</h2>
    </div>

    <LoadingSpinner v-if="loading" label="Memuat daftar barang..." />

    <div v-else class="grid">
      <div v-for="item in items" :key="item.id" class="card item-card">
        <h3>{{ item.name }}</h3>
        <p v-if="item.category" class="category">{{ item.category }}</p>
        <p class="desc">{{ item.description }}</p>
        <p class="price">Rp {{ Number(item.price_per_day).toLocaleString('id-ID') }} / hari</p>
        <span
          class="badge"
          :class="item.stock > 0 ? 'badge-available' : 'badge-unavailable'"
        >
          {{ item.stock > 0 ? `Tersedia (${item.stock})` : 'Stok Habis' }}
        </span>

        <div class="item-actions">
          <button
            v-if="auth.isPenyewa"
            class="btn btn-primary"
            :disabled="item.stock <= 0"
            @click="openRentModal(item)"
          >
            Pinjam
          </button>
          <template v-if="auth.isPemilik">
            <router-link class="btn btn-secondary" :to="{ name: 'item-edit', params: { id: item.id } }">
              Edit
            </router-link>
            <button class="btn btn-danger" @click="deleteItem(item)">Hapus</button>
          </template>
        </div>
      </div>

      <p v-if="items.length === 0">Belum ada barang.</p>
    </div>

    <!-- Modal Peminjaman -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="card modal-box">
        <h3>Pinjam: {{ selectedItem?.name }}</h3>

        <LoadingSpinner v-if="refreshingStock" label="Mengecek ketersediaan stok..." />
        <template v-else>
          <span
            class="badge"
            :class="selectedItem?.stock > 0 ? 'badge-available' : 'badge-unavailable'"
          >
            {{ selectedItem?.stock > 0 ? `Stok tersedia (${selectedItem.stock})` : 'Stok tidak tersedia' }}
          </span>

          <form @submit.prevent="submitRent" style="margin-top:1rem">
            <div class="form-group">
              <label>Tanggal Mulai</label>
              <input type="date" v-model="rentForm.start_date" required />
            </div>
            <div class="form-group">
              <label>Tanggal Selesai</label>
              <input type="date" v-model="rentForm.end_date" required />
            </div>
            <div class="form-group">
              <label>Catatan (opsional)</label>
              <textarea v-model="rentForm.notes" rows="2"></textarea>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
              <button
                type="submit"
                class="btn btn-primary"
                :disabled="submitting || !selectedItem?.stock || selectedItem.stock <= 0"
              >
                {{ submitting ? 'Mengirim...' : 'Ajukan Peminjaman' }}
              </button>
            </div>
          </form>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1rem;
}
.item-card .category { color: #1b5e3a; font-size: 0.78rem; font-weight: 600; margin: 0.1rem 0; }
.item-card .desc { color: #666; font-size: 0.85rem; min-height: 2.5em; }
.item-card .price { font-weight: 700; font-size: 0.9rem; margin: 0.3rem 0; }
.item-actions { display: flex; gap: 0.5rem; margin-top: 0.75rem; flex-wrap: wrap; }
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
  z-index: 100;
}
.modal-box { width: 100%; max-width: 420px; }
.modal-actions { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
</style>
