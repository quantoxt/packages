<script setup lang="ts">
// TODO(launch): real title, description, and OG copy.
useSeoMeta({ title: 'Home', description: 'TODO(launch): one-line site description.' })
defineOgImage('Default', {
  title: 'TODO(launch): card title',
  description: 'TODO(launch): card copy.',
})
</script>

<template>
  <div style="font-family: system-ui; max-width: 640px; margin: 4rem auto; padding: 0 1rem">
    <h1>Quantoxt Nuxt preset</h1>
    <p>map.json, _internal/ and agent presets are wired. Read AGENTS.md, then run map-project.</p>
  </div>
</template>
