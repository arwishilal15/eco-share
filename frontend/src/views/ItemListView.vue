<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import itemService from '@/services/itemService'
import transactionService from '@/services/transactionService'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const auth = useAuthStore()
const notif = useNotificationStore()

const items = ref([])
const loading = ref(true)
const search = ref('')

const showModal = ref(false)
const selectedItem = ref(null)
const checkingStock = ref(false)
const submitting = ref(false)
const rentForm = ref({ tanggalPinjam: '', tanggalKembali: '', catatan: '' })

async function fetchItems() {
  loading.value = true
  try {
    const { data } = await itemService.getAll({ q: search.value })
    items.value = data.items || data // fleksibel terhadap bentuk response API
  } finally {
    loading.value = false
  }
}

async function openRentModal(item) {
  selectedItem.value = item
  showModal.value = true
  rentForm.value = { tanggalPinjam: '', tanggalKembali: '', catatan: '' }

  // Pengecekan ketersediaan stok secara otomatis sebelum user mengisi form
  checkingStock.value = true
  try {
    const { data } = await itemService.checkAvailability(item.id)
    selectedItem.value = { ...item, stokTersedia: data.stokTersedia ?? data.available }
  } catch (e) {
    // biarkan unified handler yang menampilkan errornya
  } finally {
    checkingStock.value = false
  }
}

function closeModal() {
  showModal.value = false
  selectedItem.value = null
}

async function submitRent() {
  if (!selectedItem.value?.stokTersedia) {
    notif.error('Stok barang tidak tersedia saat ini.')
    return
  }
  submitting.value = true
  try {
    await transactionService.create({
      itemId: selectedItem.value.id,
      tanggalPinjam: rentForm.value.tanggalPinjam,
      tanggalKembali: rentForm.value.tanggalKembali,
      catatan: rentForm.value.catatan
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
  if (!confirm(`Hapus barang "${item.nama}"?`)) return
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
      <h2>Daftar Barang</h2>
      <input
        v-model="search"
        @keyup.enter="fetchItems"
        placeholder="Cari barang..."
        class="search-input"
      />
    </div>

    <LoadingSpinner v-if="loading" label="Memuat daftar barang..." />

    <div v-else class="grid">
      <div v-for="item in items" :key="item.id" class="card item-card">
        <h3>{{ item.nama }}</h3>
        <p class="desc">{{ item.deskripsi }}</p>
        <span
          class="badge"
          :class="item.stok > 0 ? 'badge-available' : 'badge-unavailable'"
        >
          {{ item.stok > 0 ? `Tersedia (${item.stok})` : 'Stok Habis' }}
        </span>

        <div class="item-actions">
          <button
            v-if="auth.isPenyewa"
            class="btn btn-primary"
            :disabled="item.stok <= 0"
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
        <h3>Pinjam: {{ selectedItem?.nama }}</h3>

        <LoadingSpinner v-if="checkingStock" label="Mengecek ketersediaan stok..." />
        <template v-else>
          <span
            class="badge"
            :class="selectedItem?.stokTersedia ? 'badge-available' : 'badge-unavailable'"
          >
            {{ selectedItem?.stokTersedia ? 'Stok tersedia' : 'Stok tidak tersedia' }}
          </span>

          <form @submit.prevent="submitRent" style="margin-top:1rem">
            <div class="form-group">
              <label>Tanggal Pinjam</label>
              <input type="date" v-model="rentForm.tanggalPinjam" required />
            </div>
            <div class="form-group">
              <label>Tanggal Kembali</label>
              <input type="date" v-model="rentForm.tanggalKembali" required />
            </div>
            <div class="form-group">
              <label>Catatan (opsional)</label>
              <textarea v-model="rentForm.catatan" rows="2"></textarea>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
              <button
                type="submit"
                class="btn btn-primary"
                :disabled="submitting || !selectedItem?.stokTersedia"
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
.search-input {
  padding: 0.5rem 0.75rem;
  border: 1px solid #d0d7de;
  border-radius: 6px;
  min-width: 200px;
}
.item-card .desc { color: #666; font-size: 0.85rem; min-height: 2.5em; }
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
