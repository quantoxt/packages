<script setup lang="ts">
withDefaults(
  defineProps<{
    prefix?: string
    name?: string
    href?: string
    linkClass?: string
  }>(),
  {
    prefix: 'Website by',
    name: 'Quantoxt Inc',
    href: 'https://quantoxtinc.com',
    linkClass: '',
  },
)
</script>

<template>
  <span>
    {{ prefix }}
    <a :href="href" target="_blank" rel="noopener" :class="linkClass">{{ name }}</a>
  </span>
</template>
