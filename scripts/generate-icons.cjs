const fs = require('fs');
const path = require('path');

const iconsDir = '/Users/zhoujun/Desktop/code/new0code/com-project/dashboard/src/components/icons';
const files = fs.readdirSync(iconsDir);
let exportsList = [];

files.forEach(file => {
  if (path.extname(file) === '.svg') {
    let name = path.basename(file, '.svg');
    if (name.startsWith('icon-')) name = name.substring(5);
    
    // Manual overrides or PascalCase
    // "barchart" -> "Barchart"
    // "OnOffLine" -> "OnOffLine" (already camel/pascal?)
    // "imgText-component" -> "ImgTextComponent"
    
    const parts = name.split(/[-_]/);
    const pascalName = parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join('') + 'Icon';
    
    const targetFile = path.join(iconsDir, pascalName + '.vue');
    
    if (!fs.existsSync(targetFile)) {
        const content = fs.readFileSync(path.join(iconsDir, file), 'utf-8');
        const vueContent = `<template>
${content}
</template>

<script setup lang="ts">
defineOptions({
  name: '${pascalName}'
})
</script>
`;
        fs.writeFileSync(targetFile, vueContent);
        console.log('Generated ' + pascalName);
    } else {
        console.log('Skipped ' + pascalName + ' (exists)');
    }
    exportsList.push(`export { default as ${pascalName} } from './${pascalName}.vue'`);
  }
});

console.log('---EXPORTS---');
console.log(exportsList.join('\n'));
