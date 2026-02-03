<template>
<svg width="62px" height="62px" viewBox="0 0 62 62" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
    <defs>
        <filter x="-29.6%" y="-57.1%" width="159.3%" height="214.3%" filterUnits="objectBoundingBox" id="filter-1">
            <feOffset dx="0" dy="2" in="SourceAlpha" result="shadowOffsetOuter1"></feOffset>
            <feGaussianBlur stdDeviation="1" in="shadowOffsetOuter1" result="shadowBlurOuter1"></feGaussianBlur>
            <feColorMatrix values="0 0 0 0 0.11372549   0 0 0 0 0.243137255   0 0 0 0 0.764705882  0 0 0 0.7 0" type="matrix" in="shadowBlurOuter1" result="shadowMatrixOuter1"></feColorMatrix>
            <feMerge>
                <feMergeNode in="shadowMatrixOuter1"></feMergeNode>
                <feMergeNode in="SourceGraphic"></feMergeNode>
            </feMerge>
        </filter>
    </defs>
    <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
        <g transform="translate(-1042.000000, -480.000000)">
            <g  transform="translate(1042.000000, 480.000000)">
                <rect  fill="#E2E4F0" x="0" y="0" width="62" height="62" rx="6"></rect>
                <rect  fill="#4166FF" x="13" y="11" width="36" height="40" rx="5"></rect>
                <g  filter="url(#filter-1)" transform="translate(18.000000, 24.000000)">
                    <path d="M13.5,0 C20.9558441,0 27,6.04415588 27,13.5 L27,13.5 L20,13.5 L20,13.5 C20,9.91014913 17.0898509,7 13.5,7 Z"  fill="#1D3EC3"></path>
                    <path d="M13.5,0 L13.5,7 L13.5,7 C9.91014913,7 7,9.91014913 7,13.5 L0,13.5 C0,9.83671008 1.45909846,6.51421087 3.82783572,4.08196201 C6.28015718,1.56388786 9.7074458,0 13.5,0 L13.5,0 Z"  fill="#92A8FF"></path>
                    <path d="M3.82783572,4.08196201 L8.84323219,8.96518358 C7.70261109,10.1362847 7,11.7360906 7,13.5 L0,13.5 C0,9.83671008 1.45909846,6.51421087 3.82783572,4.08196201 L3.82783572,4.08196201 Z" fill="#FFFFFF"></path>
                    <path d="M25.7216505,0.683778112 L15.6733667,12.3367488 L15.6656505,12.3292271 C15.4150237,12.5650858 15.0773005,12.7096315 14.7057768,12.7096315 C13.9325781,12.7096315 13.3057768,12.0835743 13.3057768,11.3112936 C13.3057768,10.9228563 13.4643469,10.5714111 13.7203587,10.3180139 L13.7166359,10.3132823 L13.824779,10.2244806 C13.8387395,10.2131767 13.8529222,10.2021357 13.8673193,10.1913653 L25.7216505,0.683778112 Z" stroke="#4166FF" stroke-width="0.4" fill="#FFFFFF" stroke-linejoin="round"></path>
                    <path d="M14.6843101,12.0808836 C15.0985237,12.0808836 15.4343101,11.7450971 15.4343101,11.3308836 C15.4343101,10.91667 15.0985237,10.5808836 14.6843101,10.5808836 C14.2700966,10.5808836 13.9343101,10.91667 13.9343101,11.3308836 C13.9343101,11.7450971 14.2700966,12.0808836 14.6843101,12.0808836 Z" fill="#4166FF"></path>
                </g>
            </g>
        </g>
    </g>
</svg>
</template>

<script setup lang="ts">
defineOptions({
  name: 'GaugeIcon'
})
</script>
