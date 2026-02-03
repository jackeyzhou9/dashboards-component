<template>
<svg width="62px" height="62px" viewBox="0 0 62 62" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
    <defs>
        <filter x="-33.3%" y="-30.8%" width="166.7%" height="161.5%" filterUnits="objectBoundingBox" id="filter-1">
            <feOffset dx="0" dy="2" in="SourceAlpha" result="shadowOffsetOuter1"></feOffset>
            <feGaussianBlur stdDeviation="1" in="shadowOffsetOuter1" result="shadowBlurOuter1"></feGaussianBlur>
            <feColorMatrix values="0 0 0 0 0.11372549   0 0 0 0 0.243137255   0 0 0 0 0.764705882  0 0 0 0.699539718 0" type="matrix" in="shadowBlurOuter1" result="shadowMatrixOuter1"></feColorMatrix>
            <feMerge>
                <feMergeNode in="shadowMatrixOuter1"></feMergeNode>
                <feMergeNode in="SourceGraphic"></feMergeNode>
            </feMerge>
        </filter>
    </defs>
    <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
        <g  transform="translate(-1042.000000, -578.000000)">
            <g transform="translate(1042.000000, 578.000000)">
                <rect fill="#E2E4F0" x="0" y="0" width="62" height="62" rx="6"></rect>
                <rect fill="#4166FF" x="13" y="11" width="36" height="40" rx="5"></rect>
                <g filter="url(#filter-1)" transform="translate(19.000000, 18.000000)" fill-rule="nonzero">
                    <path d="M11.7663631,14.8597604 L11.2056961,14.6611909 L11.0442295,14.5004114 L7.64656002,11.0993064 L3.09732446,6.54869663 C1.11155977,8.65962717 0.00660918668,11.4490376 0.00815758789,14.3471899 C0.0184655952,20.6437002 5.10981668,25.7323029 11.4035786,25.7460447 C16.2235284,25.7460447 20.3412702,22.750324 22.0074681,18.5233345 L18.679882,17.3346655 L11.765676,14.8597604 L11.7663631,14.8597604 Z" fill="#92A8FF"></path>
                    <path d="M10.175338,10.8943424 L8.60533294,9.32365025 L2.73550672,3.4565724 C4.75563475,1.55458462 7.40202169,0.457707576 10.175338,0.37290389 L10.175338,10.8943424 Z" fill="#1D3EC3"></path>
                    <path d="M23.0360703,13.254224 C23.0360703,14.4758734 22.8429975,15.6487393 22.4884581,16.7515218 L12,13 L12,1.86292717 C18.1274857,2.06493219 23.0230156,7.08139026 23.0360703,13.254224 Z" fill="#FFFFFF"></path>
                </g>
            </g>
        </g>
    </g>
</svg>
</template>

<script setup lang="ts">
defineOptions({
  name: 'PiechartIcon'
})
</script>
