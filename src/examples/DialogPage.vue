<script setup>
import { nextTick, onUnmounted, ref } from 'vue'
import UiIcon from '../components/UiIcon.vue'

const examples = [
  { id: 'notice', label: '消息提示', action: '查看报价', icon: 'info', tone: 'blue' },
  { id: 'confirm', label: '操作确认', action: '撤回申请', icon: 'warning', tone: 'orange' },
  { id: 'form', label: '表单弹窗', action: '编辑备注', icon: 'edit', tone: 'violet' },
  { id: 'drawer', label: '侧边抽屉', action: '查看详情', icon: 'drawer', tone: 'green' },
]
const messages = {
  green: { icon: 'checkCircle', label: '成功', text: '采购单已加入收藏' },
  orange: { icon: 'warning', label: '警告', text: '供应商报价即将到期' },
  red: { icon: 'close', label: '失败', text: '报价单上传失败，请重试' },
}
const originalNote = '请分批送至华东仓库，随货附质检单。'
const note = ref(originalNote)
const draft = ref('')
const withdrawn = ref(false)
const showBanner = ref(true)
const dialog = ref()
const active = ref('notice')
const toast = ref(null)
let timer

function dismiss() {
  clearTimeout(timer)
  toast.value = null
}
onUnmounted(dismiss)

function notify(tone, text = messages[tone].text) {
  dismiss()
  toast.value = { tone, text, icon: messages[tone].icon }
  timer = setTimeout(dismiss, 3500)
}

async function open(id) {
  dismiss()
  active.value = id
  draft.value = note.value
  await nextTick()
  dialog.value.showModal()
}

function confirm() {
  withdrawn.value = !withdrawn.value
  dialog.value.close()
  notify('green', withdrawn.value ? '已撤回示例申请' : '示例申请已重新提交')
}

function saveNote() {
  note.value = draft.value.trim()
  dialog.value.close()
  notify('green', note.value ? '采购备注已更新' : '采购备注已清空')
}

function reset() {
  note.value = originalNote
  withdrawn.value = false
  showBanner.value = true
  notify('green', '已恢复初始示例')
}
</script>

<template>
  <div class="demo-stack">
    <section class="panel demo-panel">
      <header class="demo-heading">
        <h2>弹窗预览</h2>
        <button class="text-button reset" @click="reset"><UiIcon name="reset" />重置示例</button>
      </header>
      <div class="examples">
        <button v-for="item in examples" :key="item.id" class="example" :data-tone="item.tone"
          aria-haspopup="dialog" @click="open(item.id)">
          <span class="preview" :class="item.id" aria-hidden="true">
            <span class="mini"><UiIcon :name="item.icon" /><i></i><b></b></span>
          </span>
          <span class="caption">
            <span>{{ item.label }}<small>{{ item.id === 'confirm' && withdrawn ? '重新提交' : item.action }}</small></span>
            <UiIcon name="arrowRight" />
          </span>
        </button>
      </div>
    </section>

    <section class="panel demo-panel">
      <header class="demo-heading"><h2>消息反馈</h2></header>
      <div v-if="showBanner" class="banner" data-tone="orange">
        <UiIcon name="warning" />
        <div><strong>报价有效期还剩 2 天</strong><p>北辰精密制造 · 华东生产线维护件</p></div>
        <button class="text-button" aria-haspopup="dialog" @click="open('notice')">查看报价</button>
        <button class="dismiss" aria-label="关闭通知" @click="showBanner = false"><UiIcon name="close" /></button>
      </div>
      <button v-else class="text-button reset" @click="showBanner = true"><UiIcon name="bell" />恢复通知</button>
      <div class="triggers">
        <strong>轻提示</strong>
        <button v-for="(item, tone) in messages" :key="tone" :data-tone="tone" @click="notify(tone)">
          <UiIcon :name="item.icon" />{{ item.label }}
        </button>
      </div>
    </section>

    <div role="status" aria-atomic="true">
      <div v-if="toast" class="toast" :data-tone="toast.tone">
        <UiIcon :name="toast.icon" />{{ toast.text }}
        <button class="dismiss" aria-label="关闭提示" @click="dismiss"><UiIcon name="close" /></button>
      </div>
    </div>

    <dialog ref="dialog" class="panel dialog" :class="{ sheet: active === 'drawer' }"
      aria-labelledby="example-dialog-title" closedby="any">
      <template v-if="active === 'notice'">
        <div class="symbol" data-tone="blue"><UiIcon name="info" /></div>
        <h2 id="example-dialog-title">供应商已报价</h2>
        <p>北辰精密制造为「华东生产线维护件」报价 <strong>¥48,600</strong>，含税及运费。报价有效期还剩 2 天。</p>
        <footer><button class="primary-button" @click="dialog.close()">知道了</button></footer>
      </template>
      <template v-else-if="active === 'confirm'">
        <div class="symbol" data-tone="orange"><UiIcon name="warning" /></div>
        <h2 id="example-dialog-title">{{ withdrawn ? '重新提交申请？' : '撤回采购申请？' }}</h2>
        <p>示例采购单 PO-260118 {{ withdrawn ? '将重新进入审批流程。' : '将停止审批，已填写的内容会保留。' }}</p>
        <footer>
          <button class="text-button" @click="dialog.close()">取消</button>
          <button class="primary-button" :class="{ danger: !withdrawn }" @click="confirm">{{ withdrawn ? '重新提交' : '确认撤回' }}</button>
        </footer>
      </template>
      <form v-else-if="active === 'form'" @submit.prevent="saveNote">
        <h2 id="example-dialog-title">编辑采购备注</h2>
        <p>PO-260118 · 华东生产线维护件</p>
        <label>备注<textarea v-model="draft" maxlength="120" rows="4" placeholder="填写交付要求或注意事项"></textarea></label>
        <small>{{ draft.length }} / 120</small>
        <footer>
          <button type="button" class="text-button" @click="dialog.close()">取消</button>
          <button type="submit" class="primary-button">保存备注</button>
        </footer>
      </form>
      <template v-else>
        <header class="demo-heading">
          <h2 id="example-dialog-title">采购单详情</h2>
          <button class="dismiss" aria-label="关闭详情" @click="dialog.close()"><UiIcon name="close" /></button>
        </header>
        <div class="summary">
          <span>示例单据 · PO-260118</span>
          <span class="badge" :data-state="withdrawn ? '已退回' : '待审批'">{{ withdrawn ? '已撤回' : '待审批' }}</span>
        </div>
        <h3>华东生产线维护件</h3>
        <strong class="total">¥48,600</strong>
        <dl>
          <dt>供应商</dt><dd>北辰精密制造</dd>
          <dt>采购部门</dt><dd>设备运维部</dd>
          <dt>下单日期</dt><dd>2026-12-09</dd>
          <dt>备注</dt><dd>{{ note || '暂无备注' }}</dd>
        </dl>
      </template>
    </dialog>
  </div>
</template>

<style scoped>
[data-tone=blue] { --tone: var(--status-approved); }
[data-tone=orange] { --tone: var(--status-pending); }
[data-tone=violet] { --tone: var(--violet); }
[data-tone=green] { --tone: var(--status-done); }
[data-tone=red] { --tone: var(--status-returned); }
.reset, .triggers, .triggers button, .toast, .banner { display: flex; align-items: center; gap: 10px; }
.reset .ui-icon, .triggers .ui-icon, .caption .ui-icon { width: 17px; }
.examples { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.example { padding: 0; background: none; border: 0; text-align: left; border-radius: 14px; }
.preview {
  height: 134px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: color-mix(in srgb, var(--tone) 11%, var(--surface-subtle));
}
.mini {
  display: grid;
  align-content: start;
  gap: 8px;
  width: 84px;
  padding: 10px;
  border-radius: 11px;
  background: var(--surface);
  color: var(--tone);
  box-shadow: 0 5px 16px #1020481c;
}
.mini i, .mini b { border-radius: 4px; background: var(--line); height: 5px; }
.mini b { background: currentColor; width: 22px; height: 9px; justify-self: end; }
.confirm b { box-shadow: -26px 0 0 var(--line); }
.form i { height: 17px; background: var(--surface-subtle); border: 1px solid var(--field-border); }
.drawer .mini { width: 62px; height: 100px; }
.drawer i { box-shadow: 0 10px 0 var(--line); }
.drawer b { margin-top: 16px; width: 100%; }
.caption, .summary { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.caption { padding: 12px 4px 0; font-weight: 600; }
.caption small { margin-top: 3px; font-weight: 400; }
.caption .ui-icon { color: var(--muted); }
.example:hover .caption, .example:hover .caption .ui-icon { color: var(--accent); }

.banner { padding: 14px; border-radius: 12px; background: color-mix(in srgb,var(--tone) 12%,var(--surface)); }
.banner p { font-size: 13px; color: var(--muted); }
.banner .text-button { margin-left: auto; }
.dismiss {
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 50%;
  color: var(--muted);
  background: none;
  border: 0;
  display: grid;
  place-items: center;
}
.dismiss:hover, .triggers button:hover { background: var(--surface-subtle); }
.triggers { margin-top: 20px; flex-wrap: wrap; }
.triggers strong { margin-right: auto; }
.triggers button { background: var(--surface); border: 1px solid var(--field-border); border-radius: 11px; min-height: 40px; padding: 0 14px; }
.banner > .ui-icon, .toast > .ui-icon, .triggers .ui-icon { color: var(--tone); }
.toast {
  position: fixed;
  z-index: 20;
  bottom: max(24px,env(safe-area-inset-bottom));
  left: 50%;
  translate: -50%;
  width: max-content;
  max-width: calc(100% - 24px);
  padding: 8px 8px 8px 18px;
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: 0 8px 32px #07112e30;
  border-radius: 18px;
}
.dialog .symbol {
  display: grid;
  place-items: center;
  color: var(--tone);
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: color-mix(in srgb,var(--tone) 12%,var(--surface));
  margin-bottom: 12px;
}
.dialog h2 { font-size: 20px; }
.dialog p { color: var(--muted); margin-top: 8px; }
.dialog strong { color: var(--ink); }
.dialog .danger { background: #b5324a; }
textarea {
  resize: vertical;
  width: 100%;
  padding: 10px;
  font: inherit;
  border-radius: 12px;
  border: 1px solid var(--field-border);
  background: var(--surface-subtle);
  color: var(--ink);
}
.dialog small { text-align: right; margin-top: 4px; }
.dialog.sheet {
  margin: 0 0 0 auto;
  width: min(420px, 96vw);
  height: 100%;
  max-height: 100%;
  border-radius: 22px 0 0 22px;
}
.summary { border-top: 1px solid var(--line); padding-top: 22px; font-size: 13px; color: var(--muted); }
.sheet h3 { margin: 12px 0 4px; font-size: 18px; }
.total { font-size: 32px; letter-spacing: -.04em; }
.sheet dl { border-top: 1px solid var(--line); padding-top: 18px; display: grid; grid-template-columns: auto 1fr; gap: 16px 28px; }
.sheet dt { color: var(--muted); }
.sheet dd { margin: 0; overflow-wrap: anywhere; white-space: pre-line; }
@media (prefers-reduced-motion: no-preference) {
  .mini { transition: transform .2s; }
  .example:hover .mini { transform: translateY(-4px); }
  .dialog[open], .toast { animation: appear .18s ease-out; }
  .dialog.sheet[open] { animation: slide .22s ease-out; }
}
@keyframes appear { from { transform: translateY(8px); opacity: 0; } }
@keyframes slide { from { transform: translateX(100%); } }
@media (max-width: 930px) {
  .examples { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 600px) {
  .examples { gap: 14px 10px; }
  .preview { height: 108px; }
  .drawer .mini { height: 94px; }
  .caption { padding: 8px 0 0; }
  .banner { display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: start; gap: 4px 8px; padding: 12px; }
  .banner .text-button { grid-area: 2 / 2; margin: 0; padding: 0; justify-self: start; }
  .banner .dismiss { grid-area: 1 / 3; margin: -7px; }
  .triggers { gap: 6px; }
  .triggers strong { width: 100%; margin-bottom: 4px; }
  .triggers button { padding: 0 6px; flex: 1; gap: 6px; min-height: 44px; justify-content: center; }
  textarea { font-size: 16px; }
}
</style>
