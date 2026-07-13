<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notification'
import itemService from '@/services/itemService'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const props = defineProps({ id: { type: String, default: null } })
const router = useRouter()
const notif = useNotificationStore()

// Nama field di sini persis sama dengan model Item di backend
const form = ref({ name: '', description: '', category: '', stock: 1, price_per_day: 0 })
const loading = ref(false)
const submitting = ref(false)
const isEdit = !!props.id

async function loadItem() {
  if (!isEdit) return
  loading.value = true
  try {
    const { data } = await itemService.getById(props.id)
    form.value = {
      name: data.name,
      description: data.description || '',
      category: data.category || '',
      stock: data.stock,
      price_per_day: data.price_per_day
    }
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  submitting.value = true
  try {
    if (isEdit) {
      await itemService.update(props.id, form.value)
      notif.success('Barang berhasil diperbarui.')
    } else {
      await itemService.create(form.value)
      notif.success('Barang berhasil ditambahkan.')
    }
    router.push({ name: 'items' })
  } catch (e) {
    // unified handler
  } finally {
    submitting.value = false
  }
}

onMounted(loadItem)
</script>

<template>
  <div class="card form-card">
    <h2>{{ isEdit ? 'Edit Barang' : 'Tambah Barang Baru' }}</h2>
    <LoadingSpinner v-if="loading" />
    <form v-else @submit.prevent="handleSubmit">
      <div class="form-group">
        <label>Nama Barang</label>
        <input v-model="form.name" required />
      </div>
      <div class="form-group">
        <label>Kategori (opsional)</label>
        <input v-model="form.category" placeholder="mis. Perkemahan, Elektronik" />
      </div>
      <div class="form-group">
        <label>Deskripsi</label>
        <textarea v-model="form.description" rows="3"></textarea>
      </div>
      <div class="form-group">
        <label>Stok</label>
        <input type="number" min="0" v-model.number="form.stock" required />
      </div>
      <div class="form-group">
        <label>Harga Sewa (per hari)</label>
        <input type="number" min="0" v-model.number="form.price_per_day" required />
      </div>
      <div class="modal-actions">
        <router-link class="btn btn-secondary" to="/items">Batal</router-link>
        <button class="btn btn-primary" type="submit" :disabled="submitting">
          {{ submitting ? 'Menyimpan...' : 'Simpan' }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.form-card { max-width: 480px; }
.modal-actions { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
</style>
