import {ref} from 'vue'

const remarks = ref([]);

export function useRemarks () {
    
    const fetchRemarks = async (residentId) => {
        const response = await window.api.getRemarks(residentId);
        if (response.success) {
            remarks.value = response.remarks;
        } else {
            console.error("Failed to fetch remarks: ", residentId);
        }
    };
    return {
        remarks,
        fetchRemarks,
     
    }
}