import { ref } from "vue";
import { useRouter } from "vue-router";

const unit = ref([])
const currentUser = ref(null);


export function useUnit() {

    const router = useRouter();
    const loadStoredUser = () => {
        const stored = localStorage.getItem("user");
        if (stored) currentUser.value = JSON.parse(stored);
      };
    const fetchUnit = async () => {
        const response = await window.api.getUnit();
        if (response.success) {
            unit.value = response.unit;
          //  console.log(response.unit)
        } else {
            console.error("Failed to fetch unit: ", response.error);
        }
    }

    const saveUnit = async (unit) => {
        const response = await window.api.addUnit(unit);
        if (response.success) {
            await fetchUnit(); // Refresh the user list
        } else {
            throw new Error(response.error || "Failed to add unit");
        }
    }

    const updateUnit = async (unit) => {
        const response = await window.api.updateUnit(unit);
        if (response.success) {
            await fetchUnit(); // Refresh the user list
        } else {
            throw new Error(response.error || "Failed to update unit");
        }
    }

    const deleteUnit = async (unit_id) => {
        const response = await window.api.deleteUnit(unit_id);
        if (response.success) {
            await fetchUnit(); // Refresh the user list
        } else {
            throw new Error(response.error || "Failed to delete unit");
        }
    }
    const logout = () => {
        localStorage.removeItem("user");
        router.push("/login");
    };
    
    return {
        unit,
        currentUser,
        fetchUnit,
        saveUnit,
        updateUnit,
        deleteUnit,
        logout,
        loadStoredUser
    }
}