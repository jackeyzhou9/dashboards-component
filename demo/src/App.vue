<template>
    <div class="demo-app">
        <header class="demo-header">
            <h1>📊 Dashboard 组件库 Demo</h1>
            <p>这是一个独立的 Dashboard 包演示</p>
        </header>
        
        <main class="demo-main">
            <div class="demo-toolbar">
                <button @click="loadDashboard" :disabled="loading">
                    {{ loading ? '加载中...' : '🔄 加载仪表盘' }}
                </button>
                <span v-if="dashboardStore.baseInfo?.name" class="dashboard-name">
                    当前: {{ dashboardStore.baseInfo.name }}
                </span>
            </div>
            
            <div class="demo-content">
                <Dashboard 
                    :currentDashboardId="currentId"
                    :responsive="true"
                >
                    <template #panel="{ item, zoom }">
                        <div class="demo-panel" :style="{ transform: `scale(${zoom})`, transformOrigin: '0 0' }">
                            <div class="panel-chart">
                                <div class="chart-icon">📈</div>
                                <div class="chart-title">{{ item?.baseInfo?.name || '未命名' }}</div>
                                <div class="chart-desc">{{ item?.baseInfo?.describe || '-' }}</div>
                                <div class="chart-type">类型: {{ item?.type || 'unknown' }}</div>
                            </div>
                        </div>
                    </template>
                    
                    <template #empty>
                        <div class="demo-empty">
                            <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect x="10" y="16" width="60" height="48" rx="4" stroke="#ccc" stroke-width="2"/>
                                <line x1="10" y1="30" x2="70" y2="30" stroke="#ccc" stroke-width="2"/>
                                <circle cx="18" cy="23" r="3" fill="#ccc"/>
                                <circle cx="26" cy="23" r="3" fill="#ccc"/>
                                <circle cx="34" cy="23" r="3" fill="#ccc"/>
                            </svg>
                            <p>点击上方按钮加载仪表盘数据</p>
                        </div>
                    </template>
                </Dashboard>
            </div>
        </main>

        <footer class="demo-footer">
            <p>
                面板数量: {{ dashboardStore.panelConfigList?.length || 0 }} | 
                尺寸: {{ dashboardStore.sizeInfo?.width || '-' }} x {{ dashboardStore.sizeInfo?.height || '-' }}
            </p>
        </footer>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Dashboard, useDashboardStore } from '@com-project/dashboard'

const dashboardStore = useDashboardStore()
const currentId = ref<number | null>(null)
const loading = ref(false)

async function loadDashboard() {
    loading.value = true
    try {
        currentId.value = 1
        await dashboardStore.refreshDashboardsData(currentId.value)
        console.log('✅ 仪表盘加载成功:', dashboardStore.baseInfo?.name)
    } catch (error) {
        console.error('❌ 加载失败:', error)
    } finally {
        loading.value = false
    }
}
</script>

<style>
.demo-app {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.demo-header {
    padding: 20px 24px;
    color: white;
    text-align: center;
}

.demo-header h1 {
    margin: 0 0 8px 0;
    font-size: 24px;
    font-weight: 600;
}

.demo-header p {
    margin: 0;
    opacity: 0.9;
    font-size: 14px;
}

.demo-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 0 24px 24px;
    overflow: hidden;
}

.demo-toolbar {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 16px;
}

.demo-toolbar button {
    padding: 10px 20px;
    border: none;
    border-radius: 8px;
    background: white;
    color: #667eea;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.demo-toolbar button:hover:not(:disabled) {
    background: #f0f0ff;
    transform: translateY(-1px);
}

.demo-toolbar button:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}

.dashboard-name {
    color: white;
    font-size: 14px;
    background: rgba(255, 255, 255, 0.2);
    padding: 6px 12px;
    border-radius: 4px;
}

.demo-content {
    flex: 1;
    background: #f5f7fa;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

.demo-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #999;
}

.demo-empty p {
    margin-top: 16px;
    font-size: 14px;
}

.demo-panel {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
}

.panel-chart {
    text-align: center;
    padding: 20px;
}

.chart-icon {
    font-size: 48px;
    margin-bottom: 12px;
}

.chart-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin-bottom: 4px;
}

.chart-desc {
    font-size: 12px;
    color: #666;
    margin-bottom: 8px;
}

.chart-type {
    font-size: 11px;
    color: #999;
    background: #f0f0f0;
    padding: 2px 8px;
    border-radius: 4px;
    display: inline-block;
}

.demo-footer {
    padding: 12px 24px;
    color: white;
    text-align: center;
    font-size: 12px;
    opacity: 0.8;
}

.demo-footer p {
    margin: 0;
}
</style>
