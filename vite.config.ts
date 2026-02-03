import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { resolve } from 'path'
import AutoImport from 'unplugin-auto-import/vite'

export default defineConfig({
  plugins: [
    vue(),
    dts({
      insertTypesEntry: true,
      include: ['src/**/*.ts', 'src/**/*.vue'],
      exclude: ['node_modules', 'demo'],
      skipDiagnostics: true, // Skip TypeScript diagnostics
      logDiagnostics: false
    }),
    AutoImport({
      imports: ['vue', 'pinia'],
      dts: 'src/auto-imports.d.ts',
      eslintrc: {
        enabled: true,
      }
    })
  ],
  esbuild: {
    // Skip type checking during build
    logOverride: { 'this-is-undefined-in-esm': 'silent' }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@plugin/types': resolve(__dirname, 'src/types.ts'),
      '@plugin': resolve(__dirname, 'src'),
      '@ui/app/mega-cms/src/toolkit/types': resolve(__dirname, 'src/toolkit/types.ts'),
      '@package/ui/api/data-contracts': resolve(__dirname, 'src/types/external/data-contracts.ts'),
      '@package/definition': resolve(__dirname, 'src/adapters/definition/index.ts'),
      '@package/definition/category': resolve(__dirname, 'src/adapters/definition/index.ts'),
      '@package/ui/api': resolve(__dirname, 'src/adapters/package-ui-api.ts'),
      '@common-components': resolve(__dirname, 'src/components/common')
    }
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'ComProjectDashboard',
      formats: ['es', 'cjs'],
      fileName: (format) => `index.${format === 'es' ? 'js' : 'cjs'}`
    },
    rollupOptions: {
      external: [
        // Vue 生态
        'vue',
        'vue-router',
        'pinia',
        '@vue/runtime-core',
        '@vue/runtime-dom',
        '@vue/shared',
        '@vue/reactivity',
        '@vue/devtools-api',
        // UI Libraries
        'element-plus',
        'ant-design-vue',
        '@ant-design/icons-vue',
        // Utilities
        'echarts',
        'dayjs',
        'lodash',
        'lodash-es',
        'axios',
        'mqtt',
        // Heavy dependencies
        'monaco-editor',
        '@babylonjs/core',
        '@babylonjs/gui',
        '@babylonjs/materials',
        '@babylonjs/loaders',
        'fabric',
        'ol',
        // Regex patterns for sub-paths
        /^vue\/.*/,
        /^@vue\/.*/,
        /^element-plus\/.*/,
        /^ant-design-vue\/.*/,
        /^@ant-design\/.*/,
        /^echarts\/.*/,
        /^dayjs\/.*/,
        /^lodash\/.*/,
        /^lodash-es\/.*/,
        /^ol\/.*/,
        /^@babylonjs\/.*/,
        /^monaco-editor\/.*/,
        /^fabric\/.*/,
      ],
      output: {
        globals: {
          vue: 'Vue',
          'vue-router': 'VueRouter',
          pinia: 'Pinia',
          '@vue/runtime-core': 'Vue',
          '@vue/runtime-dom': 'Vue',
          '@vue/shared': 'Vue',
          '@vue/reactivity': 'Vue',
          'element-plus': 'ElementPlus',
          'ant-design-vue': 'AntDesignVue',
          '@ant-design/icons-vue': 'AntDesignIconsVue',
          echarts: 'echarts',
          'monaco-editor': 'monaco',
          fabric: 'fabric',
          dayjs: 'dayjs',
          lodash: '_',
          'lodash-es': '_',
          axios: 'axios'
        },
        assetFileNames: (assetInfo) => {
          if (assetInfo.name === 'style.css') return 'style.css'
          return assetInfo.name || ''
        }
      }
    },
    cssCodeSplit: false,
    sourcemap: true
  }
})
