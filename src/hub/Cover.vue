<template>
<svg preserveAspectRatio="xMidYMid slice" viewBox="0 0 720 190" role="img" aria-label="纸飞机飞过湖面与群山">
  <rect width="720" height="190" fill="#bae5ff"/>
  <circle cx="515" cy="80" r="53" fill="#fff2be"/>
  <path fill="#f6fcf8" d="M0 48h36q13-22 39-9 16-21 39 4 20-5 34 6H0M556 49q16-11 33-8 24-32 48-9 24-4 36 16Z"/>
  <path fill="#79caff" d="M0 91 96 57 165 100 244 65 324 108 393 79 454 108 508 90 572 100 635 53 720 96V148H0"/>
  <path fill="#319eda" d="M0 64 100 107 188 82 275 120 394 101 444 125 601 93 720 60V190H0"/>
  <path fill="#65caff" d="M0 126H720V190H0z"/>
  <path fill="#fff1bf" d="M474 126h85l-49 6 39 3-55 5 24 2-50 4 87-1-43-4 54-5-37-4 55-6z"/>
  <path fill="#15699e" d="M0 82 128 112 218 146H0M720 73 613 101 555 136H720"/>
  <path fill="#104876" d="M0 99 122 134 167 159 284 173 312 190H0M720 107 652 142 588 166 537 174 496 190H720"/>
  <g fill="#092444">
    <path v-for="(x,i) in [8,34,57,76,107,128,149,183,602,628,655,682,711]" :key="x" :transform="'translate('+x+' '+(x<200?130+x/4:155-(x-620)/4)+') scale('+(0.65+i%3*0.3)+')'" d="M0-56-11-25H-7L-16-9H-10L-20 6H20L10-9H16L7-25H11Z"/>
    <path d="M0 121 175 165 240 190H0M720 124 635 156 571 190H720"/>
  </g>
  <path d="M54 77C166 42 173 147 260 95S208 61 254 95Q291 117 344 76" fill="none" stroke="#28637a" stroke-width="2" stroke-dasharray="6 6"/>
  <path fill="#fff" d="M296 49 439 15 365 94 351 68Z"/>
  <path fill="#659ec0" d="M351 68 439 15 339 62 341 91Z"/>
  <path fill="#285474" d="M341 91 351 68 358 81Z"/>
</svg>
</template>
