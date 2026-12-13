<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { mountGlassEffects } from './glass-effects'
import SupplierAnalysis from './components/SupplierAnalysis.vue'
import GlassCard from './components/GlassCard.vue'
import GlassButton from './components/GlassButton.vue'

const initial = [
  ['PO-260118','北辰精密制造','华东生产线维护件',48600,'待审批','2026-12-09'],
  ['PO-260117','海岚工业科技','仓储设备年度采购',128400,'已批准','2026-12-08'],
  ['PO-260116','森屿包装材料','华南周转包装补充',24500,'待审批','2026-12-08'],
  ['PO-260115','铂川电子','温控传感器首批',36700,'已批准','2026-12-07'],
  ['PO-260114','望山物流服务','区域运输年度续签',89000,'已完成','2026-12-06'],
  ['PO-260113','远澜自动化','分拣模块试点采购',56400,'已退回','2026-12-05'],
  ['PO-260112','海岚工业科技','搬运设备补充',19600,'已完成','2026-12-04'],
].map(([id, vendor, title, amount, status, date]) => ({ id, vendor, title, amount, status, date }))
const statuses = ['全部','待审批','已批准','已完成','已退回']
const storageKey = 'chengguang-orders-v1'
function loadOrders() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(stored) && stored.every(row => row && typeof row.id === 'string' && typeof row.vendor === 'string' && typeof row.title === 'string' && Number.isFinite(row.amount) && statuses.slice(1).includes(row.status) && typeof row.date === 'string')) return stored
  } catch {}
  return initial
}
const orders = ref(loadOrders())
watch(orders, value => {
  try { localStorage.setItem(storageKey, JSON.stringify(value)) } catch {}
}, { deep: true })
const view = ref('overview')
const viewTitles = { overview:'运营总览', orders:'采购订单', suppliers:'供应商分析' }
const query = ref('')
const status = ref('全部')
const page = ref(1)
const pageSize = 5
const ascending = ref(false)
const opaque = ref(false)
const themeKey = 'chengguang-theme'
function loadTheme() {
  try { return localStorage.getItem(themeKey) === 'dark' } catch { return false }
}
const dark = ref(loadTheme())
watch(dark, value => {
  try { localStorage.setItem(themeKey, value ? 'dark' : 'light') } catch {}
})
let releaseGlass
onMounted(() => { releaseGlass = mountGlassEffects() })
onUnmounted(() => releaseGlass?.())
const dialog = ref()
const mode = ref('create')
const selected = ref()
const feedback = ref('')
const form = ref({ vendor: '', title: '', amount: '' })
const money = value => new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(value)
const total = computed(() => orders.value.reduce((sum, row) => sum + row.amount, 0))
const pending = computed(() => orders.value.filter(row => row.status === '待审批').length)
const activeVendors = computed(() => new Set(orders.value.map(row => row.vendor)).size)
const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  return orders.value.filter(row => (status.value === '全部' || row.status === status.value)
    && [row.id,row.vendor,row.title].some(field => field.toLowerCase().includes(term)))
    .sort((a,b) => ascending.value ? a.amount-b.amount : b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
})
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const rows = computed(() => filtered.value.slice((page.value-1)*pageSize,page.value*pageSize))
const breakdown = computed(() => statuses.slice(1).map(label => ({ label, count: orders.value.filter(row => row.status === label).length })))
watch([query,status,ascending], () => { page.value = 1 })
watch(pageCount, count => { page.value = Math.min(page.value,count) })
async function openDialog(order) {
  selected.value = order
  mode.value = order ? 'detail' : 'create'
  form.value = { vendor:'', title:'', amount:'' }
  await nextTick()
  dialog.value.showModal()
}
function createOrder() {
  const { vendor, title, amount } = form.value
  if (!vendor.trim() || !title.trim() || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    feedback.value = '请输入有效的供应商、采购事项和金额。'
    return
  }
  const next = Math.max(260118,...orders.value.map(row => Number(row.id.slice(3)) || 0)) + 1
  const date = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date())
  orders.value.unshift({ id:'PO-'+next, vendor:vendor.trim(), title:title.trim(), amount:Number(amount), status:'待审批', date })
  query.value = ''
  status.value = '全部'
  page.value = 1
  ascending.value = false
  feedback.value = '采购单已创建。'
  dialog.value.close()
}
function review(next) {
  selected.value.status = next
  feedback.value = selected.value.id + ' ' + next
  dialog.value.close()
}
</script>

<template>
  <div class="layout" :class="{ opaque, dark }" :data-glass-optics="opaque ? 'off' : undefined">
    <div class="ambient-light" aria-hidden="true"><i></i><i></i></div>
    <GlassCard as="aside" class="sidebar">
      <a class="brand" href="#overview" @click="view='overview'"><span class="logo" aria-hidden="true">澄</span><span>澄光<small>采购运营台</small></span></a>
      <nav class="glass-liquid nav-lens" data-liquid-surface data-glass-follow-light aria-label="工作台导航">
        <button :aria-current="view==='overview' ? 'page' : undefined" @click="view='overview'"><span aria-hidden="true">▥</span>运营总览</button>
        <button :aria-current="view==='orders' ? 'page' : undefined" @click="view='orders'"><span aria-hidden="true">▤</span>采购订单</button>
        <button :aria-current="view==='suppliers' ? 'page' : undefined" @click="view='suppliers'"><span aria-hidden="true">◇</span>供应商分析</button>
      </nav>
      <div class="orbit-art" aria-hidden="true">
        <i class="orbit-track"><b></b></i><i class="orbit-track orbit-cross"><b></b></i>
        <span class="orbit-core"></span>
      </div>
      <div class="preferences">
        <GlassButton class="theme-toggle" aria-label="深色模式" :aria-pressed="dark" @click="dark = !dark">
          <span aria-hidden="true">{{ dark ? '☀' : '☾' }}</span> {{ dark ? '切换浅色' : '切换深色' }}
        </GlassButton>
        <label class="preference"><input v-model="opaque" type="checkbox"> 减少透明度</label>
      </div>
    </GlassCard>

    <main id="overview">
      <header class="top">
        <div><p class="breadcrumb">采购管理 / {{viewTitles[view]}}</p><h1>{{view==='overview'?'采购运营总览':viewTitles[view]}}</h1></div>
        <div class="header-actions">
          <div class="header-comets" aria-hidden="true"><i></i><i></i><i></i></div>
          <GlassButton variant="prominent" @click="openDialog()">＋ 新建采购单</GlassButton>
        </div>
      </header>

      <template v-if="view==='overview'">
        <section class="metrics" aria-label="采购指标">
          <GlassCard v-for="metric in [['采购总金额',money(total),'¥'],['采购订单',orders.length,'▤'],['待审批',pending,'◷'],['合作供应商',activeVendors,'◇']]" :key="metric[0]" class="metric">
            <div><p>{{metric[0]}}</p><strong>{{metric[1]}}</strong></div><span aria-hidden="true">{{metric[2]}}</span>
          </GlassCard>
        </section>
        <GlassCard class="distribution">
          <h2>订单状态分布</h2>
          <div class="bars">
            <div v-for="(item,index) in breakdown" :key="item.label">
              <div class="bar-label"><span>{{item.label}}</span><strong>{{item.count}} 单</strong></div>
              <meter min="0" :max="Math.max(1,orders.length)" :value="item.count" :aria-label="item.label" :class="'tone-'+index"></meter>
            </div>
          </div>
        </GlassCard>
      </template>

      <SupplierAnalysis v-if="view==='suppliers'" :orders="orders" :money="money" @open-order="openDialog" />
      <GlassCard v-else material="thick" class="orders">
        <header class="table-header"><div><h2>{{view==='overview'?'近期采购单':'全部采购单'}}</h2><p>共 {{ filtered.length }} 条记录</p></div>
          <div class="filters"><input v-model="query" type="search" aria-label="搜索采购单" placeholder="搜索单号、事项或供应商"><select v-model="status" aria-label="订单状态"><option v-for="item in statuses" :key="item">{{item}}</option></select></div>
        </header>
        <div class="table-scroll" tabindex="0" role="region" aria-label="采购订单表格">
          <table><thead><tr><th scope="col">单号 / 日期</th><th scope="col">采购事项 / 供应商</th><th scope="col" :aria-sort="ascending?'ascending':'none'"><button @click="ascending=!ascending">订单金额 {{ascending?'↑':'↕'}}</button></th><th scope="col">状态</th><th scope="col">操作</th></tr></thead>
            <tbody><tr v-for="row in rows" :key="row.id"><td><strong>{{row.id}}</strong><small>{{row.date}}</small></td><td><strong>{{row.title}}</strong><small>{{row.vendor}}</small></td><td class="amount">{{money(row.amount)}}</td><td><span class="badge" :data-state="row.status">{{row.status}}</span></td><td><GlassButton :aria-label="'查看 '+row.id" @click="openDialog(row)">查看</GlassButton></td></tr>
            <tr v-if="!rows.length"><td colspan="5" class="empty">没有匹配的采购单</td></tr></tbody>
          </table>
        </div>
        <footer class="pagination"><span>第 {{page}} / {{pageCount}} 页</span><GlassButton :disabled="page===1" @click="page--">上一页</GlassButton><GlassButton :disabled="page===pageCount" @click="page++">下一页</GlassButton></footer>
      </GlassCard>
      <p class="feedback" role="status">{{feedback}}</p>
    </main>

    <dialog ref="dialog" class="glass-card dialog" :class="{ 'glass-liquid order-detail': mode==='detail' }" :data-material="mode==='detail' ? undefined : 'thick'" :data-liquid-surface="mode==='detail' ? '' : undefined" :data-glass-follow-light="mode==='detail' ? '' : undefined" aria-labelledby="dialog-title">
      <form v-if="mode==='create'" @submit.prevent="createOrder">
        <h2 id="dialog-title">新建采购单</h2>
        <label>采购事项<input v-model="form.title" required maxlength="80" autofocus></label>
        <label>供应商<input v-model="form.vendor" required maxlength="60"></label>
        <label>金额（元）<input v-model="form.amount" type="number" required min="0.01" max="99999999" step="0.01"></label>
        <p v-if="feedback.startsWith('请输入')" role="alert">{{feedback}}</p>
        <footer><GlassButton @click="dialog.close()">取消</GlassButton><GlassButton type="submit" variant="prominent">创建采购单</GlassButton></footer>
      </form>
      <section v-else-if="selected">
        <header class="detail-hero">
          <div class="detail-kicker"><span>{{selected.id}}</span><span class="badge" :data-state="selected.status">{{selected.status}}</span></div>
          <h2 id="dialog-title">{{selected.title}}</h2>
          <span class="detail-amount-label">采购金额</span>
          <strong class="detail-amount">{{money(selected.amount)}}</strong>
        </header>
        <dl class="detail-facts">
          <div><dt>供应商</dt><dd>{{selected.vendor}}</dd></div>
          <div><dt>下单日期</dt><dd>{{selected.date}}</dd></div>
        </dl>
        <footer><GlassButton @click="dialog.close()">关闭</GlassButton><template v-if="selected.status==='待审批'"><GlassButton @click="review('已退回')">退回</GlassButton><GlassButton variant="prominent" @click="review('已批准')">批准</GlassButton></template><GlassButton v-if="selected.status==='已批准'" variant="prominent" @click="review('已完成')">标记完成</GlassButton></footer>
      </section>
    </dialog>
  </div>
</template>
