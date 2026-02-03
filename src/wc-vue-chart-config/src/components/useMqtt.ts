import mqtt from 'mqtt'
import { v4 as uuidV4 } from 'uuid'

// MQTT 服务器地址
const MQTT_URL = import.meta.env.SAAS_MQTT_URL

// 单例客户端
let mqttClient: mqtt.MqttClient | null = null

// topic -> objectId[]
const topicObjectMap: Record<string, Set<string>> = {}

// objectId -> 回调
const objectCallbackMap: Record<string, (data: any, objectId?: string, topic?: string) => void> = {}

// topic -> 最新消息
const topicDataCache: Record<string, any> = {}

// 初始化并获取 MQTT 客户端
async function getClient() {
    if (mqttClient) return mqttClient
    mqttClient = mqtt.connect(MQTT_URL, {
        keepalive: 30,
        protocolId: 'MQTT',
        protocolVersion: 4,
        clean: true,
        reconnectPeriod: 1000,
        connectTimeout: 30 * 1000,
        username: 'fusquare-websocket',
        password: 'D6Ea_133c_gecB7',
        clientId: `Saas-table-${uuidV4()}`
    })

    await new Promise<void>((resolve, reject) => {
        mqttClient!.on('connect', () => resolve())
        mqttClient!.on('error', err => reject(err))
    })

    mqttClient.on('message', (topic, message) => {
        const msgStr = message.toString()
        let data: any = {}
        try {
            data = JSON.parse(msgStr)
        } catch {
            data = {}
        }
        topicDataCache[topic] = data
        // 通知所有订阅该 topic 的 object
        const objectIds = topicObjectMap[topic]
        if (objectIds) {
            objectIds.forEach(objectId => {
                const cb = objectCallbackMap[objectId]

                if (cb) cb(data, objectId, getTopic(topic))
            })
        }
    })

    return mqttClient
}

// 订阅
export async function subscribeMqtt(
    topicId: string,
    objectId: string,
    callback: (data: any, objectId?: string, topic?: string) => void,
    isDataCenter?: boolean
) {
    const topic = formatTopic(topicId, isDataCenter)
    const client = await getClient()
    // 注册 objectId 的回调
    objectCallbackMap[objectId] = callback
    // 维护 topic-objectId 映射
    if (!topicObjectMap[topic]) topicObjectMap[topic] = new Set()
    const isFirst = topicObjectMap[topic].size === 0
    topicObjectMap[topic].add(objectId)
    // 首次订阅该 topic 时，真正向服务器订阅
    if (isFirst) {
        client.subscribe(topic)
    }
    // 如果有缓存数据，立即推送一次
    if (topicDataCache[topic]) {
        callback(topicDataCache[topic], objectId, getTopic(topic))
    }
}

// 取消订阅
export async function unsubscribeMqtt(topic: string, objectId: string) {
    const client = await getClient()
    if (topicObjectMap[topic]) {
        topicObjectMap[topic].delete(objectId)
        if (topicObjectMap[topic].size === 0) {
            // 没有 object 订阅该 topic，取消订阅
            client.unsubscribe(topic)
            delete topicObjectMap[topic]
        }
    }
    delete objectCallbackMap[objectId]
}

// 查询某 topic 下有哪些 objectId
export function getObjectsByTopic(topic: string): string[] {
    return topicObjectMap[topic] ? Array.from(topicObjectMap[topic]) : []
}

// 查询某 objectId 订阅了哪些 topic
export function getTopicsByObject(objectId: string): string[] {
    return Object.keys(topicObjectMap).filter(topic => topicObjectMap[topic].has(objectId))
}

/**
 * 格式化订阅主题
 * @param topic {string}
 * @returns {string}
 */
function formatTopic(topic: string, isDataCenter?: boolean): string {
    return isDataCenter
        ? `app/saas/org/${localStorage.getItem('organizeId')}/data-center/${topic}`
        : `app/${topic}/sta`
}

/**
 * 解析订阅主题
 * @param topic {string}
 * @returns {string}
 */
function getTopic(topic: string): string {
    return topic
        .replace('app/', '')
        .replace('/sta', '')
        .replace(`app/saas/org/${localStorage.getItem('organizeId')}/data-center/`, '')
}

/**
 * 取消 objectId 订阅的所有 topic
 */
export async function unsubscribeAllByObjectId(objectId: string) {
    const client = await getClient()
    // 找到所有该 objectId 订阅的 topic
    const topics = Object.keys(topicObjectMap).filter(topic => topicObjectMap[topic].has(objectId))
    for (const topic of topics) {
        topicObjectMap[topic].delete(objectId)
        if (topicObjectMap[topic].size === 0) {
            // 没有 object 订阅该 topic，取消订阅
            client.unsubscribe(topic)
            delete topicObjectMap[topic]
        }
    }
    delete objectCallbackMap[objectId]
}
// 清空所有订阅
export async function unsubscribeAll() {
    const client = await getClient()
    Object.keys(topicObjectMap).forEach(k => {
        client.unsubscribe(k)
        delete topicObjectMap[k]
    })
    Object.keys(objectCallbackMap).forEach(k => {
        delete objectCallbackMap[k]
    })
}
