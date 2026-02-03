<template>
<svg width="62px" height="62px" viewBox="0 0 62 62" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
    <!-- Generator: Sketch 61.1 (89650) - https://sketch.com -->
    <title>编组 2</title>
    <desc>Created with Sketch.</desc>
    <defs>
        <filter x="-33.3%" y="-33.3%" width="166.7%" height="166.7%" filterUnits="objectBoundingBox" id="filter-1">
            <feOffset dx="0" dy="2" in="SourceAlpha" result="shadowOffsetOuter1"></feOffset>
            <feGaussianBlur stdDeviation="1" in="shadowOffsetOuter1" result="shadowBlurOuter1"></feGaussianBlur>
            <feColorMatrix values="0 0 0 0 0.11372549   0 0 0 0 0.243137255   0 0 0 0 0.764705882  0 0 0 0.7 0" type="matrix" in="shadowBlurOuter1" result="shadowMatrixOuter1"></feColorMatrix>
            <feMerge>
                <feMergeNode in="shadowMatrixOuter1"></feMergeNode>
                <feMergeNode in="SourceGraphic"></feMergeNode>
            </feMerge>
        </filter>
    </defs>
    <g id="图表配置-" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
        <g id="其他" transform="translate(-1042.000000, -670.000000)">
            <g id="编组-2" transform="translate(1042.000000, 670.000000)">
                <rect id="矩形备份-15" fill="#E2E4F0" x="0" y="0" width="62" height="62" rx="6"></rect>
                <rect id="矩形备份-14" fill="#4166FF" x="13" y="11" width="36" height="40" rx="5"></rect>
                <g id="时钟" filter="url(#filter-1)" transform="translate(19.000000, 19.000000)" fill-rule="nonzero">
                    <path d="M11.9477983,0.0239701705 C5.35600142,0.0239701705 0.0133167614,5.36665483 0.0133167614,11.9584517 C0.0133167614,18.5502486 5.35600142,23.8929332 11.9477983,23.8929332 C18.5395952,23.8929332 23.8822798,18.5502486 23.8822798,11.9584517 C23.8822798,5.36665483 18.5395952,0.0239701705 11.9477983,0.0239701705 Z" id="路径" fill="#92A8FF"></path>
                    <path d="M15.5992543,15.4181463 C15.3648793,15.8229759 14.8481889,15.9614702 14.4433594,15.7270952 L10.6587358,13.5431463 C10.3870739,13.3860085 10.2352628,13.1010298 10.2352628,12.8080611 L10.2352628,7.69176136 C10.2352628,7.22301136 10.6134588,6.84481534 11.0822088,6.84481534 C11.5509588,6.84481534 11.9291548,7.22301136 11.9291548,7.69176136 L11.9291548,12.3206676 L15.2903054,14.2622514 C15.6951349,14.4939631 15.8336293,15.0133168 15.5992543,15.4181463 L15.5992543,15.4181463 Z" id="路径" stroke="#4166FF" stroke-width="0.5" fill="#4166FF"></path>
                </g>
            </g>
        </g>
    </g>
</svg>
</template>

<script setup lang="ts">
defineOptions({
  name: 'ClockIcon'
})
</script>
