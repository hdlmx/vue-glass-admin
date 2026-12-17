<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import ColorIcon from './ColorIcon.vue'
import UiIcon from './UiIcon.vue'

const props = defineProps({
  pages: Array,
  active: String,
  workspace: String,
})
const shortcutLabel = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'
const tabs = computed(() => [
  { key: props.workspace, title: '工作台', icon: 'workspace' },
  ...props.pages.filter(page => page.component),
])
const menu = ref()
const search = ref()
const query = ref('')
const results = computed(() => props.pages.filter(page =>
  [page.title, page.description, page.key].some(value => value.toLowerCase().includes(query.value.trim().toLowerCase()))
))
const current = ref(0)
function openSearch() {
  query.value = ''
  current.value = 0
  menu.value.showModal()
  search.value.focus()
}
function shortcut(event) {
  if (event.isComposing) return
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
    event.preventDefault()
    openSearch()
  }
}
function move(delta) {
  const count = results.value.length
  if (!count) return
  current.value = (current.value + delta + count) % count
  nextTick(() => menu.value.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }))
}
function choose(page) {
  if (!page) return
  menu.value.close()
  location.hash = page.key
}
onMounted(() => window.addEventListener('keydown', shortcut))
onUnmounted(() => window.removeEventListener('keydown', shortcut))
</script>

<template>
  <header class="page-nav glass-liquid" data-liquid-surface data-glass-follow-light>
    <nav aria-label="页面导航">
      <a v-for="item in tabs" :key="item.key" :href="'#' + item.key"
        :aria-current="item.key === active ? 'page' : undefined">
        <ColorIcon :name="item.icon" /><span v-if="item.key === 'assistant'">AI<span class="wide-label"> 助手</span></span><template v-else>{{ item.title }}</template>
      </a>
    </nav>
    <button class="find-page" aria-label="搜索页面" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k" @click="openSearch">
      <UiIcon name="search" /><span>搜索页面</span><kbd>{{ shortcutLabel }}</kbd>
    </button>
  </header>
  <dialog ref="menu" class="panel dialog page-finder" aria-label="搜索页面" closedby="any">
    <div class="find-input">
      <UiIcon name="search" />
      <input ref="search" v-model="query" type="text" placeholder="搜索页面或组件" aria-label="搜索页面或组件"
        role="combobox" aria-controls="page-results" aria-expanded="true" autocomplete="off"
        :aria-activedescendant="results.length ? 'page-' + current : undefined"
        @input="current = 0" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="!$event.isComposing && choose(results[current])">
      <button aria-label="关闭搜索" @click="menu.close()"><UiIcon name="close" /></button>
    </div>
    <div id="page-results" role="listbox" aria-label="匹配的页面">
      <div v-for="(item,index) in results" :id="'page-' + index" :key="item.key" role="option"
        :aria-selected="index === current" @mousemove="current = index" @click="choose(item)">
        <ColorIcon :name="item.icon" /><span>{{ item.title }}<small>{{ item.description }}</small></span>
        <UiIcon name="arrowRight" />
      </div>
    </div>
    <p v-if="!results.length" class="empty" role="status">没有匹配的页面</p>
  </dialog>
</template>

<style scoped>
.page-nav {
  position: sticky;
  top: 12px;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px 6px 6px;
  border-radius: 23px;
  border-color: var(--line);
  --glass-bg: var(--nav-bg, color-mix(in srgb, var(--nav-surface) 88%, transparent));
  --glass-liquid-blur: 20px;
  --glass-liquid-saturate: 110%;
  --glass-sheen: 5%;
  --glass-refraction: 0px;
  --glass-specular: 36%;
  --glass-elevation: 0 4px 16px #111d310d;
}
nav { display: flex; gap: 4px; }
nav a, .find-page, .find-input button {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 7px;
  border: 1px solid transparent;
  background: none;
  color: inherit;
  font-weight: 550;
  text-decoration: none;
  min-height: 42px;
  padding-inline: clamp(10px,1.1vw,18px);
  border-radius: 17px;
  white-space: nowrap;
}
.find-page .ui-icon { width: 18px; height: 18px; }
nav a:hover, .find-page:hover { background: var(--nav-hover); }
nav [aria-current] {
  background: var(--nav-highlight);
  color: var(--accent);
  font-weight: 700;
}
.find-page { margin-left: auto; padding-inline: 9px; font-size: 13px; }
kbd { padding: 1px 5px; border: 1px solid var(--field-border); border-radius: 6px; font: inherit; font-size: 11px; background: var(--nav-hover); }
.page-finder { padding: 10px; width: min(510px,calc(100% - 28px)); }
.find-input { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; padding: 0 2px 8px 12px; border-bottom: 1px solid var(--line); }
.find-input input[type=text] { flex: 1; background: none; border: 0; font-size: 16px; padding-inline: 6px; }
.find-input button { padding: 8px; }
.find-input button:hover { background: var(--surface-subtle); }
[role=listbox] { max-height: 56vh; overflow: auto; }
[role=option] { display: flex; align-items: center; gap: 14px; padding: 10px 14px; border-radius: 11px; cursor: pointer; }
[role=option] .ui-icon:last-child { margin-left: auto; width: 16px; }
[aria-selected=true] { color: var(--accent); background: color-mix(in srgb, var(--accent) 10%,var(--surface)); }
@media (max-width: 1170px) {
  .find-page span, kbd { display: none; }
  nav { flex: 1; }
  nav a { flex: 1; padding-inline: 4px; }
  .page-nav { padding-right: 6px; gap: 4px; }
}
@media (max-width: 980px) {
  nav a { gap: 4px; padding-inline: 1px; }
  nav a .color-icon { width: 18px; height: 18px; }
  .wide-label { display:none; }
}
@media (max-width: 650px) {
  nav a .color-icon { width: 21px; height: 21px; }
  .page-nav { top: 6px; border-radius: 18px; padding: 4px; gap: 0; }
  nav { gap: 0; }
  nav a {
    flex-direction: column;
    gap: 3px;
    min-height: 52px;
    font-size: 12px;
    line-height: 1.25;
    border-radius: 14px;
    padding-inline: 0;
  }
  nav a:first-child, nav a:last-child { flex-grow: 1.35; }
  .find-page { padding: 0; width: 38px; }
}
@media (max-width: 360px) {
  .find-page { width: 32px; }
}
@media (forced-colors: active), (prefers-contrast: more) {
  [aria-current], [aria-selected=true] { outline: 2px solid currentColor; outline-offset: -3px; }
}
</style>
