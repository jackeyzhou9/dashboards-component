import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // Demo 直接引用组件库源码
      '@com-project/dashboard': resolve(__dirname, '../src/index.ts'),
      // 组件库内部路径别名
      '@': resolve(__dirname, '../src'),
      '@plugin/types': resolve(__dirname, '../src/types.ts'),
      '@plugin': resolve(__dirname, '../src'),
      '@package/ui/api/data-contracts': resolve(__dirname, '../src/types/external/data-contracts.ts'),
      '@package/definition': resolve(__dirname, '../src/adapters/definition/index.ts'),
      '@package/definition/category': resolve(__dirname, '../src/adapters/definition/index.ts'),
      '@package/ui/api': resolve(__dirname, '../src/adapters/package-ui-api.ts'),
      '@common-components': resolve(__dirname, '../src/components/common')
    }
  },
  server: {
    port: 3000
  }
})
