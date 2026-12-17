<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import SupplierAnalysis from './SupplierAnalysis.vue'
import ColorIcon from './ColorIcon.vue'
import UiIcon from './UiIcon.vue'
import GlassButton from './GlassButton.vue'

defineProps({ view: String, title: String })

import { statuses, storageKey, loadOrders } from '../orders'
const orders = ref(loadOrders())
watch(orders, value => {
  try { localStorage.setItem(storageKey, JSON.stringify(value)) } catch {}
}, { deep: true })
const query = ref('')
const status = ref('全部')
const page = ref(1)
const pageSize = 5
const ascending = ref(false)
const dialog = ref()
const mode = ref('create')
const selected = ref()
const feedback = ref('')
const form = ref({ vendor: '', title: '', amount: '' })
const money = value => new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(value)
const total = computed(() => orders.value.reduce((sum, row) => sum + row.amount, 0))
const pending = computed(() => orders.value.filter(row => row.status === '待审批').length)
const activeVendors = computed(() => new Set(orders.value.map(row => row.vendor)).size)
const metrics = computed(() => [
  { label:'采购总金额', value:money(total.value), icon:'amount' },
  { label:'采购订单', value:orders.value.length, icon:'orders' },
  { label:'待审批', value:pending.value, icon:'pending' },
  { label:'合作供应商', value:activeVendors.value, icon:'suppliers' },
])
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
  <header class="top">
    <div><p class="breadcrumb">采购管理 / {{title}}</p><h1>{{view==='overview'?'采购运营总览':title}}</h1></div>
    <GlassButton variant="prominent" @click="openDialog()"><UiIcon name="plus" />新建采购单</GlassButton>
  </header>

  <template v-if="view==='overview'">
    <section class="metrics" aria-label="采购指标">
      <div v-for="metric in metrics" :key="metric.icon" class="panel metric" :data-icon="metric.icon">
        <p>{{ metric.label }}</p>
        <span><ColorIcon :name="metric.icon" /></span>
        <strong>{{ metric.value }}</strong>
      </div>
    </section>
    <section class="panel distribution">
      <h2>订单状态分布</h2>
      <div class="bars">
        <div v-for="item in breakdown" :key="item.label" :data-state="item.label">
          <div class="bar-label"><span>{{ item.label }}</span><strong>{{ item.count }} 单</strong></div>
          <meter min="0" :max="Math.max(1,orders.length)" :value="item.count" :aria-label="item.label"></meter>
        </div>
      </div>
    </section>
  </template>

  <SupplierAnalysis v-if="view==='suppliers'" :orders="orders" :money="money" @open-order="openDialog" />
  <section v-else class="panel orders">
    <header class="table-header">
      <div>
        <h2>{{ view === 'overview' ? '近期采购单' : '全部采购单' }}</h2>
        <p>共 {{ filtered.length }} 条记录</p>
      </div>
      <div class="filters">
        <label class="search"><UiIcon name="search" /><input v-model="query" type="search" aria-label="搜索采购单" placeholder="单号、事项或供应商"></label>
        <select v-model="status" aria-label="订单状态">
          <option v-for="item in statuses" :key="item">{{ item }}</option>
        </select>
      </div>
    </header>
    <div class="table-scroll" tabindex="0" role="region" aria-label="采购订单表格">
      <table>
        <thead>
          <tr>
            <th scope="col">单号 / 日期</th>
            <th scope="col">采购事项 / 供应商</th>
            <th scope="col" :aria-sort="ascending ? 'ascending' : 'none'">
              <button @click="ascending = !ascending">订单金额 {{ ascending ? '↑' : '↕' }}</button>
            </th>
            <th scope="col">状态</th>
            <th scope="col">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id">
            <td><strong>{{ row.id }}</strong><small>{{ row.date }}</small></td>
            <td><strong>{{ row.title }}</strong><small>{{ row.vendor }}</small></td>
            <td class="amount">{{ money(row.amount) }}</td>
            <td><span class="badge" :data-state="row.status">{{ row.status }}</span></td>
            <td><button class="text-button" :aria-label="'查看 '+row.id" @click="openDialog(row)">查看</button></td>
          </tr>
          <tr v-if="!rows.length"><td colspan="5" class="empty">没有匹配的采购单</td></tr>
        </tbody>
      </table>
    </div>
    <footer class="pagination">
      <span>第 {{ page }} / {{ pageCount }} 页</span>
      <button class="text-button" :disabled="page===1" @click="page--">上一页</button>
      <button class="text-button" :disabled="page===pageCount" @click="page++">下一页</button>
    </footer>
  </section>
  <p class="feedback" role="status">{{feedback}}</p>

  <dialog ref="dialog" class="panel dialog" aria-labelledby="dialog-title">
    <form v-if="mode==='create'" @submit.prevent="createOrder">
      <h2 id="dialog-title">新建采购单</h2>
      <label>采购事项<input v-model="form.title" required maxlength="80" autofocus></label>
      <label>供应商<input v-model="form.vendor" required maxlength="60"></label>
      <label>金额（元）<input v-model="form.amount" type="number" required min="0.01" max="99999999" step="0.01"></label>
      <p v-if="feedback.startsWith('请输入')" role="alert">{{feedback}}</p>
      <footer>
        <button type="button" class="text-button" @click="dialog.close()">取消</button>
        <button type="submit" class="primary-button">创建采购单</button>
      </footer>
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
      <footer>
        <button class="text-button" @click="dialog.close()">关闭</button>
        <template v-if="selected.status==='待审批'">
          <button class="text-button return-button" @click="review('已退回')">退回</button>
          <button class="primary-button" @click="review('已批准')">批准</button>
        </template>
        <button v-if="selected.status==='已批准'" class="primary-button" @click="review('已完成')">标记完成</button>
      </footer>
    </section>
  </dialog>
</template>
