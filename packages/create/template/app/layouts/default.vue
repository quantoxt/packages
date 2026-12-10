<script setup lang="ts">
import { QuantoxtCredit } from 'quantoxt-footer'
</script>

<template>
  <div>
    <main>
      <slot />
    </main>
    <footer style="margin-top: 4rem; padding: 1.5rem 1rem; text-align: center; font-size: 12px; opacity: 0.6">
      <QuantoxtCredit />
    </footer>
  </div>
</template>
