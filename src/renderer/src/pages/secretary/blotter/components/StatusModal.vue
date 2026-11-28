<template>
    <dialog id="statusModal" class="modal modal-bottom sm:modal-middle">
        <div class="modal-box">
            <h3 class="text-lg font-bold">Set blotter status</h3>
            <p class="pb-4">Provide new status of the case for monitoring.</p>

            <form method="dialog">
                <div class="flex flex-col gap-2 justify-center ">
                    <select class="select w-full" v-model="blotterStatus" v-if="props.blotterType === 'regular blotter'">
                        <option disabled selected value=null>Select status</option>
                        <option value="Settled/ Resolved">Settled/ Resolved</option>
                        <option value="Under Investigation">Under Investigation</option>
                        <option value="Mediation Ongoing">Mediation Ongoing</option>
                        <option value="Referred/ Escalated">Referred/ Escalated</option>
                        <option value="Dismissed/ Withdrawn">Dismissed/ Withdrawn</option>
                    </select>
                </div>
                <div class="modal-action">
                    <button class="btn btn-error rounded-xl">Close</button>
                    <button type="button" :disabled="!blotterStatus" @click="updateStatus"
                        class="btn btn-accent rounded-xl">
                        Set Status
                    </button>
                </div>
            </form>
        </div>
    </dialog>
    <Snackbar ref="snackbar" />
</template>
<script setup>
import { ref } from 'vue'
import Snackbar from '../../../../components/Snackbar.vue'
import { useBlotter } from '../../../../composables/useBlotter'

const { setStatus } = useBlotter()
const snackbar = ref('')
const now = new Date().toISOString().slice(0, 16)
const blotterStatus = ref(null)
const hearing_datetime = ref(null)
const emit = defineEmits(['statusmodal-closed'])
const props = defineProps({
    blotterId: {
        type: [String, Number],
        default: null
    },
    blotterType: {
        type: [String, Number],
        default: ''
    }
})
console.log("Type ", props.blotterType)
const updateStatus = async () => {
    try {
        const response = await setStatus(blotterStatus.value, props.blotterId)
        if (response.success) {
            snackbar.value.showSnackbar(`Status was set to ${blotterStatus.value}`, 'success')
            emit('statusmodal-closed', blotterStatus.value)
            blotterStatus.value = ''
        }
    } catch (error) {
        snackbar.value.showSnackbar('There is an error setting the status.', 'error')
        console.error(error)
    } finally {
        closeModal()
    }
}

function closeModal() {
    document.getElementById('statusModal')?.close()
}


</script>
