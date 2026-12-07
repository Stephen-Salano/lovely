<template>
  <svg class="daisy-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <g class="daisy-mark__petals">
      <ellipse v-for="petal in 8" :key="petal" cx="12" cy="5.4" rx="2.6" ry="5" :transform="`rotate(${petal * 45} 12 12)`" />
    </g>
    <circle class="daisy-mark__heart" cx="12" cy="12" r="3.1" />
  </svg>
</template>
