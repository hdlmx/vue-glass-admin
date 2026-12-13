<script setup>
defineProps({ variant: { type: String, default: 'secondary' }, type: { type: String, default: 'button' } })
</script>

<template>
  <button :type="type" class="glass-button" :data-variant="variant" :data-liquid-surface="variant === 'prominent' ? '' : undefined" :data-glass-follow-light="variant === 'prominent' ? '' : undefined"><slot /></button>
</template>
