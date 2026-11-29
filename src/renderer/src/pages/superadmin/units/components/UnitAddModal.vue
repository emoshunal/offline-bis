<template>
       <dialog ref="modalRef" class="modal">
        <form method="dialog" @submit.prevent="handleSaveUnit">
        
            <div class="modal-box w-96">
                <div class="flex flex-col gap-2">
                      <Alert v-if="message" :message="message" :type="messageType"/>
            <div class="form-control">
                        <label for="" class="label">
                            <span class="label-text">Unit Name</span></label>
                        <input type="text" v-model="unit_name" placeholder="Enter unit name" class="input input-bordered">
                    </div>
                </div>
                <div class="modal-action">
                    <button class="btn btn-accent">Save</button>
                    <button class="btn" type="button"  @click="close()">Close</button>
                </div>
            </div>
        </form>
    </dialog>
</template>
<script setup>
import { ref } from 'vue';
import Alert from '../../../../components/Shared/Alert.vue';
import { useUnit } from '../../../../composables/useUnit';

const { saveUnit } = useUnit();

const props = defineProps({roles: Array});
const emit = defineEmits(["saved"]);

const modalRef = ref(null);
const message = ref('');
const messageType = ref('');
const unit_name = ref('');

const open = () => {
    resetForm();
    modalRef.value?.showModal();
}

const close = () => {
    modalRef.value?.close();
}

const resetForm = () => {
   // message.value = '';
  //  messageType.value = '';
    unit_name.value = '';
}

const handleSaveUnit = async() => {
    try{
        await saveUnit({
        unit_name: unit_name.value

   });
    
        message.value = 'Unit created';
        messageType.value = 'success';
        unit_name.value = '';
        emit('saved');
        resetForm();
     
    }catch(err){
        message.value = err.message || 'An error occurred';
        messageType.value = 'error';
    }
  
}
defineExpose({ open, close });

</script>