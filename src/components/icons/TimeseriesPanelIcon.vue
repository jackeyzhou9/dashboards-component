<template>
<svg width="62px" height="62px" viewBox="0 0 62 62" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
    <defs>
        <filter x="-34.6%" y="-38.5%" width="169.2%" height="169.2%" filterUnits="objectBoundingBox">
            <feOffset dx="0" dy="2" in="SourceAlpha" result="shadowOffsetOuter1"></feOffset>
            <feGaussianBlur stdDeviation="1" in="shadowOffsetOuter1" result="shadowBlurOuter1"></feGaussianBlur>
            <feColorMatrix values="0 0 0 0 0.11372549   0 0 0 0 0.243137255   0 0 0 0 0.764705882  0 0 0 0.7 0" type="matrix" in="shadowBlurOuter1" result="shadowMatrixOuter1"></feColorMatrix>
            <feMerge>
                <feMergeNode in="shadowMatrixOuter1"></feMergeNode>
                <feMergeNode in="SourceGraphic"></feMergeNode>
            </feMerge>
        </filter>
        <linearGradient x1="50%" y1="38.3846946%" x2="50%" y2="100%" id="linearGradient-2">
            <stop stop-color="#1D3EC3" offset="0%"></stop>
            <stop stop-color="#1D3EC3" stop-opacity="0.318287669" offset="100%"></stop>
        </linearGradient>
    </defs>
    <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
        <g transform="translate(-1042.000000, -284.000000)">
            <g transform="translate(1042.000000, 284.000000)">
                <rect fill="#E2E4F0" x="0" y="0" width="62" height="62" rx="6"></rect>
                <rect fill="#4166FF" x="13" y="11" width="36" height="40" rx="5"></rect>
                <g filter="url(#filter-1)" transform="translate(18.000000, 19.000000)">
                    <polygon fill="url(#linearGradient-2)" points="1.96197225e-14 15.1321901 1.5695778e-14 25.2531235 26 25.2531235 26 7.25312348 20.4333113 11.5354772 16.1210835 8.44823297 9.73026447 11.5354772 4.34427516 11.5354772"></polygon>
                    <polyline stroke="#FFFFFF" stroke-width="1.5" points="0 8.05454331 4.06281998 6.2184754 8.87489421 7.13868141 15.9966621 -2.86154862e-14 20.6741648 3.74824396 26 1.48432196"></polyline>
                    <polyline stroke="#92A8FF" stroke-width="1.5" points="0 15.2086463 4.06281998 11.7341534 9.6576573 11.7341534 16.1381291 7.78294155 20.4662874 11.4687202 26 7"></polyline>
                </g>
            </g>
        </g>
    </g>
</svg>
</template>

<script setup lang="ts">
defineOptions({
  name: 'TimeseriesPanelIcon'
})
</script>
