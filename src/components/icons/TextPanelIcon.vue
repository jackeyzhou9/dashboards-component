<template>
<svg width="62px" height="62px" viewBox="0 0 62 62" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
    <defs>
        <path d="M24,27.5735233 L38,27.5735233 L38,25 L24,25 L24,27.5735233 Z M29.6814545,40 L32.3172727,40 L32.3172727,27.5735233 L29.6814545,27.5735233 L29.6814545,40 Z" id="path-1"></path>
        <filter x="-31.4%" y="-16.0%" width="162.8%" height="158.6%" filterUnits="objectBoundingBox" >
            <feMorphology radius="0.393446181" operator="dilate" in="SourceAlpha" result="shadowSpreadOuter1"></feMorphology>
            <feOffset dx="0" dy="2" in="shadowSpreadOuter1" result="shadowOffsetOuter1"></feOffset>
            <feGaussianBlur stdDeviation="1" in="shadowOffsetOuter1" result="shadowBlurOuter1"></feGaussianBlur>
            <feComposite in="shadowBlurOuter1" in2="SourceAlpha" operator="out" result="shadowBlurOuter1"></feComposite>
            <feColorMatrix values="0 0 0 0 0.058807958   0 0 0 0 0.198898888   0 0 0 0 0.763507788  0 0 0 0.7 0" type="matrix" in="shadowBlurOuter1"></feColorMatrix>
        </filter>
    </defs>
    <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
        <g transform="translate(-1042.000000, -186.000000)">
            <g  transform="translate(1042.000000, 186.000000)">
                <rect  fill="#E2E4F0" x="0" y="0" width="62" height="62" rx="6"></rect>
                <path d="M49,21.9498632 L49,21.9498632 L49,46 C49,48.7614237 46.7614237,51 44,51 L18,51 C15.2385763,51 13,48.7614237 13,46 L13,16 C13,13.2385763 15.2385763,11 18,11 L38.0409286,11 L38.0409286,11" id="路径" fill="#4166FF"></path>
                <path d="M38,17.5555555 L38,11 L49,22 L42.4444445,22 C39.9888889,22 38,20.0111111 38,17.5555555" fill="#1D3EC3" fill-rule="nonzero"></path>
                <g  fill-rule="nonzero">
                    <use fill="black" fill-opacity="1" filter="url(#filter-2)" xlink:href="#path-1"></use>
                    <use stroke="#FFFFFF" stroke-width="0.786892361" fill="#FFFFFF" xlink:href="#path-1"></use>
                </g>
            </g>
        </g>
    </g>
</svg>
</template>

<script setup lang="ts">
defineOptions({
  name: 'TextPanelIcon'
})
</script>
