<script setup>
import { computed, ref, shallowRef } from 'vue'
import ColorIcon from '../components/ColorIcon.vue'
import UiIcon from '../components/UiIcon.vue'
import ProjectCover from './ProjectCover.vue'

const projects = [
  { type: 'boxes', title: '智能仓储改造', team: '仓储部', budget: 160000, spend: [14, 26, 21, 17, 32, 10],
    updates: ['首批周转箱验收完成', '签订扫码终端采购合同', '完成仓储设备比价'] },
  { type: 'cloud', title: '数据中心扩容', team: '研发部', budget: 240000, spend: [12, 8, 18, 24, 10, 36],
    updates: ['服务器机柜已发货', '网络设备采购单审批通过', '确认机房配电方案'] },
  { type: 'green', title: '园区节能升级', team: '运维部', budget: 90000, spend: [6, 16, 12, 23, 15, 9],
    updates: ['节能灯具完成交付', '签收第二批智能电表', '光伏监测终端安装完成'] },
].map(item => ({ ...item, used: item.spend.reduce((sum, n) => sum+n, 0) * 1000 }))

const active = shallowRef(projects[0])
const favorites = ref(new Set())
const period = ref(6)
const months = computed(() => active.value.spend.slice(-period.value))
const money = value => '¥' + value.toLocaleString('zh-CN')
const amount = computed(() => months.value.reduce((sum, n) => sum+n, 0) * 1000)
</script>

<template>
  <div class="demo-stack project-page">
    <section class="projects" aria-label="采购项目">
      <article v-for="item in projects" :key="item.type" class="panel project" :data-project="item.type"
        :class="{ selected: active === item }">
        <div class="cover"><ProjectCover :type="item.type" /></div>
        <div class="project-info">
          <small>{{ item.team }}</small>
          <h2><button :aria-pressed="active === item" @click="active = item">{{ item.title }}</button></h2>
          <div class="used"><span>预算使用</span><b>{{ Math.round(item.used / item.budget * 100) }}%</b></div>
          <div class="track"><i :style="{ width: item.used / item.budget * 100 + '%' }"></i></div>
          <small>{{ money(item.used) }} / {{ money(item.budget) }}</small>
        </div>
        <label class="favorite" :title="favorites.has(item.type) ? '取消收藏' : '收藏项目'">
          <input v-model="favorites" type="checkbox" :value="item.type" :aria-label="'收藏' + item.title">
          <UiIcon name="star" />
        </label>
      </article>
    </section>
    <div class="details" :data-project="active.type" aria-live="polite">
      <section class="panel demo-panel">
        <header class="demo-heading">
          <h2>采购支出</h2>
          <select v-model="period" aria-label="支出周期">
            <option :value="6">近六个月</option>
            <option :value="3">近三个月</option>
          </select>
        </header>
        <small>{{ active.title }} · 累计支出</small>
        <strong class="total">{{ money(amount) }}</strong>
        <ul class="chart">
          <li v-for="(value,i) in months" :key="i">
            <div :style="{ height: value / Math.max(...months) * 92 + 'px' }"><span>{{ value }}k</span></div>
            <small>{{ 13 - period + i }} 月</small>
          </li>
        </ul>
      </section>
      <section class="panel demo-panel">
        <header class="demo-heading"><h2>项目动态</h2><ColorIcon name="pending" /></header>
        <ol>
          <li v-for="(text,i) in active.updates" :key="text">
            <small>12 月 {{ [12, 9, 5][i] }} 日</small>
            {{ text }}
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>

<style scoped>
.project-page { container-type: inline-size; font-variant-numeric: tabular-nums; }
[data-project=boxes] { --tone: var(--violet); }
[data-project=cloud] { --tone: var(--status-approved); }
[data-project=green] { --tone: var(--status-done); }
.projects, .details { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 16px; }
.project { position: relative; }
.project:hover { border-color: var(--tone); }
.project.selected { border-color: var(--accent); box-shadow: 0 0 0 2px color-mix(in srgb,var(--accent) 20%,transparent); }
.cover {
  display: grid;
  place-items: center;
  border-radius: inherit;
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  color: var(--tone);
  background: color-mix(in srgb,var(--tone) 18%,var(--surface));
}
.cover svg { width: 100%; height: 148px; }
.project-info { padding: 16px 20px 18px; }
h2 button { border: 0; background: none; padding: 0; font-weight: inherit; margin-top: 4px; }
h2 button::after { content: ""; position: absolute; inset: 0; border-radius: 20px; }
.selected h2 { color: var(--accent); }
.favorite {
  display: grid;
  place-items: center;
  position: absolute;
  right: 6px;
  top: 6px;
  width: 44px;
  height: 44px;
  color: var(--ink);
  cursor: pointer;
}
.favorite input[type=checkbox] { position: absolute; opacity: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; }
.favorite input:checked + svg { fill: var(--tone); color: var(--tone); }
.favorite:focus-within { outline: 2px solid var(--ring); border-radius: 50%; }
.used { display: flex; justify-content: space-between; font-size: 13px; margin: 18px 0 7px; }
.track { background: var(--line); height: 6px; border-radius: 6px; margin-bottom: 8px; }
.track i { display: block; height: 100%; background: var(--tone); border-radius: inherit; }
.details { grid-template-columns: 1.45fr 1fr; }
.total { font-size: 28px; letter-spacing: -.03em; }
.chart { display: flex; list-style: none; padding: 0; margin: 30px 0 0; align-items: end; }
.chart li { flex: 1; text-align: center; }
.chart li div { width: min(52%,48px); border-radius: 7px 7px 0 0; margin: 0 auto; background: var(--tone); position: relative; }
.chart span { position: absolute; inset: -23px 0 auto; font-size: 12px; }
.chart small { border-top: 1px solid var(--line); padding-top: 6px; }
ol { list-style: none; padding: 0; margin: 24px 0 0; }
ol li { position: relative; padding: 0 0 22px 24px; }
ol small { margin-bottom: 4px; }
ol li:not(:last-child)::before { content: ""; position: absolute; left: 4px; inset-block: 8px -6px; width: 2px; background: var(--line); }
ol li::after { content: ""; position: absolute; top: 5px; left: 0; width: 10px; height: 10px; border-radius: 50%; background: var(--tone); }
@container (max-width: 740px) {
  .project-info { padding: 12px; }
  .cover svg { height: 100px; width: 80%; }
  .favorite { right: 0; top: 0; }
  .details { grid-template-columns: 1fr 1fr; }
}
@container (max-width: 600px) {
  .projects, .details { grid-template-columns: minmax(0,1fr); gap: 12px; }
  .project { display: grid; grid-template-columns: 32% 1fr; }
  .cover { border-radius: inherit; border-top-right-radius: 0; border-bottom-right-radius: 0; }
  .cover svg { width: 100%; }
  .used { margin-top: 8px; }
}
@media (forced-colors: active) {
  .favorite input:checked + svg { fill: Highlight; }
  .selected { outline: 2px solid Highlight; }
  .track i,.chart li div { background: Highlight; }
}
</style>
