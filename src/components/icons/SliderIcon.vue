<template>
<svg width="341px" height="60px" viewBox="0 0 341 31" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
    
    <defs>
        <circle id="path-11" cx="276" cy="11" r="11"></circle>
        <filter x="-31.8%" y="-22.7%" width="163.6%" height="163.6%" filterUnits="objectBoundingBox" id="filter-12">
            <feOffset dx="0" dy="2" in="SourceAlpha" result="shadowOffsetOuter1"></feOffset>
            <feGaussianBlur stdDeviation="2" in="shadowOffsetOuter1" result="shadowBlurOuter1"></feGaussianBlur>
            <feComposite in="shadowBlurOuter1" in2="SourceAlpha" operator="out" result="shadowBlurOuter1"></feComposite>
            <feColorMatrix values="0 0 0 0 0   0 0 0 0 0   0 0 0 0 0  0 0 0 0.2 0" type="matrix" in="shadowBlurOuter1"></feColorMatrix>
        </filter>

        <path d="M34,0 C37.3137085,-6.08718376e-16 40,2.6862915 40,6 L40,14 C40,17.3137085 37.3137085,20 34,20 L23.768,20 L20,24.1877467 L16.232,20 L6,20 C2.6862915,20 4.05812251e-16,17.3137085 0,14 L0,6 C-4.05812251e-16,2.6862915 2.6862915,6.08718376e-16 6,0 L34,0 Z" id="path-1"></path>
        <filter x="-17.5%" y="-20.7%" width="135.0%" height="157.9%" filterUnits="objectBoundingBox" id="filter-2">
            <feOffset dx="0" dy="2" in="SourceAlpha" result="shadowOffsetOuter1"></feOffset>
            <feGaussianBlur stdDeviation="2" in="shadowOffsetOuter1" result="shadowBlurOuter1"></feGaussianBlur>
            <feColorMatrix values="0 0 0 0 0   0 0 0 0 0   0 0 0 0 0  0 0 0 0.2 0" type="matrix" in="shadowBlurOuter1"></feColorMatrix>
        </filter>
    </defs>
    <g id="控件" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
        <g id="百分比1" transform="translate(-18.000000, -20.000000)">
            <g id="杠" transform="translate(18.500000, 34.500000)">
                <rect id="矩形" fill="#ECEFEF" transform="translate(170.000000, 11.000000) scale(1, -1) translate(-170.000000, -11.000000) " x="0" y="5" width="340" height="12" rx="6"></rect>
                <rect id="矩形" fill="#00C2A9" transform="translate(139.250000, 11.000000) scale(1, -1) translate(-139.250000, -11.000000) " x="0" y="5" width="278.5" height="12" rx="6"></rect>
                <g id="椭圆形">
                    <use fill="black" fill-opacity="1" filter="url(#filter-12)" xlink:href="#path-11"></use>
                    <circle stroke="#FFFFFF" stroke-width="2" stroke-linecap="square" fill="#00C2A9" fill-rule="evenodd" cx="276" cy="11" r="10"></circle>
                </g>
            </g>
        </g>
        <g id="百分比" transform="translate(-18.000000, -20.000000)">
            <g transform="translate(274.500000, 7.000000)">
                <g id="形状结合">
                    <use fill="black" fill-opacity="1" filter="url(#filter-2)" xlink:href="#path-1"></use>
                    <use fill="#FFFFFF" fill-rule="evenodd" xlink:href="#path-1"></use>
                </g>
                <text id="80%" font-family="Helvetica" font-size="12" font-weight="normal" fill="#7F7F7F">
                    <tspan x="7.5" y="14">80%</tspan>
                </text>
            </g>
        </g>
    </g>
</svg>
</template>

<script setup lang="ts">
defineOptions({
  name: 'SliderIcon'
})
</script>
