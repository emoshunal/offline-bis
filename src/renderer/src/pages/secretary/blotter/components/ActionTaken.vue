<template>
  <dialog id="actionTakenModal" class="modal modal-bottom sm:modal-middle">
    <div class="modal-box">
      <h3 class="text-lg font-bold">Action Taken</h3>
      <p class="pb-4 text-sm">
        Select the action performed regarding this case. Make sure it reflects the actual steps
        taken.
      </p>

      <form method="dialog">
        <div class="flex flex-col gap-2 justify-center">
          <ActionTakenSelect v-model="actionTaken" />
          <!-- <p class="mt-3 text-sm text-muted-foreground">Selected: {{ actionTaken }}</p> -->
          <!-- <input type="time" v-model="hearing_time" class="input  w-full" /> -->
        </div>
        <div class="modal-action">
          <button class="btn btn-error rounded-xl">Close</button>
          <button
            type="button"
            :disabled="!actionTaken"
            @click="addActionTakenFunction"
            class="btn btn-accent rounded-xl"
          >
            {{ editAction ? 'Update action taken' : 'Add action taken' }}
          </button>
        </div>
      </form>
    </div>
  </dialog>
  <Snackbar ref="snackbar" />
</template>
<script setup>
import { ref, watch } from 'vue'
import Snackbar from '../../../../components/Snackbar.vue'
import { useBlotter } from '../../../../composables/useBlotter'
import ActionTakenSelect from '../../../../components/ActionTakenSelect.vue'

const actionTaken = ref('')
const { addActionTaken, updateActionTaken } = useBlotter()
const snackbar = ref('')
const now = new Date().toISOString().slice(0, 16)
const hearing_datetime = ref(null)
const emit = defineEmits(['actiontaken-closed'])


const props = defineProps({
  blotterId: {
    type: [String, Number],
    default: null
  },
  editAction:{
    type: Object,
    default: null
  }
})

watch(
  () => props.editAction,
  (val) => {
    if(val) {
      actionTaken.value = val.description
    }
  },
  {immediate: true}
)

const addActionTakenFunction = async () => {
  try {
    let response

    if(props.editAction){
      response = await updateActionTaken(props.editAction.action_taken_id, actionTaken.value)
    }
    else{
      response = await addActionTaken(actionTaken.value, props.blotterId)
    }

    if (response.success) {
      snackbar.value.showSnackbar(props.editAction ? 'Action taken updated.': 'Action taken recorded','success')
      emit('actiontaken-closed', actionTaken.value)
      actionTaken.value = ''
    }
  } catch (error) {
    snackbar.value.showSnackbar('There is an error recording action taken.', 'error')
    console.error(error)
  } finally {
    closeModal()
  }
}

function closeModal() {
  document.getElementById('actionTakenModal')?.close()
}
</script>
