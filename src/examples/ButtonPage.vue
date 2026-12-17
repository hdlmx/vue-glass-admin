<script setup>
import { computed, onUnmounted, ref } from 'vue'
import GlassButton from '../components/GlassButton.vue'
import UiIcon from '../components/UiIcon.vue'

const controls = [
  { key: 'style', label: '样式', choices: ['液态玻璃', '实色', '描边', '文字'] },
  { key: 'size', label: '尺寸', choices: ['小号', '中号', '大号'] },
  { key: 'icon', label: '图标', choices: ['居左', '居右', '无图标'] },
]
const heights = { 小号: 36, 中号: 44, 大号: 52 }
const defaults = { style: '液态玻璃', size: '中号', icon: '居左' }
const config = ref({ ...defaults })
const clicks = ref(0)
function resetPreview() {
  config.value = { ...defaults }
  clicks.value = 0
}

const draft = ref('未保存')
const tools = ref([
  { icon: 'star', label: '收藏', active: true, tone: 'var(--status-pending)' },
  { icon: 'heart', label: '喜欢', active: false, tone: 'var(--status-returned)' },
  { icon: 'bell', label: '提醒', active: false, tone: 'var(--accent)' },
])
const activeTools = computed(() => tools.value.filter(tool => tool.active).map(tool => tool.label).join('、'))
const view = ref('grid')
const syncState = ref('idle')
let timer
function sync() {
  syncState.value = 'loading'
  timer = setTimeout(() => { syncState.value = 'done' }, 1400)
}
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div class="demo-stack button-page">
    <section class="panel demo-panel">
      <header class="demo-heading">
        <h2>实时预览</h2>
        <button class="text-button" @click="resetPreview"><UiIcon name="reset" />恢复默认</button>
      </header>
      <div class="playground">
        <div class="preview">
          <component :is="config.style === '液态玻璃' ? GlassButton : 'button'"
            type="button" :variant="config.style === '液态玻璃' ? 'prominent' : undefined"
            class="sample" :class="{ 'primary-button': config.style === '实色', outline: config.style === '描边', 'text-button': config.style === '文字' }"
            :style="{ '--height': heights[config.size] + 'px' }" @click="clicks++">
            <UiIcon v-if="config.icon === '居左'" name="send" />
            提交审批
            <UiIcon v-if="config.icon === '居右'" name="send" />
          </component>
          <small role="status">高度 {{ heights[config.size] }} px　·　已点击 {{ clicks }} 次</small>
        </div>
        <div class="settings">
          <div v-for="control in controls" :key="control.key" class="setting">
            <span>{{ control.label }}</span>
            <div class="segments" role="group" :aria-label="control.label">
              <button v-for="option in control.choices" :key="option"
                :aria-pressed="config[control.key] === option" @click="config[control.key] = option">
                {{ option }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="samples">
      <section class="panel demo-panel">
        <h2>操作层级</h2>
        <div class="actions">
          <button class="primary-button" :disabled="draft !== '未保存'" @click="draft = '已保存'">
            <UiIcon name="save" />保存
          </button>
          <button class="outline" :disabled="draft === '未保存'" @click="draft = '未保存'">
            {{ draft === '已删除' ? '恢复' : '撤销' }}
          </button>
          <button class="danger" :disabled="draft === '已删除'" @click="draft = '已删除'">
            <UiIcon name="trash" />删除
          </button>
        </div>
        <p role="status">示例草稿 · {{ draft }}</p>
      </section>

      <section class="panel demo-panel">
        <h2>图标开关</h2>
        <div class="actions">
          <button v-for="tool in tools" :key="tool.icon" class="icon-toggle" :style="{ '--tone': tool.tone }"
            :aria-pressed="tool.active" :aria-label="tool.label" :title="tool.label" @click="tool.active = !tool.active">
            <UiIcon :name="tool.icon" />
          </button>
        </div>
        <p role="status">{{ activeTools ? activeTools + '已开启' : '全部已关闭' }}</p>
      </section>

      <section class="panel demo-panel">
        <h2>分段按钮</h2>
        <div class="actions">
          <div class="segments" role="group" aria-label="视图">
            <button :aria-pressed="view === 'grid'" @click="view = 'grid'"><UiIcon name="grid" />网格</button>
            <button :aria-pressed="view === 'list'" @click="view = 'list'"><UiIcon name="list" />列表</button>
          </div>
          <span class="miniature" :class="{ list: view === 'list' }" aria-hidden="true"><i v-for="n in 4" :key="n"></i></span>
        </div>
        <p role="status">当前视图 · {{ view === 'grid' ? '网格' : '列表' }}</p>
      </section>

      <section class="panel demo-panel">
        <h2>加载与禁用</h2>
        <div class="actions">
          <button class="primary-button" :disabled="syncState === 'loading'" :aria-busy="syncState === 'loading'" @click="sync">
            <span v-if="syncState === 'loading'" class="spinner" aria-hidden="true"></span>
            <UiIcon v-else :name="syncState === 'done' ? 'check' : 'reset'" />
            {{ syncState === 'loading' ? '同步中…' : syncState === 'done' ? '再次同步' : '同步数据' }}
          </button>
          <button class="outline" disabled><UiIcon name="download" />导出</button>
        </div>
        <p role="status">{{ syncState === 'loading' ? '正在同步示例数据…' : syncState === 'done' ? '示例数据已同步' : '导出功能已禁用' }}</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.button-page { container-type: inline-size; }
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 42px;
  white-space: nowrap;
  font-weight: 600;
}
.ui-icon { width: 18px; height: 18px; }
.playground, .samples { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.playground { gap: 28px; }
.preview {
  display: grid;
  place-items: center;
  position: relative;
  min-height: 182px;
  border-radius: 15px;
  background:
    radial-gradient(ellipse at 8% 12%, color-mix(in srgb, var(--status-approved) 22%, transparent), transparent 67%),
    radial-gradient(ellipse at 94% 94%, color-mix(in srgb, var(--violet) 20%, transparent), transparent 65%),
    var(--surface-subtle);
}
.preview small { position: absolute; bottom: 17px; color: var(--ink); font-variant-numeric: tabular-nums; }
.preview .sample {
  min-height: var(--height);
  font-size: calc(14px + (var(--height) - 44px) / 4);
  padding-inline: calc(var(--height) / 2);
}
.sample .ui-icon { width: 1.3em; height: 1.3em; }
.settings { display: grid; gap: 14px; align-content: center; }
.setting { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 18px; color: var(--muted); }
.segments { display: flex; background: var(--surface-subtle); padding: 3px; border-radius: 13px; }
.segments button {
  flex: 1;
  background: none;
  border: 1px solid transparent;
  border-radius: 10px;
  color: var(--muted);
  min-height: 36px;
  font-size: 13px;
  padding-inline: 8px;
}
.segments button:hover { color: var(--ink); }
.segments button[aria-pressed=true] { color: var(--accent); background: var(--surface); border-color: var(--line); }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 20px 0 14px; }
.actions .segments button { padding-inline: 17px; }
.actions + p { color: var(--muted); font-size: 13px; }
.outline, .danger, .icon-toggle { border: 1px solid var(--field-border); border-radius: 12px; background: var(--surface); padding: 0 16px; }
.danger { color: color-mix(in srgb, var(--status-returned) 58%, var(--ink)); background: color-mix(in srgb, var(--status-returned) 12%, var(--surface)); border-color: transparent; }
.icon-toggle { width: 44px; height: 44px; border-radius: 50%; padding: 0; color: var(--muted); }
.icon-toggle .ui-icon { width: 20px; height: 20px; }
.icon-toggle[aria-pressed=true] {
  border-color: transparent;
  color: color-mix(in srgb, var(--tone) 82%, var(--ink));
  background: color-mix(in srgb, var(--tone) 14%, var(--surface));
}
.icon-toggle[aria-pressed=true] .ui-icon { fill: currentColor; }
.outline:enabled:hover, .icon-toggle:hover { border-color: var(--accent); color: var(--accent); }
.danger:enabled:hover { border-color: var(--status-returned); }
.miniature { display: grid; grid-template-columns: 1fr 1fr; width: 52px; height: 32px; gap: 4px; margin-left: auto; }
.miniature.list { grid-template-columns: 1fr; }
.miniature i { background: color-mix(in srgb, var(--accent) 38%, var(--surface)); border-radius: 3px; }
.spinner { width: 18px; height: 18px; border: 2px solid; border-right-color: transparent; border-radius: 50%; animation: spin .7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
@media (forced-colors: active) { button[aria-pressed=true] { outline: 2px solid Highlight; } }
@container (max-width: 784px) {
  .playground { grid-template-columns: minmax(0, 1fr); gap: 18px; }
  .preview { min-height: 148px; }
}
@container (max-width: 684px) {
  .samples { grid-template-columns: minmax(0, 1fr); }
  .segments button { min-height: 40px; }
}
@container (max-width: 370px) {
  .setting { gap: 8px; font-size: 13px; }
  .segments button { padding-inline: 4px; font-size: 12px; }
  .actions { gap: 8px; }
  .actions button:not(.icon-toggle) { padding-inline: 12px; }
}
</style>
