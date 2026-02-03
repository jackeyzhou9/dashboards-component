import mqtt from 'mqtt'
// 正式环境 A: const mqttHost = `wss://websocket.cloud-building.com`;
// 沙盒环境 B: const mqttHost = `wss://websocket-sandbox.cloud-building.com`;
// 本地环境 C: const mqttHost = `ws://localhost:1883`;

// console.log('host:', location.host)
// 后台本地 - localhost:4321 -- C
// dev - localhost:3002 -- B
// dev:localhost - localhost:3003 -- C
// 沙盒: cbosv3-sandbox.cloud-building.com -- B
// 正式: cbosv3.cloud-building.com -- A
const locationHostMap: { [x: string]: string } = {
    'saas.cloud-building.com': 'wss://websocket.cloud-building.com',
    'saas-sandbox.cloud-building.com': 'wss://websocket-sandbox.cloud-building.com',
    'saas-office.cloud-building.com': 'wss://websocket-office.cloud-building.com',
    localhost: 'wss://websocket-sandbox.cloud-building.com'
}
const mqttOptions: any = {
    keepalive: 60,
    protocolId: 'MQTT',
    protocolVersion: 4,
    clean: true,
    reconnectPeriod: 1000,
    connectTimeout: 30 * 1000,
    username: 'fusquare-websocket',
    password: 'D6Ea_133c_gecB7'
}
class wcVueMqtt extends HTMLElement {
    static observedAttributes = ['deviceList']
    objectId: string = ''
    deviceList: string[] = []
    constructor() {
        // 必须首先调用 super 方法
        super()
    }
    mqttClient: any
    handleMqttMessage(topic: string, payloadBuf: Uint8Array) {
        const payloadStr = new TextDecoder().decode(payloadBuf)
        const payloadData = JSON.parse(payloadStr)
        const objectId = this.objectId
        const event = new CustomEvent('onHandleMqttMessage', {
            detail: { topic, payloadData, objectId }
        })
        this.dispatchEvent(event)
    }
    //自定义元素添加至页面。
    connectedCallback() {
        this.deviceList = JSON.parse(this.getAttribute('deviceList') || '[]')
        this.objectId = this.getAttribute('objectId') || ''
        const shadow = this.attachShadow({ mode: 'open' })
        const wrapper = document.createElement('div')
        wrapper.setAttribute('class', 'wrapper')
        shadow.appendChild(wrapper)
        const host = locationHostMap[location.hostname]
        this.mqttClient = mqtt.connect(host, mqttOptions)
        this.mqttClient
            .on('message', (topic: string, payloadBuf: Uint8Array) => {
                this.handleMqttMessage(topic, payloadBuf)
            })
            .on('connect', () => {
                // console.log('mqtt connect success')
                for (let i = 0, len = this.deviceList.length; i < len; i++) {
                    const deviceId = this.deviceList[i]
                    this.mqttClient.subscribe(`app/${deviceId}/sta`)
                }
                const event = new CustomEvent('onHandleMqttMessage', {
                    detail: 'mqtt connect success'
                })
                this.dispatchEvent(event)
            })
            .on('error', (err: any) => {
                console.log(`mqtt error: ${err}`)
            })
            .on('close', () => {
                // console.log('mqtt close')
            })
            .on('reconnect', () => {
                // console.log('mqtt reconnect')
            })
            .on('offline', () => {
                // console.log('mqtt offline')
            })
            .on('end', () => {
                // console.log('mqtt end')
            })
            .on('disconnect', () => {
                // console.log('mqtt disconnect')
            })
    }
    //自定义元素从页面中移除。
    disconnectedCallback() {
        this.mqttClient.end()
    }
    //自定义元素移动至新页面。
    adoptedCallback() {
        this.mqttClient.reconnect()
    }
    //属性更新事件
    attributeChangedCallback(name, oldValue, newValue) {
        this.deviceList = JSON.parse(this.getAttribute('deviceList') || '[]')
        this.mqttClient.reconnect()
    }
}

customElements.define('wc-vue-mqtt', wcVueMqtt)
