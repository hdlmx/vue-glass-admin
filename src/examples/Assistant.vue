<script setup lang="ts">
import type { Order } from '../orders'
import type { AIChatDialogueExpose, AIChatDialogueMessage, DialogueRenderConfig, ChatCompletionChunk, StreamingChatState } from '@aifuxi/semi-ui-vue/ai-chat-dialogue'
import type { MessageContent, AIChatInputExposed } from '@aifuxi/semi-ui-vue/ai-chat-input'
import { computed, h, ref, nextTick, onUnmounted } from 'vue'
import { AIChatDialogue, streamingChatCompletionToMessage, chatCompletionToMessage } from '@aifuxi/semi-ui-vue/ai-chat-dialogue'
import { AIChatInput } from '@aifuxi/semi-ui-vue/ai-chat-input'
import UiIcon from '../components/UiIcon.vue'
import ColorIcon from '../components/ColorIcon.vue'
import { loadOrders, statuses } from '../orders'

const orders = loadOrders()
const editor = ref<AIChatInputExposed>()
const thread = ref<AIChatDialogueExpose>()
const roles = { user: { name: '我' }, assistant: { name: '澄光助手' } }
const format = new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2})
const money = (v:number) => '¥' + format.format(v)
const total = (rows:Order[]) => rows.reduce((sum,row) => sum + row.amount, 0)
const prompts = ['查看待审批订单','按供应商汇总','采购总额是多少？']
const firstQuestion = '有哪些采购单还在等我审批？'
const safe = (s:string) => s.replace(/[\p{P}\p{S}]/gu, ' ').replace(/\s+/g,' ').trim()

function answer(query: string) {
  const group = statuses.slice(1).find(s => query.includes(s)) || (/审批|批准/.test(query) ? '待审批' : '')
  if (group) {
    const rows = orders.filter(x => x.status === group).sort((a,b)=>b.amount-a.amount)
    if (!rows.length) return '当前没有' + group + '的采购单。'
    const lines = rows.slice(0,8).map(row => '| '+ row.id.replace(/[^0-9A-Za-z-]/g,'') +' | '+safe(row.vendor)+' | '+money(row.amount)+' |')
    return ['共 **'+ rows.length +' 笔**采购单' + group + '，合计 **'+money(total(rows))+'**。按金额从高到低排列如下。','',
      '| 采购单号 | 供应商 | 金额 |','| --- | --- | ---: |',...lines, '',
      '金额最高的是 **'+safe(rows[0].vendor)+'** 的'+safe(rows[0].title)+'。' + (rows.length>8?'表中仅列前 8 笔。':'')].join('\n')
  }
  if (/供应|排行/.test(query)) {
    const sums = new Map<string, number>()
    for (const row of orders) sums.set(row.vendor,(sums.get(row.vendor)||0)+row.amount)
    const lines = [...sums].sort((a,b)=>b[1]-a[1]).slice(0,6).map(([vendor,amount])=>'| '+safe(vendor)+' | '+money(amount)+' |')
    return ['共有 **'+sums.size+' 家供应商**，以下为采购额最高的 '+lines.length+' 家。','','| 供应商 | 采购金额 |','| --- | ---: |',...lines].join('\n')
  }
  if (/采购|总|多少|汇总/.test(query)) {
    const lines = statuses.slice(1).map(s=>{const items=orders.filter(r=>r.status===s);return '- '+s+'　'+items.length+' 笔，'+money(total(items))})
    return ['全部 **'+orders.length+' 笔订单** 共计 **'+money(total(orders))+'**，包含已退回订单。','',...lines].join('\n')
  }
  return '这里使用本地示例数据。可以问我「待审批的订单有哪些」「采购总额是多少」或「按供应商汇总」。'
}

const messages = ref<AIChatDialogueMessage[]>([
  { id: 'start', role: 'user', status: 'completed', content: firstQuestion },
  ...chatCompletionToMessage({ id:'sample', choices: [{message: {role: 'assistant', content: answer(firstQuestion)}}] })
])
const busy = ref(false)
const lastQuestion = ref(firstQuestion)
let timer: ReturnType<typeof setTimeout>
let turn = 0
let partialText = ''
const suggestions = computed(()=>prompts.filter(x=>x!==lastQuestion.value).concat(['已退回的订单']).slice(0,3))
function scroll() {
  nextTick(() => thread.value?.scrollToBottom(false))
}
function stream(query:string) {
  // A fresh state and a cumulative chunk list for each Chat Completions turn.
  const id = 'answer-' + ++turn
  const chunks: ChatCompletionChunk[] = []
  let state: StreamingChatState | undefined
  const text = Array.from(answer(query))
  const position = messages.value.length-1
  busy.value = true
  partialText = ''
  function tick() {
    const content = text.splice(0, 3).join('')
    partialText += content
    const done = text.length === 0
    // Semi 2.3.11 expects null for a pending chunk at runtime, but omits it in its types.
    chunks.push({ id, choices: [{ index:0, delta:{role:'assistant', content}, finish_reason:done?'stop':null }] } as ChatCompletionChunk)
    const result = streamingChatCompletionToMessage(chunks,state)
    state = result.state
    messages.value[position] = result.messages[0]
    scroll()
    if (done) busy.value = false
    else timer = setTimeout(tick, 48)
  }
  tick()
}
function ask(question:string) {
  if (busy.value || !question.trim()) return
  lastQuestion.value = question.trim()
  messages.value.push({id:'q-'+turn, role:'user', status:'completed', content:lastQuestion.value}, { role:'assistant', id:'loading' })
  stream(lastQuestion.value)
}
function send(payload:MessageContent) {
  const query = payload.inputContents?.map(c=>String(c.text ?? '')).join('') ?? ''
  ask(query)
}
function stop() {
  if (!busy.value) return
  clearTimeout(timer)
  busy.value = false
  const current = messages.value[messages.value.length-1]
  const partial = partialText
  messages.value[messages.value.length-1] = { id: current.id, status:'completed', role:'assistant', content:partial + '\n\n*已停止生成*' }
  scroll()
}
function reset() {
  stop()
  messages.value = []
  lastQuestion.value = ''
  editor.value?.setContent('')
  editor.value?.focusEditor()
}
const render: DialogueRenderConfig = {
  renderDialogueAction({message,defaultActionsObj:actions,className}) {
    if (message?.role === 'user' || !actions) return h('span')
    return h('div',{class:className},[actions.copyNode, actions.resetNode, actions.likeNode,actions.dislikeNode])
  },
  renderDialogueContent({message,defaultContent}) {
    if (message?.role === 'user') return h('div',{ class:'question' },String(message.content))
    return defaultContent
  }
}
onUnmounted(()=>clearTimeout(timer))
</script>

<template>
  <header class="top ai-top">
    <div><p class="breadcrumb">工作台 / AI 助手</p><h1>采购助手</h1></div>
    <button class="new-thread" @click="reset"><UiIcon name="plus"/>新对话</button>
  </header>
  <section class="panel assistant" aria-label="采购问答">
    <div class="thread">
      <AIChatDialogue v-if="messages.length" ref="thread" v-model:chats="messages" :role-config="roles"
        align="leftRight" mode="userBubble" :escape-html="true" :dialogue-render-config="render"
        @message-reset="stream(lastQuestion)">
        <template #dialogue-avatar="{message}">
          <span v-if="message?.role==='assistant'" class="ai-avatar"><ColorIcon name="spark"/></span>
          <span v-else class="me">我</span>
        </template>
        <template #dialogue-title="{message}"><strong v-if="message?.role==='assistant'">澄光助手</strong></template>
      </AIChatDialogue>
      <div v-else class="intro"><ColorIcon name="spark"/><h2>想了解哪笔采购？</h2><p>可以按审批状态查订单，或按供应商汇总金额。</p></div>
    </div>
    <div class="composer">
      <div class="suggestions" aria-label="常用问题">
        <button v-for="q in suggestions" :key="q" :disabled="busy" @click="ask(q)">{{q}}</button>
      </div>
      <AIChatInput ref="editor" :generating="busy" placeholder="输入采购问题…" :show-upload-button="false"
        :show-template-button="false" @message-send="send" @stop-generate="stop">
        <template #configure><span class="note"><i/> 本地模拟 · 未连接模型</span></template>
      </AIChatInput>
    </div>
  </section>
</template>

<style>
.new-thread,.assistant .suggestions button {
  border-radius: 99px;
  border: 1px solid var(--line);
  background: var(--surface);
  font-weight: 550;
  text-align: center;
}
.new-thread { display:flex;align-items:center;gap:6px;height:42px;padding:0 16px;color:var(--accent) }
.assistant {
  --semi-color-bg-0:var(--surface);
  --semi-color-text-0:var(--ink);
  --semi-color-text-1:var(--ink);
  --semi-color-text-2:var(--muted);
  --semi-color-border:var(--field-border);
  --semi-color-primary:var(--primary);
  display:flex;flex-direction:column;
  height:clamp(570px,calc(100dvh - 220px),880px);
  padding:clamp(16px,2.3vw,32px);
}
.assistant .thread {min-height:0;flex:1}
.assistant .semi-ai-chat-dialogue-list {overflow-y:auto;scrollbar-width:thin}
.assistant .semi-ai-chat-dialogue-wrapper {padding:8px 4px}
.assistant .semi-ai-chat-dialogue-inner, .assistant .semi-ai-chat-dialogue-container {min-width:0}
.assistant .semi-ai-chat-dialogue-content-wrapper {max-width:100%;min-width:0}
.assistant .semi-ai-chat-dialogue-content-no-bubble {min-width:0;width:min(100%,630px)}
.assistant .semi-ai-chat-dialogue-content-inner {text-align:left;overflow-wrap:anywhere}
.assistant .semi-ai-chat-dialogue-action {margin-top:6px}
.assistant .semi-markdownRender {font-size:15px;line-height:1.75;color:var(--ink)}
.assistant .semi-markdownRender table {width:100%;margin:14px 0;display:table;border-collapse:collapse;overflow:hidden;border-radius:10px}
.assistant .semi-markdownRender :is(th,td) {padding:9px 14px;border:0;border-bottom:1px solid var(--line);font-size:14px}
.assistant .semi-markdownRender th {background:var(--surface-subtle);color:var(--muted)}
.assistant .semi-markdownRender td {background:var(--surface);color:var(--ink);font-variant-numeric:tabular-nums}
.assistant .semi-markdownRender :is(th,td):last-child{text-align:right}
.assistant .semi-markdownRender strong {color:var(--accent)}
.assistant .question {background:var(--nav-highlight);color:var(--ink);padding:11px 16px;border-radius:16px 5px 16px 16px;max-width:96%;overflow-wrap:anywhere;white-space:pre-wrap;font-size:15px}
.assistant .me,.assistant .ai-avatar {display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:12px;font-weight:650;background:var(--surface-subtle);color:var(--muted);border:1px solid var(--line)}
.assistant .ai-avatar {background:color-mix(in srgb,var(--violet) 12%,var(--surface));border:0}
.assistant .intro {height:100%;display:flex;align-items:center;justify-content:center;gap:14px;flex-direction:column;text-align:center}
.assistant .intro .color-icon{width:40px;height:40px}
.assistant .intro p{color:var(--muted)}
.assistant .composer {padding-top:12px}
.assistant .suggestions {display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.assistant .suggestions button {min-height:34px;padding:5px 13px;color:var(--accent);font-size:13px}
.assistant .suggestions button:enabled:hover,.new-thread:hover {background:var(--nav-highlight)}
.assistant .semi-aiChatInput {background:var(--surface-subtle);border-radius:17px;padding:14px 17px}
.assistant .semi-aiChatInput:focus-within {border-color:var(--ring)}
.assistant .semi-aiChatInput .tiptap {font-size:16px;max-height:95px;outline:none}
.assistant .semi-aiChatInput-footer {margin-top:10px}
.assistant .semi-aiChatInput-footer-action-send:not(:disabled) {background:var(--primary);color:white}
.assistant .note {display:flex;align-items:center;gap:7px;font-size:12px;color:var(--muted)}
.assistant .note i {width:7px;height:7px;border-radius:50%;background:var(--status-pending)}
@media(max-width:800px) {
  .assistant {height:max(520px,calc(100dvh - 312px));padding:12px}
  .assistant .semi-ai-chat-dialogue-wrapper{padding:6px 1px}
  .assistant .semi-ai-chat-dialogue-container {column-gap:6px}
  .assistant .semi-ai-chat-dialogue-content-no-bubble {width:100%}
  .assistant .semi-markdownRender table {margin:9px 0}
  .assistant .semi-markdownRender :is(th,td){padding:6px 3px;font-size:12px}
  .assistant .semi-markdownRender,.assistant .question {font-size:14px}
  .assistant .question {padding:8px 12px}
  .assistant .ai-avatar,.assistant .me {width:25px;height:25px;border-radius:8px}
  .assistant .ai-avatar .ui-icon{width:17px;height:17px}
  .assistant .suggestions{gap:6px;margin-bottom:9px}
  .assistant .suggestions button {font-size:12px;padding:5px 9px}
  .assistant .suggestions button:nth-child(3) {display:none}
  .assistant .semi-aiChatInput {padding:10px 12px}
  .assistant .composer {padding-top:6px}
  .ai-top {margin:14px 2px}
}
/* Local answers contain at most eight rows, always one page. */
.assistant .semi-table-pagination-outer {display:none}
.assistant .semi-table-thead .semi-table-row-head {background:var(--surface-subtle)}
.assistant .semi-table-tbody .semi-table-row-cell {padding:10px 14px}
@media(max-width:800px){.assistant .semi-table-tbody .semi-table-row-cell,.assistant .semi-table-thead .semi-table-row-head {padding:7px 4px}}
</style>
