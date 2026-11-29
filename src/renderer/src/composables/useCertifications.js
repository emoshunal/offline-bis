import { ref } from "vue";
import { useRouter } from "vue-router";

const certs = ref([]);
export function useCertifications() {
   
    const fetchCerts = async (type = null) => {
        const response = await window.api.getAllCerts(type);
        if (response.success) {
            certs.value = response.certs;
        } else {
            console.error("Failed to fetch certifications: ", response.error);
        }
    };
      
    const saveCertification = async(certification) => {
        const response = await window.api.addCertification(certification);
        if(response.success){
            await fetchCerts();
            console.log("Certification saved successfully");
        }else{
            console.error("Failed to fetch users: ", response.error)
        }
        return response;
    }

    const editCertification = async(certification) => {
        const response = await window.api.editCertification(certification);
        if(response.success) {
            console.log("Certification updated")
        }else{
            console.error("Failed to update", response.error)
        }
    }
    return {
        certs,
        saveCertification,
        fetchCerts,
        editCertification
        
    }
}