<script setup>
defineProps({ name: { type: String, required: true } })
</script>

<template>
  <svg class="ui-icon color-icon" :data-symbol="name" viewBox="0 0 24 24" width="22" height="22"
    fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g v-if="name === 'spark'">
      <path d="M10 2.6C11.7 9 13 10.3 19.4 12Q20.6 12.5 19.4 13C13 14.7 11.7 16 10 22.4Q9.5 23.6 9 22.4C7.3 16 6 14.7.6 13Q-.5 12.5.6 12C6 10.3 7.3 9 9 2.6Q9.5 1.4 10 2.6Z" fill="var(--violet)"/>
      <path d="M19 0.5 20.4 4 24 5.4 20.4 6.8 19 10.3 17.6 6.8 14 5.4 17.6 4Z" fill="var(--sky)"/>
    </g>
    <g v-else-if="name === 'workspace'">
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" fill="none" stroke="var(--blue)" stroke-width="2.3"/>
      <rect x="2" y="6" width="20" height="15" rx="3.5" fill="var(--blue)"/>
      <path d="M2 9.5A3.5 3.5 0 0 1 5.5 6h13A3.5 3.5 0 0 1 22 9.5v2Q12 16 2 11.5Z" fill="var(--sky)"/>
      <rect x="10" y="12" width="4" height="4" rx="1.2" fill="var(--detail)"/>
    </g>
    <g v-else-if="name === 'overview'">
      <rect x="2" y="2" width="9" height="12" rx="2.5" fill="var(--blue)"/>
      <rect x="13" y="2" width="9" height="7" rx="2.5" fill="var(--sky)"/>
      <rect x="2" y="16" width="9" height="6" rx="2.5" fill="var(--sky)"/>
      <rect x="13" y="11" width="9" height="11" rx="2.5" fill="var(--blue)"/>
    </g>
    <g v-else-if="name === 'orders'">
      <path d="M6 2h8l5 5v11a4 4 0 0 1-4 4H6a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" fill="var(--blue)"/>
      <path d="M14 2v3a2 2 0 0 0 2 2h3Z" fill="var(--sky)"/>
      <path d="M7 8h4m-4 4h7m-7 4h3" stroke="var(--detail)" stroke-width="1.8"/>
      <circle cx="18" cy="17.5" r="5" fill="var(--mint)"/>
      <path d="m15.8 17.4 1.5 1.5 2.9-3" fill="none" stroke="#114c55" stroke-width="1.7"/>
    </g>
    <g v-else-if="name === 'suppliers'">
      <rect x="2" y="8" width="11" height="14" rx="2.5" fill="var(--mint)"/>
      <rect x="9.5" y="2" width="12" height="20" rx="2.5" fill="var(--green)"/>
      <path d="M14 7h3m-3 4h3m-3 4h3" stroke="var(--detail)" stroke-width="2"/>
      <path d="M5.8 12.5h.3m-.3 4h.3" stroke="#11645c" stroke-width="2.1"/>
    </g>
    <g v-else-if="name === 'form'">
      <rect x="2" y="3.5" width="16" height="18.5" rx="3.5" fill="var(--violet)"/>
      <rect x="6" y="1.5" width="8" height="4.5" rx="2" fill="var(--lilac)"/>
      <path d="M6.5 10h6M6.5 14h3" stroke="var(--detail)" stroke-width="1.9"/>
      <path d="m12 16 7.2-7.2a2.25 2.25 0 0 1 3.2 3.2l-7.2 7.2-4.2 1Z" fill="var(--gold)"/>
      <path d="m19 9 .9-.9a2.26 2.26 0 0 1 3.2 3.2l-.9.9Z" fill="var(--orange)"/>
    </g>
    <g v-else-if="name === 'buttons'">
      <path d="M9 2v3M4 4l2 2M2 9h3m9-3 2-2M6 14l-2 2" fill="none" stroke="var(--gold)" stroke-width="2.3"/>
      <path d="m8.2 9.8 4 11.6q.6 1.6 1.5.1l2-3.7 3.6 3.7q.8.8 1.6 0l.7-.7q.8-.8 0-1.6l-3.7-3.6 3.7-2q1.5-.9-.1-1.5L9.9 8.1q-2.6-.9-1.7 1.7Z" fill="var(--orange)"/>
    </g>
    <g v-else-if="name === 'cards'">
      <path d="m2 16 10 5 10-5" fill="none" stroke="var(--violet)" stroke-width="2.6"/>
      <path d="m2 11.7 10 5 10-5" fill="none" stroke="var(--lilac)" stroke-width="2.6"/>
      <path d="M11 2.1a2.3 2.3 0 0 1 2 0l9 4.5a1 1 0 0 1 0 1.8l-9 4.5a2.3 2.3 0 0 1-2 0L2 8.4a1 1 0 0 1 0-1.8Z" fill="var(--violet)"/>
    </g>
    <g v-else-if="name === 'table'">
      <rect x="2" y="3" width="20" height="18" rx="3.5" fill="var(--green)"/>
      <path d="M2 8V6.5A3.5 3.5 0 0 1 5.5 3h13A3.5 3.5 0 0 1 22 6.5V8Z" fill="var(--mint)"/>
      <path d="M2 8h20M2 14.5h20M9 8v13" fill="none" stroke="var(--detail)" stroke-width="1.6" stroke-linecap="butt"/>
    </g>
    <g v-else-if="name === 'message'">
      <path d="M8 8h11a4 4 0 0 1 4 4v4a4 4 0 0 1-2.8 3.8v2.1q0 .9-.9.4L15 20h-3a4 4 0 0 1-4-4Z" fill="var(--blush)"/>
      <path d="M1 8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v4a5 5 0 0 1-5 5H9l-4 2.6q-1 .6-1-.6v-2.4A5 5 0 0 1 1 12Z" fill="var(--rose)"/>
      <path d="M6 10h.1M10 10h.1M14 10h.1" stroke="var(--detail)" stroke-width="2.2"/>
    </g>
    <g v-else-if="name === 'amount'">
      <circle cx="12" cy="12" r="10.5" fill="var(--violet)"/>
      <circle cx="12" cy="12" r="9" fill="none" stroke="var(--lilac)" stroke-width="1.5"/>
      <path d="m8.5 7 3.5 4.6L15.5 7M8.5 12h7m-7 3h7M12 12v5.5" fill="none" stroke="var(--detail)" stroke-width="1.9"/>
    </g>
    <g v-else-if="name === 'pending'">
      <circle cx="12" cy="12" r="10.5" fill="var(--orange)"/>
      <circle cx="12" cy="12" r="8.1" fill="var(--gold)"/>
      <path d="M12 6.8V12l3.6 2.4" fill="none" stroke="#81420f" stroke-width="2.3"/>
    </g>
    <g v-else-if="name === 'sun'">
      <circle cx="12" cy="12" r="5.6" fill="var(--gold)"/>
      <path d="M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.5 4.5l1.8 1.8m11.4 11.4 1.8 1.8M4.5 19.5l1.8-1.8M17.7 6.3l1.8-1.8" stroke="var(--orange)" stroke-width="2.3"/>
    </g>
    <g v-else-if="name === 'moon'">
      <path d="M20.8 14.1A10 10 0 0 1 10 3.2.8.8 0 0 0 9 2.3 10 10 0 1 0 21.7 15a.8.8 0 0 0-.9-.9Z" fill="var(--violet)"/>
      <path d="m17 1 1.5 4.5L23 7l-4.5 1.5L17 13l-1.5-4.5L11 7l4.5-1.5Z" fill="var(--gold)"/>
    </g>
  </svg>
</template>

<style>
.color-icon {
  --blue: #246df5;
  --sky: #28b7fa;
  --green: #009676;
  --mint: #3adcb3;
  --violet: #7851ec;
  --lilac: #ae8bff;
  --orange: #ee681c;
  --gold: #ffb626;
  --rose: #ec4276;
  --blush: #ff9baf;
  --detail: white;
}
.dark .color-icon {
  --blue: #66a7ff;
  --sky: #6ae3ff;
  --green: #36d4ab;
  --mint: #87f4d1;
  --violet: #b28bff;
  --lilac: #e1c5ff;
  --orange: #ff9452;
  --gold: #ffdb63;
  --rose: #ff769d;
  --blush: #ffb7c8;
  --detail: #23324e;
}
</style>
