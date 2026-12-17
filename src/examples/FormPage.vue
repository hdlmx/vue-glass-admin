<script setup>
import { computed, ref } from 'vue'
import ColorIcon from '../components/ColorIcon.vue'
import UiIcon from '../components/UiIcon.vue'

function localDate(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-')
}

const blank = {
  title: '', category: '设备采购', department: '仓储部', delivery: '',
  quantity: 1, price: '', priority: '常规', report: false, notify: true, notes: '',
}
const example = {
  ...blank, title: '仓库手持扫码终端', delivery: localDate(7), quantity: 8, price: 1280,
  report: true, notes: '需兼容现有仓储系统，随货附充电底座。',
}
const request = ref({ ...example })
const isExample = computed(() => Object.keys(example).every(key => request.value[key] === example[key]))
const attempted = ref(false)
const submitted = ref(false)
const today = localDate()
const currency = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' })
const errors = computed(() => {
  const { title, delivery, quantity, price } = request.value
  const issues = {}
  if (!title.trim()) issues.title = '请输入采购事项'
  if (!delivery || delivery < today) issues.delivery = '请选择今天或之后的日期'
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9999) issues.quantity = '请输入 1 至 9999 的整数'
  if (!Number.isFinite(price) || price <= 0 || price > 9999999.99 || Math.round(price * 100) / 100 !== price) {
    issues.price = '金额须大于 0 且低于一千万元，最多两位小数'
  }
  return issues
})
const total = computed(() => {
  if (errors.value.price || errors.value.quantity) return null
  return Math.round(request.value.price * 100) * request.value.quantity / 100
})

function populate(data) {
  request.value = { ...data }
  attempted.value = false
  submitted.value = false
}
function submit(event) {
  attempted.value = true
  const invalid = Object.keys(errors.value)[0]
  if (invalid) {
    event.currentTarget.elements.namedItem(invalid).focus()
    return
  }
  submitted.value = true
}
</script>

<template>
  <form class="request" novalidate @submit.prevent="submit" @input="submitted = false" @reset.prevent="populate(blank)">
    <section class="panel demo-panel">
      <div class="demo-heading">
        <h2>采购申请</h2>
        <button type="button" class="text-button" :disabled="isExample" @click="populate(example)">
          <UiIcon name="edit" />填入示例
        </button>
      </div>
      <div class="field-grid">
        <div class="field">
          <label for="request-title">采购事项</label>
          <input id="request-title" v-model="request.title" name="title" required maxlength="60"
            placeholder="输入物品或服务名称" :aria-invalid="attempted && !!errors.title" aria-describedby="title-error">
          <small id="title-error" v-if="attempted && errors.title">{{ errors.title }}</small>
        </div>
        <label class="field">采购类别
          <select v-model="request.category">
            <option>设备采购</option><option>生产耗材</option><option>办公用品</option><option>技术服务</option>
          </select>
        </label>
        <label class="field">申请部门
          <select v-model="request.department">
            <option>仓储部</option><option>生产部</option><option>行政部</option><option>研发部</option>
          </select>
        </label>
        <div class="field">
          <label for="request-date">期望到货日期</label>
          <input id="request-date" v-model="request.delivery" type="date" name="delivery" required :min="today"
            :aria-invalid="attempted && !!errors.delivery" aria-describedby="date-error">
          <small id="date-error" v-if="attempted && errors.delivery">{{ errors.delivery }}</small>
        </div>
        <div class="field">
          <label for="request-quantity">采购数量</label>
          <input id="request-quantity" v-model="request.quantity" type="number" name="quantity" inputmode="numeric"
            required min="1" max="9999" :aria-invalid="attempted && !!errors.quantity" aria-describedby="quantity-error">
          <small id="quantity-error" v-if="attempted && errors.quantity">{{ errors.quantity }}</small>
        </div>
        <div class="field">
          <label for="request-price">预估单价（元）</label>
          <input id="request-price" v-model="request.price" type="number" name="price" inputmode="decimal" required
            min="0.01" max="9999999.99" step="0.01" placeholder="0.00" :aria-invalid="attempted && !!errors.price" aria-describedby="price-error">
          <small id="price-error" v-if="attempted && errors.price">{{ errors.price }}</small>
        </div>
      </div>
      <fieldset>
        <legend>优先级</legend>
        <div class="choices">
          <label v-for="level in ['常规', '加急']" :key="level">
            <input v-model="request.priority" type="radio" name="priority" :value="level">{{ level }}
          </label>
        </div>
      </fieldset>
      <div class="field">
        <div class="note-line">
          <label for="request-notes">备注</label>
          <small>{{ request.notes.length }} / 200</small>
        </div>
        <textarea id="request-notes" v-model="request.notes" rows="3" maxlength="200" placeholder="补充规格或交付要求"></textarea>
      </div>
      <div class="choices options">
        <label><input v-model="request.report" type="checkbox">需要验收报告</label>
        <label>到货提醒<input v-model="request.notify" class="switch" type="checkbox" role="switch"></label>
      </div>
    </section>

    <section class="panel demo-panel summary">
      <div class="demo-heading">
        <h2>申请摘要</h2>
        <ColorIcon name="orders" />
      </div>
      <div class="estimate">
        <small>预估总金额</small>
        <strong>{{ total === null ? '—' : currency.format(total) }}</strong>
        <span v-if="total !== null">{{ request.quantity }} × {{ currency.format(request.price) }}</span>
      </div>
      <dl>
        <div><dt>采购事项</dt><dd>{{ request.title.trim() || '待填写' }}</dd></div>
        <div><dt>采购类别</dt><dd>{{ request.category }}</dd></div>
        <div><dt>申请部门</dt><dd>{{ request.department }}</dd></div>
        <div><dt>期望到货</dt><dd>{{ request.delivery || '待选择' }}</dd></div>
        <div><dt>优先级</dt><dd>{{ request.priority }}</dd></div>
        <div><dt>验收报告</dt><dd>{{ request.report ? '需要' : '无需' }}</dd></div>
        <div><dt>到货提醒</dt><dd>{{ request.notify ? '开启' : '关闭' }}</dd></div>
      </dl>
      <p role="status" :class="{ success: submitted }">
        <template v-if="submitted"><UiIcon name="checkCircle" />模拟提交成功</template>
        <template v-else-if="attempted && Object.keys(errors).length">请检查标红的字段</template>
        <template v-else>仅供演示，提交后不会创建采购单</template>
      </p>
      <footer>
        <button type="reset" class="text-button"><UiIcon name="reset" />重置</button>
        <button type="submit" class="primary-button" :disabled="submitted">模拟提交</button>
      </footer>
    </section>
  </form>
</template>

<style scoped>
.request {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(298px, 1fr);
  align-items: start;
  gap: 16px;
}
.text-button, .summary p {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.text-button .ui-icon { width: 16px; }
.demo-heading .text-button { margin: -5px -8px -5px 0; }
.field-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 16px; align-items: start; }
.field { min-width: 0; display: grid; gap: 6px; grid-template-columns: minmax(0,1fr); }
.field, .field label, legend { font-weight: 550; }
.field input, .field select, .field textarea { width: 100%; font-weight: 400; }
.field textarea {
  font: inherit;
  font-weight: 400;
  color: inherit;
  resize: vertical;
  border: 1px solid var(--field-border);
  border-radius: 11px;
  background: var(--surface-subtle);
  padding: 9px 11px;
}
textarea::placeholder { color: var(--muted); }
.field input[aria-invalid=true] { border-color: var(--status-returned); }
.field > small { color: color-mix(in srgb, var(--status-returned) 65%, var(--ink)); }
fieldset { margin: 16px 0; padding: 0; border: 0; }
legend { padding: 0; }
.choices, .note-line { display: flex; flex-wrap: wrap; gap: 4px 24px; }
.choices label { display: flex; align-items: center; gap: 7px; cursor: pointer; min-height: 38px; }
.choices input { accent-color: var(--primary); margin: 0; width: 16px; height: 16px; min-height: 0; padding: 0; cursor: pointer; }
.options, .note-line { justify-content: space-between; align-items: center; }
.options { margin-top: 14px; padding-top: 10px; border-top: 1px solid var(--line); }
@media (forced-colors: none) {
  .choices .switch {
    appearance: none;
    width: 40px;
    height: 24px;
    border-radius: 16px;
    background: var(--switch-track, var(--muted));
    padding: 3px;
  }
  .switch::before {
    display: block;
    content: "";
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: white;
  }
  .switch:checked { background: var(--primary); }
  .switch:checked::before { transform: translateX(16px); }
}
@media (prefers-reduced-motion: no-preference) {
  .switch::before { transition: transform .18s; }
}
.summary { font-variant-numeric: tabular-nums; }
.estimate { padding: 16px; border-radius: 14px; background: color-mix(in srgb, var(--accent) 8%, var(--surface)); }
.estimate strong {
  display: block;
  font-size: clamp(24px, 2.4vw, 34px);
  letter-spacing: -.04em;
  color: var(--accent);
  overflow-wrap: anywhere;
}
.estimate span, dt, .summary p { font-size: 13px; color: var(--muted); }
dl { display: grid; gap: 14px; margin: 20px 0; border-bottom: 1px solid var(--line); padding-bottom: 20px; }
dl div { display: grid; grid-template-columns: auto minmax(0,1fr); gap: 12px; align-items: baseline; }
dd { margin: 0; text-align: right; overflow-wrap: anywhere; font-weight: 550; }
.summary p.success { color: color-mix(in srgb, var(--status-done) 66%, var(--ink)); font-weight: 600; }
footer { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
footer button { min-height: 44px; }
footer .primary-button { flex: 1; }
@media (max-width: 1000px) {
  .request { grid-template-columns: minmax(0,1fr); }
}
@media (max-width: 600px) {
  .field-grid { grid-template-columns: minmax(0,1fr); gap: 12px; }
  .field input, .field select, .field textarea { font-size: 16px; min-height: 44px; }
  .choices { column-gap: 12px; }
  .choices label { min-height: 44px; }
}
</style>
