<script setup>
import { computed, ref } from 'vue'
import SupplierSculpture from './SupplierSculpture.vue'

const props = defineProps(['orders', 'money'])
defineEmits(['open-order'])
const mode = ref('amount')
const scope = ref('全部')
const vendor = ref('')
const states = ['待审批', '已批准', '已完成', '已退回']
const ranked = computed(() => {
  const groups = new Map()
  for (const row of props.orders) {
    if (scope.value !== '全部' && row.status !== scope.value) continue
    if (!groups.has(row.vendor)) groups.set(row.vendor, { name:row.vendor, amount:0, count:0, rows:[] })
    const group = groups.get(row.vendor)
    group.amount += row.amount
    group.count++
    group.rows.push(row)
  }
  return [...groups.values()].sort((a,b) => b[mode.value]-a[mode.value])
})
const active = computed(() => ranked.value.find(item => item.name === vendor.value) ?? ranked.value[0])
const total = computed(() => ranked.value.reduce((sum,item) => sum + item.amount,0))
const shares = computed(() => states.map((state,index) => ({
  state, index, count:active.value?.rows.filter(row => row.status === state).length ?? 0
})))
const ring = computed(() => {
  let start = 0
  if (!active.value) return 'var(--line)'
  return 'conic-gradient(' + shares.value.filter(item => item.count).map(item => {
    const end = start + item.count / active.value.count * 100
    const stop = 'var(--data-' + item.index + ') ' + start + '% ' + end + '%'
    start = end
    return stop
  }).join(',') + ')'
})
</script>

<template>
  <section class="supplier-page" aria-label="供应商分析">
    <section class="panel supplier-hero">
      <div>
        <h2>供应商采购分布</h2>
        <strong>{{ money(total) }}</strong>
        <p>{{ ranked.length }} 家供应商 · {{ scope }}订单</p>
      </div>
      <figure v-if="active" class="supplier-visual">
        <SupplierSculpture :shares="shares" />
        <figcaption>{{ active.name }} · 订单状态</figcaption>
      </figure>
      <label>订单状态
        <select v-model="scope">
          <option>全部</option>
          <option v-for="state in states" :key="state">{{ state }}</option>
        </select>
      </label>
    </section>
    <div class="supplier-grid">
      <section class="panel supplier-panel">
        <header>
          <h2>供应商排行</h2>
          <div class="supplier-segments" role="group" aria-label="排行维度">
            <button :aria-pressed="mode==='amount'" @click="mode='amount'">采购金额</button>
            <button :aria-pressed="mode==='count'" @click="mode='count'">订单数量</button>
          </div>
        </header>
        <p v-if="!ranked.length" class="empty">当前筛选条件下暂无订单</p>
        <button v-for="(item,index) in ranked" :key="item.name" class="supplier-row"
          :aria-pressed="active?.name===item.name" @click="vendor=item.name">
          <span class="supplier-rank">{{ String(index+1).padStart(2,'0') }}</span>
          <span>
            <span class="supplier-row-label">
              <b>{{ item.name }}</b>
              <span>{{ mode==='amount' ? money(item.amount) : item.count+' 单' }}</span>
            </span>
            <span class="supplier-track"><i :style="{width:(item[mode]/ranked[0][mode]*100)+'%'}"></i></span>
          </span>
        </button>
      </section>
      <section v-if="active" class="panel supplier-panel supplier-detail">
        <h2>{{ active.name }}</h2>
        <div class="supplier-ring" :style="{background:ring}" aria-hidden="true">
          <span><strong>{{ active.count }}</strong>订单</span>
        </div>
        <ul class="supplier-legend">
          <li v-for="item in shares" :key="item.state" :style="{'--dot':'var(--data-'+item.index+')'}">
            <span>{{ item.state }}</span><b>{{ item.count }}</b>
          </li>
        </ul>
        <h3>相关订单</h3>
        <button v-for="row in active.rows" :key="row.id" class="text-button supplier-order" @click="$emit('open-order',row)">
          <span>{{ row.title }}</span><span aria-hidden="true">↗</span>
        </button>
      </section>
    </div>
  </section>
</template>

<style scoped>
.supplier-page {
  --data-0: var(--status-pending);
  --data-1: var(--status-approved);
  --data-2: var(--status-done);
  --data-3: var(--status-returned);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.supplier-hero {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 20px 24px;
  margin-bottom: 14px;
}
.supplier-hero strong {
  display: block;
  margin: 6px 0;
  font-size: clamp(28px, 3vw, 40px);
  line-height: 1.15;
  letter-spacing: -.04em;
}
.supplier-hero p, .supplier-hero label, figcaption, .supplier-rank { color: var(--muted); }
.supplier-hero label { display: grid; gap: 6px; font-size: 13px; }
.supplier-hero select { min-width: 112px; color: var(--ink); font-size: 14px; }
.supplier-visual { flex: 1 1 154px; margin: 0; min-width: 0; text-align: center; }
.supplier-sculpture { height: 116px; pointer-events: none; }
figcaption { font-size: 12px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.opaque .supplier-visual, .supplier-visual:has(.supplier-sculpture:empty) { display: none; }
.supplier-grid {
  display: grid;
  grid-template-columns: minmax(0,1.5fr) minmax(290px,1fr);
  gap: 14px;
  align-items: start;
}
.supplier-panel { padding: 20px; }
.supplier-panel:only-child { grid-column: 1 / -1; }
.supplier-panel header, .supplier-row-label, .supplier-legend li, .supplier-order {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.supplier-panel header { flex-wrap: wrap; margin-bottom: 12px; }
.supplier-segments { display: flex; background: var(--surface-subtle); border-radius: 12px; padding: 3px; }
.supplier-segments button {
  border: 1px solid transparent;
  background: none;
  padding: 7px 12px;
  border-radius: 9px;
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
}
.supplier-segments button:hover { color: var(--ink); }
.supplier-segments button[aria-pressed=true] {
  color: var(--accent);
  border-color: var(--line);
  background: var(--surface);
}
.supplier-row {
  width: 100%;
  text-align: left;
  display: grid;
  grid-template-columns: 26px minmax(0,1fr);
  align-items: center;
  gap: 8px;
  border: 1px solid transparent;
  border-radius: 12px;
  padding: 12px 10px;
  background: none;
}
.supplier-row:hover { background: var(--surface-subtle); }
.supplier-row[aria-pressed=true] {
  background: color-mix(in srgb, var(--accent) 8%, var(--surface));
  border-color: color-mix(in srgb, var(--accent) 24%, var(--surface));
}
.supplier-row[aria-pressed=true] .supplier-rank { color: var(--accent); font-weight: 700; }
.supplier-row-label { flex-wrap: wrap; }
.supplier-track { display: block; height: 5px; border-radius: 8px; background: var(--line); margin-top: 8px; }
.supplier-track i { display: block; height: 100%; border-radius: inherit; background: var(--accent); }
.supplier-ring { display: grid; place-items: center; width: 138px; aspect-ratio: 1; margin: 18px auto; border-radius: 50%; }
.supplier-ring span {
  display: grid;
  place-content: center;
  text-align: center;
  width: 106px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--surface);
  color: var(--muted);
}
.supplier-ring strong { font-size: 30px; line-height: 1.2; color: var(--ink); }
.supplier-legend {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(2, minmax(0,1fr));
  gap: 10px 24px;
  padding: 0;
  margin: 0;
}
.supplier-legend li span::before {
  content: "";
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 7px;
  border-radius: 50%;
  background: var(--dot);
}
.supplier-detail h3 { margin: 18px 0 4px; padding-top: 16px; border-top: 1px solid var(--line); font-size: 15px; }
.supplier-order { width: 100%; padding-inline: 0; min-height: 42px; text-align: left; white-space: normal; }
@media (max-width: 980px) {
  .supplier-grid { grid-template-columns: minmax(0,1fr); }
}
@media (max-width: 840px), (forced-colors: active), (prefers-reduced-transparency: reduce) {
  .supplier-visual { display: none; }
}
@media (max-width: 680px) {
  .supplier-panel, .supplier-hero { padding: 15px; }
  .supplier-row { padding-inline: 6px; }
  .supplier-segments button { min-height: 40px; }
}
@media (forced-colors: active) {
  [aria-pressed=true] { outline: 2px solid Highlight; }
}
</style>
