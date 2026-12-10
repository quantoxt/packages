<script setup lang="ts">
// OgImageDefault: generic satori-rendered OG card (1200x630).
// Satori rules: inline styles only, flexbox, every multi-child div display:flex.
// TODO(launch): brand colors, logo image, domain line.
withDefaults(defineProps<{
  title?: string
  description?: string
  label?: string
}>(), {
  title: 'TODO(launch): card title',
  description: '',
  label: '',
})

const clip = (s: string | undefined, n: number) =>
  !s ? s : s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '')}...`
</script>

<template>
  <div style="display: flex; width: 100%; height: 100%; align-items: center; background: #14110f; padding: 0 88px;">
    <div style="display: flex; flex-direction: column; flex: 1;">
      <div
        v-if="label"
        style="display: flex; align-self: flex-start; background: #8b35d6; border-radius: 9999px; padding: 8px 24px; margin-bottom: 24px;"
      >
        <span style="color: #ffffff; font-size: 24px; font-weight: 600;">{{ label }}</span>
      </div>
      <div style="color: #ffffff; font-size: 72px; font-weight: 700; line-height: 1.1; margin: 0;">
        {{ clip(title, 60) }}
      </div>
      <div
        v-if="description"
        style="margin: 22px 0 0; color: #a8a29e; font-size: 28px; line-height: 1.4;"
      >
        {{ clip(description, 110) }}
      </div>
      <!-- TODO(launch): replace with the real domain. -->
      <span style="margin-top: 32px; color: #8a8580; font-size: 26px; font-weight: 600; letter-spacing: 4px;">EXAMPLE.COM</span>
    </div>
  </div>
</template>
