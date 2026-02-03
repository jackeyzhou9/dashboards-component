<template>
  <div class="demo-app">
    <header class="demo-header">
      <h1>📊 Dashboard 组件库 Demo</h1>
      <p>图表预览 + 图表编辑 完整功能演示</p>
    </header>

    <!-- 模式切换 -->
    <nav class="demo-nav">
      <button 
        v-for="tab in tabs" 
        :key="tab.key"
        :class="{ active: activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        {{ tab.icon }} {{ tab.label }}
      </button>
    </nav>

    <!-- GridLayout 基础示例 -->
    <section v-if="activeTab === 'basic'" class="demo-section">
      <div class="section-header">
        <h2>🎯 GridLayout 基础示例</h2>
        <div class="section-actions">
          <button @click="isEdit = !isEdit" :class="{ active: isEdit }">
            {{ isEdit ? '🔧 编辑模式' : '👁️ 预览模式' }}
          </button>
          <button @click="addPanel">➕ 添加面板</button>
        </div>
      </div>
      
      <div class="grid-container" ref="containerRef">
        <GridLayout
          v-if="containerWidth > 0"
          v-model:layout="layout"
          v-model:width="containerWidth"
          v-model:height="containerHeight"
          :is-edit="isEdit"
          is-bounded
        >
          <GridItem
            v-for="item in layout"
            :key="item.id"
            v-bind="item"
            :is-edit="isEdit"
          >
            <template #default="{ zoom }">
              <div class="panel-box" @dblclick="onClickMenu(item.id)">
                <div class="panel-header">
                  <span>{{ panelConfigs[item.id]?.title || `面板 ${item.id}` }}</span>
                  <button v-if="isEdit" class="config-btn" @click.stop="onClickMenu(item.id)">⚙️</button>
                </div>
                <div class="panel-content">
                  <div v-if="panelConfigs[item.id]?.type === 'chart'" class="chart-placeholder">
                    <div class="chart-icon">{{ getChartIcon(panelConfigs[item.id]?.chartType) }}</div>
                    <div class="chart-label">{{ getChartLabel(panelConfigs[item.id]?.chartType) }}</div>
                  </div>
                  <div v-else-if="panelConfigs[item.id]?.type === 'text'" class="text-content">
                    {{ panelConfigs[item.id]?.content }}
                  </div>
                  <div v-else class="empty-content">
                    {{ isEdit ? '双击配置面板内容' : '暂无内容' }}
                  </div>
                </div>
              </div>
            </template>
          </GridItem>
        </GridLayout>
      </div>
    </section>

    <!-- 组件导出说明 -->
    <section v-if="activeTab === 'exports'" class="demo-section exports-section">
      <h2>📦 组件导出结构</h2>
      
      <div class="export-cards">
        <div class="export-card preview-card">
          <div class="card-icon">👁️</div>
          <h3>DashboardPreview</h3>
          <p>仪表盘预览组件</p>
          <ul>
            <li>✅ 仪表盘切换选择</li>
            <li>✅ 全屏展示</li>
            <li>✅ PDF 导出</li>
            <li>✅ 自动刷新数据</li>
          </ul>
          <code>import { DashboardPreview } from '@com-project/dashboard'</code>
        </div>
        
        <div class="export-card editor-card">
          <div class="card-icon">🔧</div>
          <h3>DashboardEditor</h3>
          <p>仪表盘编辑组件</p>
          <ul>
            <li>✅ 拖拽布局</li>
            <li>✅ 添加/删除/复制面板</li>
            <li>✅ 图层管理</li>
            <li>✅ 全局/面板样式配置</li>
            <li>✅ 图表配置编辑</li>
          </ul>
          <code>import { DashboardEditor } from '@com-project/dashboard'</code>
        </div>
      </div>

      <div class="export-list">
        <h3>📋 完整导出列表</h3>
        <div class="export-grid">
          <div class="export-item">
            <span class="export-type">组件</span>
            <span class="export-name">DashboardPreview</span>
          </div>
          <div class="export-item">
            <span class="export-type">组件</span>
            <span class="export-name">DashboardEditor</span>
          </div>
          <div class="export-item">
            <span class="export-type">组件</span>
            <span class="export-name">GridLayout</span>
          </div>
          <div class="export-item">
            <span class="export-type">组件</span>
            <span class="export-name">GridItem</span>
          </div>
          <div class="export-item">
            <span class="export-type">组件</span>
            <span class="export-name">ItemBox</span>
          </div>
          <div class="export-item">
            <span class="export-type">组件</span>
            <span class="export-name">WcVueChartConfig</span>
          </div>
          <div class="export-item">
            <span class="export-type">组件</span>
            <span class="export-name">GridStyleSider</span>
          </div>
          <div class="export-item">
            <span class="export-type">Hook</span>
            <span class="export-name">useDashboardStore</span>
          </div>
          <div class="export-item">
            <span class="export-type">Hook</span>
            <span class="export-name">useStyleConfig</span>
          </div>
          <div class="export-item">
            <span class="export-type">Hook</span>
            <span class="export-name">useExport</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 使用说明 -->
    <section v-if="activeTab === 'usage'" class="demo-section usage-section">
      <h2>📖 使用说明</h2>
      
      <div class="usage-block">
        <h3>1. 安装</h3>
        <pre><code>npm install @com-project/dashboard</code></pre>
      </div>
      
      <div class="usage-block">
        <h3>2. 预览组件使用</h3>
        <pre><code>&lt;template&gt;
  &lt;DashboardPreview
    :dashboard-id="currentId"
    :dashboard-list="dashboardList"
    @change="onDashboardChange"
    @export="onExport"
  /&gt;
&lt;/template&gt;

&lt;script setup&gt;
import { DashboardPreview } from '@com-project/dashboard'
import '@com-project/dashboard/style.css'
&lt;/script&gt;</code></pre>
      </div>
      
      <div class="usage-block">
        <h3>3. 编辑组件使用</h3>
        <pre><code>&lt;template&gt;
  &lt;DashboardEditor
    :dashboard-id="dashboardId"
    :auth-header="authHeader"
    @back="onBack"
    @save="onSave"
    @edit="onEditPanel"
  /&gt;
&lt;/template&gt;

&lt;script setup&gt;
import { DashboardEditor } from '@com-project/dashboard'
import '@com-project/dashboard/style.css'
&lt;/script&gt;</code></pre>
      </div>
    </section>
    
    <!-- 配置面板 -->
    <div v-if="selectedPanel" class="config-overlay" @click="selectedPanel = null">
      <div class="config-panel" @click.stop>
        <h3>配置面板: {{ panelConfigs[selectedPanel]?.title }}</h3>
        <div class="config-form">
          <label>
            标题:
            <input v-model="panelConfigs[selectedPanel].title" />
          </label>
          <label>
            类型:
            <select v-model="panelConfigs[selectedPanel].type">
              <option value="">空白</option>
              <option value="chart">图表</option>
              <option value="text">文本</option>
            </select>
          </label>
          <template v-if="panelConfigs[selectedPanel].type === 'chart'">
            <label>
              图表类型:
              <select v-model="panelConfigs[selectedPanel].chartType">
                <option value="line">折线图</option>
                <option value="bar">柱状图</option>
                <option value="pie">饼图</option>
                <option value="gauge">仪表盘</option>
              </select>
            </label>
          </template>
          <template v-if="panelConfigs[selectedPanel].type === 'text'">
            <label>
              内容:
              <textarea v-model="panelConfigs[selectedPanel].content"></textarea>
            </label>
          </template>
          <div class="config-actions">
            <button class="btn-danger" @click="deletePanel(selectedPanel)">删除面板</button>
            <button class="btn-primary" @click="selectedPanel = null">完成</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
// 导入 grid-layout 组件
import { GridLayout, GridItem } from '../src/grid-layout'
import type { LayoutItem } from '../src/grid-layout/helpers/types'

const tabs = [
  { key: 'basic', label: '基础示例', icon: '🎯' },
  { key: 'exports', label: '组件导出', icon: '📦' },
  { key: 'usage', label: '使用说明', icon: '📖' }
]
const activeTab = ref('basic')

const containerRef = ref<HTMLDivElement | null>(null)
const containerWidth = ref(0)
const containerHeight = ref(600)
const isEdit = ref(true)
const selectedPanel = ref<string | null>(null)

// 面板配置
interface PanelConfig {
  title: string
  type: '' | 'chart' | 'text'
  chartType?: string
  content?: string
}

const panelConfigs = reactive<Record<string, PanelConfig>>({
  '1': { title: '销售数据', type: 'chart', chartType: 'line' },
  '2': { title: '用户统计', type: 'chart', chartType: 'bar' },
  '3': { title: '占比分析', type: 'chart', chartType: 'pie' },
  '4': { title: '系统公告', type: 'text', content: '欢迎使用 Dashboard 组件库！\n\n支持拖拽布局、图表配置等功能。' },
  '5': { title: '待配置', type: '' }
})

// x, y, w, h 都是像素值
const layout = ref<LayoutItem[]>([
  { id: '1', x: 0, y: 0, w: 400, h: 200, z: 1 },
  { id: '2', x: 420, y: 0, w: 400, h: 200, z: 1 },
  { id: '3', x: 840, y: 0, w: 400, h: 200, z: 1 },
  { id: '4', x: 0, y: 220, w: 620, h: 200, z: 1 },
  { id: '5', x: 640, y: 220, w: 600, h: 200, z: 1 }
])

const chartLabels: Record<string, string> = {
  line: '折线图',
  bar: '柱状图',
  pie: '饼图',
  gauge: '仪表盘'
}

const chartIcons: Record<string, string> = {
  line: '📈',
  bar: '📊',
  pie: '🥧',
  gauge: '⏱️'
}

function getChartLabel(type?: string) {
  return chartLabels[type || ''] || '图表'
}

function getChartIcon(type?: string) {
  return chartIcons[type || ''] || '📊'
}

let panelId = 6

function addPanel() {
  const id = String(panelId++)
  layout.value.push({
    id,
    x: 0,
    y: 440,
    w: 300,
    h: 150,
    z: 1
  })
  panelConfigs[id] = { title: `新面板 ${id}`, type: '' }
}

function deletePanel(id: string) {
  const index = layout.value.findIndex(item => item.id === id)
  if (index > -1) {
    layout.value.splice(index, 1)
    delete panelConfigs[id]
    selectedPanel.value = null
  }
}

function onClickMenu(id: string) {
  if (isEdit.value) {
    selectedPanel.value = id
  }
}

function updateWidth() {
  if (containerRef.value) {
    containerWidth.value = containerRef.value.clientWidth
    containerHeight.value = containerRef.value.clientHeight
  }
}

onMounted(() => {
  updateWidth()
  window.addEventListener('resize', updateWidth)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateWidth)
})
</script>

<style>
.demo-app {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.demo-header {
  text-align: center;
  padding: 40px 20px 20px;
  color: #fff;
}

.demo-header h1 {
  margin: 0;
  font-size: 32px;
  font-weight: 600;
}

.demo-header p {
  margin: 8px 0 0;
  opacity: 0.9;
  font-size: 16px;
}

.demo-nav {
  display: flex;
  justify-content: center;
  gap: 12px;
  padding: 0 20px 20px;
}

.demo-nav button {
  padding: 12px 24px;
  background: rgba(255,255,255,0.2);
  border: 1px solid rgba(255,255,255,0.3);
  border-radius: 8px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.demo-nav button:hover {
  background: rgba(255,255,255,0.3);
}

.demo-nav button.active {
  background: #fff;
  color: #667eea;
  border-color: #fff;
}

.demo-section {
  margin: 0 20px 20px;
  padding: 24px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  margin: 0;
  font-size: 20px;
}

.section-actions {
  display: flex;
  gap: 12px;
}

.section-actions button {
  padding: 8px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  transition: all 0.3s;
}

.section-actions button:hover {
  border-color: #667eea;
  color: #667eea;
}

.section-actions button.active {
  background: #667eea;
  border-color: #667eea;
  color: #fff;
}

.grid-container {
  height: 500px;
  background: #f5f7fa;
  border-radius: 8px;
  border: 1px solid #e8e8e8;
}

.panel-box {
  height: 100%;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.panel-header {
  padding: 12px 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  font-weight: 500;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.config-btn {
  background: rgba(255,255,255,0.2);
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.config-btn:hover {
  background: rgba(255,255,255,0.3);
}

.panel-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.chart-placeholder {
  text-align: center;
}

.chart-icon {
  font-size: 48px;
  margin-bottom: 8px;
}

.chart-label {
  font-size: 14px;
  color: #667eea;
  font-weight: 500;
}

.text-content {
  text-align: center;
  font-size: 14px;
  color: #333;
  white-space: pre-line;
}

.empty-content {
  color: #bfbfbf;
  font-size: 13px;
}

/* 导出卡片 */
.export-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

.export-card {
  padding: 24px;
  border-radius: 12px;
  text-align: center;
}

.preview-card {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: #fff;
}

.editor-card {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: #fff;
}

.card-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.export-card h3 {
  margin: 0 0 8px;
  font-size: 20px;
}

.export-card p {
  margin: 0 0 16px;
  opacity: 0.9;
}

.export-card ul {
  text-align: left;
  margin: 0 0 16px;
  padding-left: 20px;
}

.export-card li {
  margin: 4px 0;
  font-size: 14px;
}

.export-card code {
  display: block;
  padding: 12px;
  background: rgba(0,0,0,0.2);
  border-radius: 6px;
  font-size: 12px;
  word-break: break-all;
}

.export-list {
  background: #f5f7fa;
  padding: 20px;
  border-radius: 8px;
}

.export-list h3 {
  margin: 0 0 16px;
}

.export-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.export-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #fff;
  border-radius: 6px;
}

.export-type {
  padding: 2px 8px;
  background: #667eea;
  color: #fff;
  border-radius: 4px;
  font-size: 12px;
}

.export-name {
  font-family: monospace;
  font-size: 14px;
}

/* 使用说明 */
.usage-block {
  margin-bottom: 24px;
}

.usage-block h3 {
  margin: 0 0 12px;
  color: #333;
}

.usage-block pre {
  margin: 0;
  padding: 16px;
  background: #1e1e1e;
  border-radius: 8px;
  overflow-x: auto;
}

.usage-block code {
  color: #d4d4d4;
  font-size: 13px;
  line-height: 1.6;
}

/* 配置面板 */
.config-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.config-panel {
  background: #fff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  min-width: 360px;
}

.config-panel h3 {
  margin: 0 0 16px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.config-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.config-form label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  color: #666;
}

.config-form input,
.config-form select,
.config-form textarea {
  padding: 10px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
}

.config-form input:focus,
.config-form select:focus,
.config-form textarea:focus {
  border-color: #667eea;
  outline: none;
  box-shadow: 0 0 0 2px rgba(102,126,234,0.2);
}

.config-form textarea {
  min-height: 100px;
  resize: vertical;
}

.config-actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.btn-primary {
  flex: 1;
  padding: 10px 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-danger {
  padding: 10px 16px;
  background: #fff;
  color: #ff4d4f;
  border: 1px solid #ff4d4f;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.btn-danger:hover {
  background: #ff4d4f;
  color: #fff;
}
</style>

