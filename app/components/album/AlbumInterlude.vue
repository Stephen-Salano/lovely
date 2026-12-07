<template>
  <section id="like-the-flower" class="interlude" aria-label="Daisy, like the flower">
    <div class="interlude__petals" aria-hidden="true">
      <DaisyMark v-for="petal in 9" :key="petal" :style="{ '--p': petal }" />
    </div>
    <p class="interlude__words" data-reveal>
      <span class="interlude__script">Daisy</span>
      <span class="interlude__bold">like the flower</span>
    </p>
    <p class="interlude__aside" data-reveal>(obviously)</p>
  </section>
</template>
