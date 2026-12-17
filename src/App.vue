<script setup>
import { defineAsyncComponent, computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { mountGlassEffects } from './glass-effects'
import ColorIcon from './components/ColorIcon.vue'
import UiIcon from './components/UiIcon.vue'
import Workspace from './components/Workspace.vue'
import PageNav from './components/PageNav.vue'
import FormPage from './examples/FormPage.vue'
import ButtonPage from './examples/ButtonPage.vue'
import CardPage from './examples/CardPage.vue'
import TablePage from './examples/TablePage.vue'
import DialogPage from './examples/DialogPage.vue'

const business = [
  { key: 'overview', title: '运营总览', icon: 'overview', description: '采购指标、订单状态和近期采购单' },
  { key: 'orders', title: '采购订单', icon: 'orders', description: '新建、查找和审批采购单' },
  { key: 'suppliers', title: '供应商分析', icon: 'suppliers', description: '供应商排行和订单分布' },
]
const examples = [
  { key: 'forms', title: '表单', icon: 'form', description: '采购申请、输入校验和实时摘要', component: FormPage },
  { key: 'buttons', title: '按钮', icon: 'buttons', description: '样式、尺寸、图标和加载状态', component: ButtonPage },
  { key: 'cards', title: '卡片', icon: 'cards', description: '项目封面、进度和预算趋势', component: CardPage },
  { key: 'tables', title: '表格', icon: 'table', description: '库存筛选、排序和批量导出', component: TablePage },
  { key: 'dialogs', title: '对话框', heading: '对话框与反馈', icon: 'message', description: '确认弹窗、侧边抽屉和消息反馈', component: DialogPage },
]
const assistant = { key: 'assistant', title: 'AI 助手', icon: 'spark', description: '本地模拟对话与采购分析', component: defineAsyncComponent(() => import('./examples/Assistant.vue')) }
const pages = [...business, assistant, ...examples]
const route = ref(location.hash.slice(1))
const current = computed(() => pages.find(item => item.key === route.value) || business[0])
const workspace = ref(business[0].key)
const exampleIndex = computed(() => examples.indexOf(current.value))
function navigate(page) {
  location.hash = page.key
}
function stepExample(delta) {
  const index = (exampleIndex.value + delta + examples.length) % examples.length
  navigate(examples[index])
}
function updateRoute() {
  document.querySelectorAll('.layout dialog[open]').forEach(dialog => dialog.close())
  route.value = location.hash.slice(1)
  window.scrollTo(0, 0)
}
watch(current, page => {
  if (!page.component) workspace.value = page.key
  document.title = page.title + ' · 澄光采购运营台'
}, { immediate: true })

const opaque = ref(false)
const themeKey = 'chengguang-theme'
function loadTheme() {
  try { return localStorage.getItem(themeKey) === 'dark' } catch { return false }
}
const dark = ref(loadTheme())
watch(dark, value => {
  if (value) document.body.setAttribute('theme-mode', 'dark')
  else document.body.removeAttribute('theme-mode')
}, { immediate: true })
watch(dark, value => {
  try { localStorage.setItem(themeKey, value ? 'dark' : 'light') } catch {}
})
let releaseGlass
onMounted(() => {
  releaseGlass = mountGlassEffects()
  window.addEventListener('hashchange', updateRoute)
})
onUnmounted(() => {
  releaseGlass?.()
  window.removeEventListener('hashchange', updateRoute)
})
</script>

<template>
  <div class="layout" :class="{ opaque, dark }" :data-glass-optics="opaque ? 'off' : undefined">
    <aside class="sidebar">
      <a class="brand" href="#overview"><span class="logo" aria-hidden="true">澄</span><span>澄光<small>采购运营台</small></span></a>
      <nav aria-label="工作台导航" :style="{ '--active-index': business.indexOf(current) }">
        <button v-for="page in business" :key="page.key" :aria-current="current === page ? 'page' : undefined" @click="navigate(page)">
          <ColorIcon :name="page.icon" />{{ page.title }}
        </button>
      </nav>
      <div class="preferences">
        <button type="button" class="theme-toggle" aria-label="深色模式" :aria-pressed="dark" @click="dark = !dark">
          <ColorIcon :name="dark ? 'sun' : 'moon'" />{{ dark ? '切换浅色' : '切换深色' }}
        </button>
        <label class="preference"><input v-model="opaque" type="checkbox"> 减少透明度</label>
      </div>
    </aside>

    <main>
      <PageNav :pages="pages" :active="current.key" :workspace="workspace" />
      <component v-if="current === assistant" :is="assistant.component" />
      <template v-else-if="current.component">
        <header class="top">
          <div>
            <p class="breadcrumb">组件展示</p>
            <h1>{{ current.heading || current.title }}</h1>
          </div>
          <nav class="example-step" aria-label="切换示例">
            <button aria-label="上一个示例" @click="stepExample(-1)">
              <UiIcon name="chevronLeft" />
            </button>
            <span>{{ exampleIndex + 1 }} / {{ examples.length }}</span>
            <button aria-label="下一个示例" @click="stepExample(1)">
              <UiIcon name="chevronRight" />
            </button>
          </nav>
        </header>
        <component :is="current.component" />
      </template>
      <KeepAlive>
        <Workspace v-if="!current.component" :view="current.key" :title="current.title" />
      </KeepAlive>
    </main>
  </div>
</template>
