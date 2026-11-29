<template>
  <div class="min-h-screen bg-base-200">
    <AdminHeader />
    <main class="max-w-6xl mx-auto p-6">
      <div class="card bg-base-100 shadow-sm">
        <div class="card-body">
          <div class="flex items-center justify-between mb-2">
            <div>
              <h1 class="text-xl font-black">User Management</h1>
              <p class="text-sm text-muted-foreground">Create accounts, change roles, reset passwords, and lock access.</p>
            </div>
            <IconButton icon="plus" @click="openAddModal" />
          </div>
          <UserTable :users="users" @edit="openUpdateModal" @delete="deleteUser" @lock="onToggleLock" />
        </div>
      </div>
    </main>
  </div>
  <UserAddModal ref="modalRef" @saved="fetchUsers" />

  <UserUpdateModal ref="updateModalRef" @saved="fetchUsers" />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUsers } from '../../../composables/useUsers'
import IconButton from '../../../components/Shared/IconButton.vue'
import UserTable from './components/UserTable.vue'
import UserAddModal from './components/UserAddModal.vue'
import UserUpdateModal from './components/UserUpdateModal.vue'
import AdminHeader from '../../../components/AdminHeader.vue'


const { users, fetchUsers, deleteUser, toggleUserStatus } = useUsers()

const onToggleLock = async (user) => {
  const action = user.status === 1 ? 'Lock' : 'Unlock'
  if (!confirm(`${action} account "${user.username}"?`)) return
  try {
    await toggleUserStatus(user.user_id)
  } catch (err) {
    alert(err.message)
  }
}
const modalRef = ref(null)
const updateModalRef = ref(null)


const openAddModal = () => {
  modalRef.value?.open()
}

const openUpdateModal = (user) => {
  updateModalRef.value?.open(user)
}

onMounted(async () => {
  await fetchUsers()
})
</script>
