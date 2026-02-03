<template>
<svg
    
      width="70"
      height="44"
      viewBox="0 0 70 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="70" height="40" rx="20" fill="#1BBEF6" />
      <g filter="#ffffff">
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M34 20C34 11.1634 41.1634 4 50 4C58.8366 4 66 11.1634 66 20C66 28.8366 58.8366 36 50 36C41.1634 36 34 28.8366 34 20Z"
          fill="white"
        />
      </g>
      <defs>
        <filter
          x="30"
          y="4"
          width="40"
          height="40"
          filterUnits="userSpaceOnUse"
          color-interpolation-filters="sRGB"
        >
          <feFlood flood-opacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="4" />
          <feGaussianBlur stdDeviation="2" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_0_1"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_0_1"
            result="shape"
          />
        </filter>
      </defs>
    </svg>
</template>

<script setup lang="ts">
defineOptions({
  name: 'OnOffSwitchIcon'
})
</script>
