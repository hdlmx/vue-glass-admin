<script setup>
defineProps({ as: { type: String, default: 'section' }, material: { type: String, default: 'regular' } })
</script>

<template>
  <component :is="as" class="glass-card" :data-material="material"><slot /></component>
</template>
