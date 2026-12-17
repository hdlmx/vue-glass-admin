<script setup>
defineProps({ type: String })
</script>

<template>
  <svg viewBox="0 0 300 150" fill="none" aria-hidden="true">
    <defs>
      <linearGradient :id="type+'-top'" x2="1" y2="1">
        <stop stop-color="white"/><stop offset="1" stop-color="currentColor" stop-opacity=".26"/>
      </linearGradient>
      <linearGradient :id="type+'-front'" x2="0" y2="1">
        <stop stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity=".5"/>
      </linearGradient>
      <g v-if="type === 'boxes'" id="carton" stroke="#ffffff99" stroke-linejoin="round">
        <path d="m0 0 36 16v36L0 36Z" fill="currentColor"/>
        <path d="m36 16 36-16v36L36 52Z" fill="url(#boxes-front)"/>
        <path d="m0 0 36-16L72 0 36 16Z" fill="url(#boxes-top)"/>
        <path d="m14-6 36 16v12l7-3V7L21-9Z" fill="white" opacity=".65"/>
        <path d="m6 10 12 5v6L6 16Z" fill="white"/>
      </g>
      <g v-else-if="type === 'cloud'" id="server" stroke-linejoin="round">
        <path d="m0 0 55 24 54-24v16L55 40 0 16Z" fill="currentColor"/>
        <path d="m55 24 54-24v16L55 40Z" fill="#151a6c" opacity=".5"/>
        <path d="m0 0 55-24 54 24-54 24Z" fill="url(#cloud-top)" stroke="#ffffffaa"/>
        <path d="m10 12 22 9" stroke="white" stroke-width="2" stroke-linecap="round"/>
        <circle cx="44" cy="27" r="2" fill="#a2ffe1"/>
        <path v-for="n in 7" :key="n" :d="'M'+(60+n*5)+' '+(25-n*2.2)+'v6'" stroke="white" opacity=".55"/>
      </g>
      <g v-else id="leaf">
        <path d="M0 0Q-28-22 0-60Q29-22 0 0" fill="url(#green-top)" stroke="white"/>
        <path d="M0 0v-42" stroke="currentColor" stroke-width="1.5"/>
      </g>
    </defs>
    <ellipse cx="150" cy="125" rx="81" ry="16" fill="currentColor" opacity=".12"/>
    <ellipse cx="150" cy="108" rx="104" ry="38" stroke="currentColor" opacity=".23"/>
    <ellipse cx="150" cy="107" rx="124" ry="44" stroke="currentColor" opacity=".15"/>
    <g v-if="type === 'boxes'">
      <use href="#carton" x="72" y="65"/><use href="#carton" x="156" y="65"/>
      <use href="#carton" x="114" y="84"/><use href="#carton" x="114" y="46"/>
    </g>
    <g v-else-if="type === 'cloud'">
      <use href="#server" x="96" y="91"/><use href="#server" x="96" y="66"/><use href="#server" x="96" y="41"/>
    </g>
    <g v-else>
      <path d="M107 95v20a43 16 0 0 0 86 0V95" fill="currentColor"/>
      <ellipse cx="150" cy="95" rx="43" ry="16" fill="url(#green-top)" stroke="white"/>
      <circle cx="150" cy="82" r="19" fill="url(#green-front)"/>
      <g transform="translate(150 78)">
        <use href="#leaf" transform="rotate(-62)"/><use href="#leaf" transform="rotate(62)"/><use href="#leaf"/>
      </g>
    </g>
  </svg>
</template>
