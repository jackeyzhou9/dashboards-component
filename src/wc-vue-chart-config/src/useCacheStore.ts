import { defineStore } from 'pinia'
import { ref } from 'vue'
export default defineStore('cacheChart', () => {
    const cacheChartObj = ref({})
    return {
        cacheChartObj
    }
})
