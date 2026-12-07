<script setup lang="ts">
// Any path the magazine does not have (including browser probes such as
// /.well-known/…) gets a real 404 instead of a router warning.
throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
</script>

<template>
  <div />
</template>
