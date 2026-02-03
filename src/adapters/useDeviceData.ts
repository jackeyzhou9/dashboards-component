/**
 * useDeviceData hook stub
 */
import { ref } from 'vue'

export function useDeviceData() {
    const devices = ref<any[]>([])
    const loading = ref(false)
    
    async function loadDevices() {
        loading.value = true
        // stub implementation
        devices.value = []
        loading.value = false
    }
    
    return {
        devices,
        loading,
        loadDevices
    }
}

export default useDeviceData
