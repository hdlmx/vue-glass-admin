<script setup>
import { computed, ref } from 'vue'
import SupplierSculpture from './SupplierSculpture.vue'
import GlassCard from './GlassCard.vue'
import GlassButton from './GlassButton.vue'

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
  if (!active.value) return 'var(--analysis-track)'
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
    <GlassCard class="supplier-hero"><figure v-if="active" class="supplier-visual"><SupplierSculpture :shares="shares" /><figcaption>{{ active.name }} · 订单状态</figcaption></figure>
      <div><h2>供应商采购分布</h2><strong>{{ money(total) }}</strong><p>{{ ranked.length }} 家供应商 · {{ scope }}订单</p></div>
      <label>订单状态<select v-model="scope"><option>全部</option><option v-for="state in states" :key="state">{{ state }}</option></select></label>
    </GlassCard>
    <div class="supplier-grid">
      <GlassCard class="supplier-panel">
        <header><h2>供应商排行</h2><div class="supplier-segments" role="group" aria-label="排行维度">
          <GlassButton :aria-pressed="mode==='amount'" @click="mode='amount'">采购金额</GlassButton>
          <GlassButton :aria-pressed="mode==='count'" @click="mode='count'">订单数量</GlassButton>
        </div></header>
        <p v-if="!ranked.length" class="empty">当前筛选条件下暂无订单</p>
        <button v-for="(item,index) in ranked" :key="item.name" class="supplier-row"
          :aria-pressed="active?.name===item.name" @click="vendor=item.name">
          <span class="supplier-rank">{{ String(index+1).padStart(2,'0') }}</span>
          <span><span class="supplier-row-label"><b>{{ item.name }}</b><span>{{ mode==='amount' ? money(item.amount) : item.count+' 单' }}</span></span>
            <span class="supplier-track"><i :style="{width:(item[mode]/ranked[0][mode]*100)+'%','--bar-color':'var(--data-'+index%4+')'}"></i></span></span>
        </button>
      </GlassCard>
      <GlassCard v-if="active" class="supplier-panel supplier-detail">
        <h2>{{ active.name }}</h2>
        <div class="supplier-ring" :style="{background:ring}" aria-hidden="true"><span><strong>{{ active.count }}</strong>订单</span></div>
        <ul class="supplier-legend"><li v-for="item in shares" :key="item.state" :style="{'--dot':'var(--data-'+item.index+')'}"><span>{{ item.state }}</span><b>{{ item.count }}</b></li></ul>
        <h3>相关订单</h3>
        <GlassButton v-for="row in active.rows" :key="row.id" class="supplier-order" @click="$emit('open-order',row)">
          <span>{{ row.title }}</span><span aria-hidden="true">↗</span>
        </GlassButton>
      </GlassCard>
    </div>
  </section>
</template>


