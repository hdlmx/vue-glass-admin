<script setup>
import { computed, ref, watch } from 'vue'
import UiIcon from '../components/UiIcon.vue'

const materials = [
  ['EL-1024', '数字温度传感器', '苏州 · A01', 860, 1000],
  ['ME-3018', '精密滚珠轴承', '宁波 · B03', 120, 600],
  ['PK-2051', '防静电周转箱', '广州 · C02', 324, 400],
  ['EL-1032', '微型限位开关', '苏州 · A04', 0, 300],
  ['ME-3026', '气动快速接头', '宁波 · B05', 1200, 2000],
  ['PK-2063', '可回收托盘', '广州 · C06', 36, 200],
  ['EL-1048', '光电接近开关', '苏州 · A02', 210, 500],
  ['ME-3035', '不锈钢导轨', '宁波 · B08', 84, 100],
  ['PK-2074', '防震缓冲垫', '广州 · C03', 280, 2000],
  ['EL-1067', '压力变送器', '苏州 · A06', 192, 300],
  ['ME-3041', '聚氨酯密封圈', '宁波 · B01', 0, 1200],
  ['PK-2085', '折叠式物流箱', '广州 · C05', 96, 150],
  ['EL-1072', '端子连接器', '苏州 · A08', 1500, 2000],
  ['ME-3056', '铝合金联轴器', '宁波 · B07', 42, 200],
  ['PK-2091', '蜂窝纸护角', '广州 · C04', 460, 1000],
].map(([code, name, location, quantity, target]) => ({
  code, name, location, quantity, target,
  percent: Math.round(quantity / target * 100),
  status: quantity === 0 ? '缺货' : quantity < target * .3 ? '待补货' : '正常',
}))

const query = ref('')
const status = ref('')
const direction = ref(0)
const page = ref(1)
const pageSize = 6
const selected = ref(new Set())
const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  const matches = materials.filter(row =>
    (!status.value || row.status === status.value) &&
    [row.code, row.name, row.location].some(field => field.toLowerCase().includes(term))
  )
  if (direction.value) matches.sort((a, b) => direction.value * (a.quantity - b.quantity))
  return matches
})
const pageCount = computed(() => Math.ceil(filtered.value.length / pageSize))
const rows = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const checkedCount = computed(() => rows.value.filter(row => selected.value.has(row.code)).length)
watch([query, status], () => {
  page.value = 1
  selected.value.clear()
})

function sortQuantity() {
  direction.value = direction.value === 1 ? -1 : 1
  page.value = 1
}

function selectPage(checked) {
  for (const { code } of rows.value) {
    if (checked) selected.value.add(code)
    else selected.value.delete(code)
  }
}

function exportCsv() {
  const items = filtered.value.filter(row => !selected.value.size || selected.value.has(row.code))
  const lines = items.map(row => [row.code, row.name, row.location, row.quantity, row.target, row.percent + '%', row.status].join(','))
  lines.unshift('物料编码,物料名称,仓位,当前库存,目标库存,库存水位,库存状态')
  const link = document.createElement('a')
  link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + lines.join('\r\n'))
  link.download = '物料库存.csv'
  link.click()
}
</script>

<template>
  <section class="panel inventory" aria-label="物料库存">
    <header>
      <div class="heading">
        <h2>物料库存</h2>
        <small aria-live="polite">共 {{ filtered.length }} 项</small>
      </div>
      <div class="stock-filters">
        <label class="search">
          <UiIcon name="search" />
          <input v-model="query" type="search" aria-label="搜索物料" placeholder="物料、编码或仓位" />
        </label>
        <select v-model="status" aria-label="库存状态">
          <option value="">全部状态</option>
          <option>正常</option>
          <option>待补货</option>
          <option>缺货</option>
        </select>
      </div>
      <button class="primary-button export" :disabled="!rows.length" @click="exportCsv">
        <UiIcon name="download" />{{ selected.size ? '导出已选 (' + selected.size + ')' : '导出 CSV' }}
      </button>
    </header>

    <table aria-label="物料库存明细">
      <thead>
        <tr>
          <th scope="col" class="select-cell">
            <label>
              <input type="checkbox" aria-label="全选本页" :disabled="!rows.length"
                :checked="rows.length > 0 && checkedCount === rows.length"
                :indeterminate="checkedCount > 0 && checkedCount < rows.length"
                @change="selectPage($event.target.checked)" />
            </label>
          </th>
          <th scope="col">物料名称 / 编码</th>
          <th scope="col" class="location">仓位</th>
          <th scope="col" class="quantity" :aria-sort="direction === 1 ? 'ascending' : direction === -1 ? 'descending' : 'none'">
            <button @click="sortQuantity">当前库存
              <span v-if="direction" aria-hidden="true">{{ direction === 1 ? '↑' : '↓' }}</span>
              <UiIcon v-else name="sort" />
            </button>
          </th>
          <th scope="col" class="level">库存水位</th>
          <th scope="col" class="state">状态</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.code" :class="{ chosen: selected.has(row.code) }" :data-stock="row.status">
          <td class="select-cell">
            <label><input v-model="selected" type="checkbox" :value="row.code" :aria-label="'选择' + row.name" /></label>
          </td>
          <td class="material"><strong>{{ row.name }}</strong><small>{{ row.code }}</small></td>
          <td class="location">{{ row.location }}</td>
          <td class="quantity">{{ row.quantity.toLocaleString('zh-CN') }}</td>
          <td class="level">
            <div :title="'目标库存 ' + row.target">
              <span aria-hidden="true"><i :style="{ width: row.percent + '%' }"></i></span>{{ row.percent }}%
            </div>
          </td>
          <td class="state"><span class="badge">{{ row.status }}</span></td>
        </tr>
      </tbody>
    </table>

    <div v-if="!rows.length" class="empty" role="status">
      <UiIcon name="package" />
      <p>没有匹配的物料</p>
      <button class="text-button" @click="query = ''; status = ''">重置筛选</button>
    </div>
    <footer v-else>
      <div class="summary" aria-live="polite">
        <template v-if="selected.size">
          已选 {{ selected.size }} 项
          <button class="text-button" @click="selected.clear()">清空选择</button>
        </template>
        <span v-else>库存水位低于目标的 30% 时提示补货</span>
      </div>
      <nav aria-label="库存分页">
        <button :disabled="page === 1" aria-label="上一页" @click="page--"><UiIcon name="chevronLeft" /></button>
        <button v-for="n in pageCount" :key="n" :aria-current="page === n ? 'page' : undefined"
          :aria-label="'第 ' + n + ' 页'" @click="page = n">{{ n }}</button>
        <button :disabled="page === pageCount" aria-label="下一页" @click="page++"><UiIcon name="chevronRight" /></button>
      </nav>
    </footer>
  </section>
</template>

<style scoped>
.inventory { container-type: inline-size; font-variant-numeric: tabular-nums; }
header, .heading, .stock-filters, .export, footer, nav, nav button, .summary {
  display: flex;
  align-items: center;
  gap: 8px;
}
header, footer { padding: 18px 20px; flex-wrap: wrap; }
.heading { margin-right: auto; align-items: baseline; }
.stock-filters { min-width: 0; }
.search input[type=search] { width: 212px; }
select { min-width: 108px; }
.export { min-height: 40px; padding-inline: 14px; }
.export .ui-icon, nav .ui-icon { width: 17px; }
.export:disabled { filter: none; }

table { width: 100%; border-collapse: collapse; text-align: left; }
tr { border-block-start: 1px solid var(--line); --tone: var(--status-done); }
tr[data-stock=待补货] { --tone: var(--status-pending); }
tr[data-stock=缺货] { --tone: var(--status-returned); }
th, td { padding: 12px 10px; }
th { background: var(--surface-subtle); color: var(--muted); font-size: 13px; font-weight: 550; padding-block: 0; }
th button {
  display: inline-flex;
  align-items: center;
  padding: 0;
  min-height: 44px;
  gap: 4px;
  border: none;
  background: none;
}
th button:hover, th[aria-sort=ascending], th[aria-sort=descending] { color: var(--accent); }
th .ui-icon, th button span { width: 16px; }
.select-cell { width: 48px; padding: 0; }
.select-cell label { display: grid; place-items: center; min-height: 44px; cursor: pointer; }
input[type=checkbox] { cursor: pointer; }
tbody tr:hover { background: var(--surface-subtle); }
tbody tr.chosen { background: color-mix(in srgb, var(--accent) 8%, var(--surface)); }
.material strong, td.quantity { font-weight: 600; }
.location { color: var(--muted); }
.quantity { text-align: right; }
.level { width: 24%; padding-left: clamp(12px, 4cqi, 48px); }
.level div { display: grid; grid-template-columns: 1fr 40px; gap: 6px; text-align: right; align-items: center; font-size: 13px; }
.level span, .level i { height: 6px; border-radius: 6px; display: block; }
.level span { background: var(--line); }
.level i { background: var(--tone); }
.state { width: 14%; text-align: center; white-space: nowrap; }
.empty, footer { border-top: 1px solid var(--line); }
.empty .ui-icon { width: 32px; height: 32px; margin-bottom: 6px; }
footer { justify-content: space-between; padding-block: 13px; }
.summary { font-size: 13px; color: var(--muted); }
nav { gap: 4px; }
nav button { justify-content: center; border: 0; background: none; min-width: 36px; height: 36px; border-radius: 10px; }
nav button:hover:enabled { background: var(--surface-subtle); }
nav [aria-current], nav [aria-current]:hover:enabled { background: var(--primary); color: white; }

@container (max-width: 720px) {
  header, footer { padding: 14px; }
  .stock-filters { order: 1; width: 100%; }
  .search { flex: 1; }
  .search input[type=search] { width: 100%; }
  th, td { padding-inline: 6px; }
  .select-cell { width: 40px; }
  .level { padding-left: 10px; }
}
@container (max-width: 560px) {
  .export { font-size: 13px; padding-inline: 10px; gap: 5px; }
  .stock-filters select { min-width: 94px; font-size: 13px; }
  .search input[type=search] { font-size: 16px; }
  .search input::placeholder { font-size: 12px; }
  table, thead, tbody { display: block; }
  tr {
    display: grid;
    grid-template-columns: 40px minmax(0,1fr) 90px;
    align-items: center;
    gap: 4px;
    padding-right: 14px;
  }
  thead tr { background: var(--surface-subtle); }
  tbody tr { padding-block: 11px; }
  th, td { padding: 0; }
  th.location, th.level, th.state { position: absolute; clip-path: inset(50%); width: 1px; overflow: hidden; }
  td.select-cell { grid-column: 1; grid-row: 1/4; }
  .material { grid-column: 2; grid-row: 1/3; }
  td.location { grid-area: 3/2; font-size: 12px; }
  td.quantity { grid-area: 1/3; }
  td.level { grid-area: 2/3; width: auto; padding: 0; }
  td.level div { font-size: 12px; grid-template-columns: 1fr 32px; }
  td.state { grid-area: 3/3; width: auto; text-align: right; }
  .badge { padding: 1px 6px; }
  footer { justify-content: center; }
  .summary { justify-content: center; width: 100%; }
  nav button { width: 42px; height: 42px; }
}
</style>
