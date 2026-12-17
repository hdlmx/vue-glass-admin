<script setup>
defineProps({ name: { type: String, required: true } })

const paths = {
  check: 'M4 12l5 5L20 6',
  edit: 'm15 5 4 4 M4 16 16.5 3.5a2.83 2.83 0 0 1 4 4L8 20l-5 1Z',
  checkCircle: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Z M7.5 12l3 3 6-6',
  arrowRight: 'M4 12h16m-7-7 7 7-7 7',
  reset: 'M3 4v6h6 M3.5 10a8.6 8.6 0 1 1 1.6 7.2',
  trash: 'M3 6h18 M9 6V3h6v3 M5 6l1 14q0 1 1 1h10q1 0 1-1l1-14 M10 10v7 M14 10v7',
  download: 'M12 3v12 M7 10l5 5 5-5 M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  star: 'm12 2 3.1 6.5 7.1 1-5.1 5 1.2 7.1-6.3-3.4-6.3 3.4 1.2-7.1-5.1-5 7.1-1Z',
  heart: 'M12 21 4 13C-3 5 7 0 12 6c5-6 15-1 8 7Z',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  list: 'M3 5h1 M8 5h13 M3 12h1 M8 12h13 M3 19h1 M8 19h13',
  send: 'm3 3 19 9-19 9 3-9-3-9Z M6 12h16',
  save: 'M4 3h12l5 5v12q0 1-1 1H4q-1 0-1-1V4q0-1 1-1Z M8 3v6h7V3 M7 21v-8h10v8',
  bell: 'M4 17h16l-2-3V9a6 6 0 0 0-12 0v5Z M10 20q2 3 4 0 M12 2v1',
  close: 'M6 6l12 12 M6 18 18 6',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Z M12 7h.1 M11 11h1v6h1',
  warning: 'M10.3 4a2 2 0 0 1 3.4 0l8.2 14a2 2 0 0 1-1.7 3H3.8a2 2 0 0 1-1.7-3Z M12 9v4 M12 17h.1',
  drawer: 'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Z M14 4v16',
  package: 'm12 2 9 5v10l-9 5-9-5V7Z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
  sort: 'M8 20V4L4 8 M8 4l4 4 M16 4v16l-4-4 M16 20l4-4',
  chevronLeft: 'm15 6-6 6 6 6',
  chevronRight: 'm9 6 6 6-6 6',
  plus: 'M12 5v14 M5 12h14',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z M15 15l6 6',
}
</script>

<template>
  <svg class="ui-icon" viewBox="0 0 24 24" width="20" height="20" fill="none"
    stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="paths[name]" />
  </svg>
</template>
