<template>
  <dialog id="schedModal" class="modal modal-bottom sm:modal-middle">
    <div class="modal-box">
      <h3 class="text-lg font-bold">Schedule a hearing</h3>
      <p class="pb-4">Provide the exact date and time of hearing.</p>

      <form method="dialog">
        <div class="flex flex-col gap-2 justify-center ">
          <input type="datetime-local" v-model="hearing_datetime" :min="now" class="input  w-full" />
     
          <!-- <input type="time" v-model="hearing_time" class="input  w-full" /> -->
        </div>
        <div class="modal-action">
          <button class="btn btn-error rounded-xl">Close</button>
          <button type="button" :disabled="!hearing_datetime" @click="updateHearingDateTime" class="btn btn-accent rounded-xl">
            Set Date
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

const { setHearingDate, fetchBlotterRegular } = useBlotter()
const snackbar = ref('')
const now = new Date().toISOString().slice(0,16)
const hearing_datetime = ref(null)
const emit = defineEmits(['schedmodal-closed'])
const props = defineProps({
  blotterId: {
    type: [String, Number],
    default: null
  }
})

const updateHearingDateTime = async () => {

  try {

    const response = await setHearingDate(hearing_datetime.value,props.blotterId)
    if (response.success) {
         snackbar.value.showSnackbar('Schedule date of hearing changed.', 'success')
         await fetchBlotterRegular()
         emit('schedmodal-closed', hearing_datetime.value)
         hearing_datetime.value = ''
    }
  } catch (error) {
         snackbar.value.showSnackbar('There is an error changing the hearing schedule.', 'error')
  } finally {
    closeModal()
  }
}

function closeModal() {
  document.getElementById('schedModal')?.close()
}


</script>
