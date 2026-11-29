<template>
    <div class="min-h-screen bg-base-200">
        <AdminHeader />
        <main class="max-w-4xl mx-auto p-6">
            <div class="card bg-base-100 shadow-sm">
                <div class="card-body">
                    <div class="flex items-center justify-between mb-2">
                        <div>
                            <h1 class="text-xl font-black">Unit Management</h1>
                            <p class="text-sm text-muted-foreground">Barangay units and offices.</p>
                        </div>
                        <IconButton icon="plus" @click="openAddModal"/>
                    </div>
                    <UnitTable :unit="unit" @edit="openUpdateModal" @delete="onDeleteUnit"/>
                </div>
            </div>
        </main>
    </div>
    <UnitAddModal
    ref="modalRef"
    @saved="fetchUnit"
    />
    
    <UnitUpdateModal
    ref="updateModalRef"
    @saved="fetchUnit"
    />
 
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUnit } from '../../../composables/useUnit'
import IconButton from '../../../components/Shared/IconButton.vue'
import UnitTable from './components/UnitTable.vue'
import UnitAddModal from './components/UnitAddModal.vue'
import UnitUpdateModal from './components/UnitUpdateModal.vue'
import AdminHeader from '../../../components/AdminHeader.vue'

//const { unit, fetchUnit, updateUnit, deleteUnit } = useUnit();
const { unit, fetchUnit, deleteUnit } = useUnit()

const onDeleteUnit = async (row) => {
    if (!confirm(`Delete unit "${row.unit_name}"?`)) return
    try {
        await deleteUnit(row.barangay_unit_id)
    } catch (err) {
        alert(err.message)
    }
}
const modalRef = ref(null);
const updateModalRef = ref(null);

const openAddModal = () => {
    modalRef.value?.open();
};

const openUpdateModal = (unit) => {
    updateModalRef.value?.open(unit);
};

onMounted(async() => {
   await fetchUnit();
});


</script>