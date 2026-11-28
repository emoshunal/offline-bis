import { ref } from 'vue'

const logs = ref([])

export function useLogs() {
    const loadStoredUser = () => {
        const stored = localStorage.getItem('user')
        if (stored) currentUser.value = JSON.parse(stored)
    }

    const fetchLogs = async() => {
        try {
            const response = await window.api.getAllLogs()
            console.log('Fetched logs: ', response)
            if (response.success) {
                logs.value = response.logs
                console.log('Logs updated: ', logs.value)
            } else {
                console.error('Failed to fetch logs: ', response.error)
            }
        } catch (err) {
            console.error('Failed to fetch logs: ', err)
        }
    }

    return {
        logs,
        loadStoredUser,
        fetchLogs
    }
}