# @quantoxtinc/footer

Standard footer credit. Keeps all client sites on the same SEO-safe defaults.

## Use

```vue
<script setup lang="ts">
import { QuantoxtCredit } from '@quantoxtinc/footer'
</script>

<template>
  <p>
    <QuantoxtCredit link-class="underline hover:opacity-60" />
  </p>
</template>
```

Defaults: `https://quantoxtinc.com`, `target="_blank"`, `rel="noopener"`, branded anchor only.
Pass `linkClass` to match each site theme. Do not add `nofollow` or keyword anchors.
