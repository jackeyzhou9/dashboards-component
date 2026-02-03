<template>
<svg width="62px" height="62px" viewBox="0 0 62 62" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
    <defs>
        <filter x="-29.6%" y="-34.8%" width="159.3%" height="169.6%" filterUnits="objectBoundingBox" id="filter-1">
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
        <g transform="translate(-1042.000000, -774.000000)">
            <g transform="translate(1042.000000, 774.000000)">
                <rect fill="#E2E4F0" x="0" y="0" width="62" height="62" rx="6"></rect>
                <rect fill="#4166FF" x="13" y="11" width="36" height="40" rx="5"></rect>
                <g filter="url(#filter-1)" transform="translate(17.826441, 19.041859)" fill-rule="nonzero">
                    <path d="M1.78414286,3.56571429 C2.76878767,3.56571429 3.567,2.76750195 3.567,1.78285714 C3.567,0.798212332 2.76878767,1.59872116e-14 1.78414286,1.59872116e-14 C0.799498046,1.59872116e-14 0.00128571429,0.798212332 0.00128571429,1.78285714 C0.00128571429,2.76750195 0.799498046,3.56571429 1.78414286,3.56571429 Z" fill="#92A8FF"></path>
                    <polygon fill="#1D3EC3" points="19.3843699 0.56448 5.38584407 0.57408 5.38500171 2.83611429 19.3850017 2.82651429"></polygon>
                    <polygon fill="#92A8FF" points="26.1603846 0.56448 21.160911 0.57408 21.1606102 2.83611429 26.1606102 2.82651429"></polygon>
                    <path d="M0.00128571429,8.02857143 C0.00128571429,9.01321624 0.799498046,9.81142857 1.78414286,9.81142857 C2.76878767,9.81142857 3.567,9.01321624 3.567,8.02857143 C3.567,7.04392662 2.76878767,6.24571429 1.78414286,6.24571429 C0.799498046,6.24571429 0.00128571429,7.04392662 0.00128571429,8.02857143 Z"  fill="#FFFFFF"></path>
                    <polygon fill="#1D3EC3" points="5.38500171 9.07774857 19.3850017 9.06814857 19.3843699 6.80611429 5.38584407 6.81571429"></polygon>
                    <polygon id="路径备份-4" fill="#92A8FF" points="21.1606102 9.07774857 26.1606102 9.06814857 26.1603846 6.80611429 21.160911 6.81571429"></polygon>
                    <path d="M0.00128571429,14.2742857 C0.00128571429,15.2589305 0.799498046,16.0571429 1.78414286,16.0571429 C2.76878767,16.0571429 3.567,15.2589305 3.567,14.2742857 C3.567,13.2896409 2.76878767,12.4914286 1.78414286,12.4914286 C0.799498046,12.4914286 0.00128571429,13.2896409 0.00128571429,14.2742857 Z" fill="#92A8FF"></path>
                    <path d="M6.77236045e-14,20.52 C6.77236045e-14,21.5046448 0.798212332,22.3028571 1.78285714,22.3028571 C2.76750195,22.3028571 3.56571429,21.5046448 3.56571429,20.52 C3.56571429,19.5353552 2.76750195,18.7371429 1.78285714,18.7371429 C0.798212332,18.7371429 6.77236045e-14,19.5353552 6.77236045e-14,20.52 Z" fill="#92A8FF"></path>
                    <polygon fill="#1D3EC3" points="5.38584407 13.0573486 5.38500171 15.3193829 19.3850017 15.3097829 19.3843699 13.0477486"></polygon>
                    <polygon fill="#92A8FF" points="21.160911 13.0573486 21.1606102 15.3193829 26.1606102 15.3097829 26.1603846 13.0477486"></polygon>
                    <polygon fill="#1D3EC3" points="5.38584407 19.2989829 5.38500171 21.5610171 19.3850017 21.5514171 19.3843699 19.2893829"></polygon>
                    <polygon fill="#92A8FF" points="21.160911 19.2989829 21.1606102 21.5610171 26.1606102 21.5514171 26.1603846 19.2893829"></polygon>
                </g>
            </g>
        </g>
    </g>
</svg>
</template>

<script setup lang="ts">
defineOptions({
  name: 'DashlistPanelIcon'
})
</script>
