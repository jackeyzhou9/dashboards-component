import mqtt from 'mqtt'
import { ref, onMounted, onUnmounted, watch, ComputedRef } from 'vue'

const SAAS_MQTT_URL = import.meta.env.SAAS_MQTT_URL

// 初始化 MQTT
export function useMQTT(options?: {
    // 收到消息的回调
    onMessage: (topic: string, message: any) => void
    useDeviceList?: ComputedRef<string[]>
}) {
    const mqttClient = ref<mqtt.MqttClient | null>(null)
    let mqttPromise: Promise<mqtt.MqttClient> | null = null
    const mqttCountMap: Record<string, number> = {}

    function formatTopic(topic: string) {
        return `app/${topic}/sta`
    }
    function getTopic(topic: string) {
        return topic.replace('app/', '').replace('/sta', '')
    }
    // 初始化 mqtt
    function initMQTT() {
        if (mqttPromise) return mqttPromise
        mqttPromise = new Promise<mqtt.MqttClient>(resolve => {
            const mqttHost = SAAS_MQTT_URL || 'wss://websocket-sandbox.cloud-building.com'
            // 初始化 mqtt
            const client = mqtt.connect(mqttHost, {
                keepalive: 60,
                protocolId: 'MQTT',
                protocolVersion: 4,
                clean: true,
                reconnectPeriod: 1000,
                connectTimeout: 30 * 1000,
                username: 'fusquare-websocket',
                password: 'D6Ea_133c_gecB7'
            })
            // 连接 mqtt
            client.on('connect', () => {
                mqttClient.value = client
                resolve(client)
            })
            // 收到对应的消息
            client.on('message', (_topic, message) => {
                const topic = getTopic(_topic.toString())
                const msg = message.toString()
                let res = {}
                try {
                    res = JSON.parse(msg)
                } catch (e) {
                    console.error(e)
                    res = {}
                }
                options?.onMessage(topic, res)
            })
        })
        return mqttPromise
    }
    // 订阅消息
    async function subscribe(topic: string | string[]) {
        await initMQTT()
        const topicArr = Array.isArray(topic) ? topic : [topic]
        for (let i = 0; i < topicArr.length; i++) {
            const topic = topicArr[i]
            if (!topic) continue
            if (!mqttCountMap[topic]) {
                mqttCountMap[topic] = 0
            }
            mqttCountMap[topic]++
            if (mqttCountMap[topic] > 1) continue
            mqttClient.value?.subscribe(formatTopic(topic))
        }
        // console.log('subscribe', mqttCountMap)
    }
    // 取消订阅
    function unsubscribe(topic: string | string[]) {
        const topicArr = Array.isArray(topic) ? topic : [topic]
        for (let i = 0; i < topicArr.length; i++) {
            const topic = topicArr[i]
            if (!topic) continue
            mqttCountMap[topic]--
            if (mqttCountMap[topic] > 0) continue
            mqttClient.value?.unsubscribe(formatTopic(topic))
        }
        // console.log('unsubscribe', mqttCountMap)
    }

    onMounted(() => {
        initMQTT()
    })
    onUnmounted(() => {
        mqttClient.value?.end(true)
        mqttClient.value = null
        mqttPromise = null
    })

    if (options?.useDeviceList?.value) {
        watch(
            () => options.useDeviceList?.value,
            (newVal, oldVal) => {
                const list = newVal || []
                for (let i = 0; i < list?.length; i++) {
                    // 如果是新增的设备，订阅
                    if (list[i] && !oldVal?.includes(list[i])) {
                        subscribe(list[i])
                    }
                }
                if (!oldVal) return
                for (let i = 0; i < oldVal.length; i++) {
                    // 如果是取消的设备，取消订阅
                    if (oldVal[i] && !newVal?.includes(newVal[i])) {
                        unsubscribe(oldVal[i])
                    }
                }
            },
            { immediate: true, deep: true }
        )
    }

    return { subscribe, unsubscribe }
}
