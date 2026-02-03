#!/bin/bash

# 修复 wc-vue-chart-data-source 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/wc-vue-chart-data-source|from "@/wc-vue-chart-data-source|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/wc-vue-chart-data-source|from "@/wc-vue-chart-data-source|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/\.\.\/wc-vue-chart-data-source|from "@/wc-vue-chart-data-source|g' \
  {} \;

# 修复 wc-vue-grid-style-sider 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/wc-vue-grid-style-sider|from "@/wc-vue-grid-style-sider|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/wc-vue-grid-style-sider|from "@/wc-vue-grid-style-sider|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/\.\.\/wc-vue-grid-style-sider|from "@/wc-vue-grid-style-sider|g' \
  {} \;

# 修复 wc-vue-chart-config 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/wc-vue-chart-config|from "@/wc-vue-chart-config|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/wc-vue-chart-config|from "@/wc-vue-chart-config|g' \
  {} \;

# 修复 wc-vue-chart-attribute 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/wc-vue-chart-attribute|from "@/wc-vue-chart-attribute|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/wc-vue-chart-attribute|from "@/wc-vue-chart-attribute|g' \
  {} \;

# 修复 dashboards-components 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/dashboards-components|from "@/dashboards-components|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/dashboards-components|from "@/dashboards-components|g' \
  {} \;

# 修复 lib 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/lib|from "@/lib|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/lib|from "@/lib|g' \
  {} \;

# 修复 components 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/components|from "@/components|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/components|from "@/components|g' \
  {} \;

# 修复 composables 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/composables|from "@/composables|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/composables|from "@/composables|g' \
  {} \;

# 修复 hook 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/hook|from "@/hook|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/hook|from "@/hook|g' \
  {} \;

# 修复 themeColor 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/themeColor|from "@/themeColor|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/themeColor|from "@/themeColor|g' \
  {} \;

# 修复 types 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/types|from "@/types|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/types|from "@/types|g' \
  {} \;

# 修复 stubs 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/stubs|from "@/stubs|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/stubs|from "@/stubs|g' \
  {} \;

# 修复 service 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/service|from "@/service|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/service|from "@/service|g' \
  {} \;

# 修复 adapters 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/adapters|from "@/adapters|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/adapters|from "@/adapters|g' \
  {} \;

# 修复 grid-layout 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/grid-layout|from "@/grid-layout|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/grid-layout|from "@/grid-layout|g' \
  {} \;

# 修复 toolkit 路径
find src -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/toolkit|from "@/toolkit|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/toolkit|from "@/toolkit|g' \
  -e 's|from ["'"'"']\.\.\/\.\.\/\.\.\/\.\.\/\.\.\/toolkit|from "@/toolkit|g' \
  {} \;

echo "Import paths fixed!"
