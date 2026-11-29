<template>


    <vue-good-table styleClass="vgt-table bordered" :columns="columns" :rows="unit" :fixed-header="true"
        :pagination-options="{ enabled: true, perPage: 10 }" :search-options="{ enabled: true }" class="rounded-lg">
        <template #table-row="props" styleClass="vgt-table bordered">
            <span v-if="props.column.field === 'actions'" class="flex gap-2">
                <IconButton icon="edit" @click="$emit('edit', props.row)" />
                <IconButton icon="trash" @click="$emit('delete', props.row)" />
            </span>
            <span v-else
                v-html="props.column.formatter ? props.column.formatter(props.row[props.column.field], props.row) : props.row[props.column.field]"></span>
        </template>
    </vue-good-table>

</template>

<script setup>
import { computed } from 'vue';
import { VueGoodTable } from 'vue-good-table-next'
import IconButton from '../../../../components/Shared/IconButton.vue'


const props = defineProps({
    unit: { type: Array, required: true }
})

const columns = [
    {
        label: 'ID',
        field: 'barangay_unit_id',
        sortable: true,
        filterOptions: {
            enabled: true,
        }
    },
    {
        label: 'Name',
        field: 'unit_name',
        sortable: true,
        filterOptions: {
            enabled: true,
        }
    },


    { label: 'Actions', field: 'actions' }
]

const rows = computed(() => props.unit || [])

</script>
