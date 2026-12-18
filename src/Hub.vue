<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { mountGlassEffects } from './glass-effects'
import ColorIcon from './components/ColorIcon.vue'
import UiIcon from './components/UiIcon.vue'
import GlassButton from './components/GlassButton.vue'
import Cover from './hub/Cover.vue'
import { authors, libraries, topics, entries, icons, type Entry } from './hub/data'
import './hub/hub.css'

const tabs = [['feed','发现','overview'],['library','知识库','cards'],['desk','工作台','workspace'],['stars','收藏','star']]
const key = 'isle-v1'
const defaults = {dark:false,opaque:false,stars:['2'],following:[0,2],mine:[{id:'sample',lib:4,author:4,title:'如何整理每周的阅读笔记',body:'从本周阅读中选出三个值得继续追问的问题。',stars:0,parent:'',draft:true,date:'示例'}] as Entry[],recent:[] as string[]}
function read() {
  try {return {...defaults,...JSON.parse(localStorage.getItem(key) || '{}')} as typeof defaults}
  catch {return defaults}
}
const state=ref(read())
const warning=ref(false)
watch(state, value=>{
  try {localStorage.setItem(key,JSON.stringify(value));warning.value=false}
  catch {warning.value=true}
},{deep:true})
const all=computed(()=>[...state.value.mine,...entries])
const published=computed(()=>all.value.filter(e=>!e.draft))
const route=ref(location.hash.slice(1)||'feed')
const view=computed(()=>route.value.split('/')[0])
const item=computed(()=>view.value==='read'?all.value.find(e=>e.id===route.value.slice(5)):undefined)
const lib=computed(()=>item.value?.lib??(libraries[+route.value.split('/')[1]]?+route.value.split('/')[1]:0))
const topic=ref(-1)
const filter=ref(0)
const q=ref('')
const search=ref<HTMLInputElement>()
const editor=ref<HTMLDialogElement>()
const draft=ref<Entry>()
const active=computed(()=>view.value==='read'?'library':view.value)
const links=computed(()=>published.value.filter(e=>e.lib===lib.value))
function tree(parent='',depth=0):{node:Entry,depth:number}[] {
  return links.value.filter(n=>n.parent===parent).flatMap(node=>[{node,depth},...tree(node.id,depth+1)])
}
const nodes=computed(()=>tree())
const results=computed(()=>{
  const term=q.value.toLowerCase().trim()
  if(term) return published.value.filter(n=>[n.title,n.body,libraries[n.lib],topics[n.lib],authors[n.author]].join(' ').toLowerCase().includes(term))
  if(view.value==='desk') return state.value.mine.filter(n=>Boolean(n.draft)===(filter.value===0))
  if(view.value==='stars') return published.value.filter(n=>state.value.stars.includes(n.id))
  return published.value.filter(n=>(topic.value<0||topic.value===n.lib) && (!filter.value||state.value.following.includes(n.author)))
})
const recent=computed(()=>state.value.recent.map(id=>published.value.find(n=>n.id===id)).filter((n):n is Entry=>!!n).slice(0,4))
function change(){
  q.value=''
  topic.value=-1
  filter.value=0
  route.value=location.hash.slice(1)||'feed'
  if(view.value==='read'&&item.value) {
    const id=item.value.id
    state.value.recent=[id,...state.value.recent.filter(i=>i!==id)].slice(0,4)
  }
  window.scrollTo(0,0)
}
function navigate(path:string){
  if(path===route.value) change()
  else location.hash=path
}
function toggle<T>(list:T[],value:T) {
  const i=list.indexOf(value)
  if(i<0) list.push(value)
  else list.splice(i,1)
}
async function edit(original?:Entry,parent=''){
  draft.value=original?{...original}:{id:'n'+Date.now(),lib:active.value==='library'?lib.value:Math.max(0,topic.value),author:4,title:'',body:'',stars:0,parent,date:''}
  await nextTick()
  editor.value?.showModal()
}
function save(asDraft:boolean){
  const n=draft.value
  if(!n?.title.trim()||(!asDraft&&!n.body.trim())) return
  state.value.mine=[{...n,title:n.title.trim(),body:n.body.trim(),draft:asDraft,date:new Date().toLocaleDateString('zh-CN')},...state.value.mine.filter(e=>e.id!==n.id)]
  editor.value?.close()
  navigate(asDraft?'desk':'read/'+n.id)
}
function shortcut(e:KeyboardEvent){
  if(editor.value?.open)return
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search.value?.focus()}
  if(e.key==='Escape') q.value=''
}
let release:()=>void
onMounted(()=>{change();release=mountGlassEffects();window.addEventListener('hashchange',change);window.addEventListener('keydown',shortcut)})
onUnmounted(()=>{release();window.removeEventListener('hashchange',change);window.removeEventListener('keydown',shortcut)})
</script>

<template>
<div class="layout hub" :class="{dark:state.dark,opaque:state.opaque}" :data-glass-optics="state.opaque?'off':undefined">
  <header class="nav-frame">
    <div class="mast glass-liquid" data-liquid-surface data-glass-follow-light>
      <div class="wrap mast-row">
        <a href="#feed" class="word" @click.prevent="navigate('feed')">
          <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="11" fill="var(--primary)"/><path fill="#090f1d" d="M4 24 16 8 28 24Z"/><path fill="white" d="M12 25 24 12 32 25Z"/><path stroke="#090f1d" stroke-width="2" d="M10 28h16"/></svg>知屿
        </a>
        <nav>
          <a v-for="[id,title,icon] in tabs" :key="id" :href="'#'+id" :aria-current="active===id&&!q?'page':undefined" @click.prevent="navigate(id)">
            <UiIcon v-if="id==='stars'" name="star" class="favorite-icon"/><ColorIcon v-else :name="icon"/>{{title}}
          </a>
        </nav>
        <label class="find"><UiIcon name="search"/><input type="search" placeholder="搜索知识、作者…" aria-label="搜索知识或作者" v-model="q" ref="search"><kbd v-if="!q">Ctrl K</kbd></label>
        <GlassButton variant="prominent" class="create" @click="edit()" aria-label="新建知识"><UiIcon name="plus"/><span>新建</span></GlassButton>
        <button class="mode" :aria-label="state.dark?'切换浅色':'切换深色'" @click="state.dark=!state.dark"><ColorIcon :name="state.dark?'sun':'moon'"/></button>
        <a class="avatar self" href="#desk" aria-label="个人工作台">林</a>
      </div>
    </div>
  </header>
  <p v-if="warning" role="alert">无法写入本地存储，本次修改仅在当前页面有效。</p>
  <div class="wrap columns">
    <aside class="left">
      <template v-if="active==='library'&&!q.trim()">
        <h2>知识库</h2>
        <select aria-label="切换知识库" :value="lib" @change="navigate('library/'+($event.target as HTMLSelectElement).value)">
          <option v-for="(label,i) in libraries" :value="i" :key="i">{{label}}</option>
        </select>
        <h3>知识结构</h3>
        <a v-for="{node,depth} in nodes" :key="node.id" :href="'#read/'+node.id" class="tree" :class="{chosen:item===node}" :style="{paddingLeft:10+Math.min(depth,5)*14+'px'}">{{depth?'↳':'▤'}} {{node.title}}</a>
        <button class="link" @click="edit()">＋ 添加根节点</button>
      </template>
      <template v-else>
        <h2>我的知识库<button aria-label="在知识库中新建" @click="edit()"><UiIcon name="plus"/></button></h2>
        <a v-for="(label,i) in libraries" :key="i" class="lib" :href="'#library/'+i"><ColorIcon :name="icons[i]"/>{{label}}<small>{{published.filter(e=>e.lib===i).length}}</small></a>
        <h3>最近阅读</h3>
        <a class="recent" v-for="n in recent" :key="n.id" :href="'#read/'+n.id">{{n.title}}</a>
        <small v-if="!recent.length">读过的文章将出现在这里</small>
      </template>
      <label class="pref"><input type="checkbox" v-model="state.opaque">减少透明度</label>
    </aside>
    <main>
      <template v-if="!q.trim()&&active==='library'">
        <article class="panel reader" v-if="view==='read'&&item&&!item.draft">
          <a class="link" :href="'#library/'+lib">← {{libraries[lib]}}</a>
          <h1>{{item.title}}</h1>
          <small>{{authors[item.author]}} · {{item.date}}</small>
          <a v-if="item.parent" class="parent" :href="'#read/'+item.parent">上级 · {{all.find(n=>n.id===item?.parent)?.title}}</a>
          <p>{{item.body}}</p>
          <div class="actions"><button @click="toggle(state.stars,item.id)">{{state.stars.includes(item.id)?'★ 已收藏':'☆ 收藏'}}</button><button @click="edit(undefined,item.id)">＋ 添加子节点</button><button v-if="item.author===4" @click="edit(item)">编辑</button></div>
          <h3>下级知识</h3>
          <a v-for="child in links.filter(c=>c.parent===item?.id)" :key="child.id" class="row" :href="'#read/'+child.id">{{child.title}} →</a>
          <small v-if="!links.some(c=>c.parent===item?.id)">暂无子节点</small>
        </article>
        <section v-else class="panel reader">
          <small>知识库 / {{topics[lib]}}</small><h1>{{libraries[lib]}}</h1>
          <button class="link" @click="edit()">＋ 新建知识节点</button>
          <a class="row" v-for="{node,depth} in nodes" :key="node.id" :style="{paddingLeft:Math.min(depth,5)*16+'px'}" :href="'#read/'+node.id">{{depth?'↳ ':''}}{{node.title}}<small>{{authors[node.author]}}</small></a>
        </section>
      </template>
      <template v-else>
        <div class="heading">
          <h1>{{q.trim()?'搜索结果 · '+results.length:view==='desk'?'个人工作台':view==='stars'?'我的收藏':topic<0?'发现':'# '+topics[topic]}}</h1>
          <div class="switch" v-if="!q&&['feed','desk'].includes(view)"><button v-for="(label,i) in view==='desk'?['草稿','已发布']:['推荐','关注']" :key="label" :aria-pressed="filter===i" @click="filter=i">{{label}}</button></div>
          <button v-else-if="q" @click="q=''">退出搜索</button>
        </div>
        <div class="topics" v-if="view==='feed'&&!q.trim()"><button v-for="(t,i) in ['全部',...topics]" :key="t" :aria-pressed="topic===i-1" @click="topic=i-1">{{t}}</button></div>
        <div v-if="view==='desk'&&!q.trim()" class="panel desk">
          <strong>我的创作</strong><button class="link" @click="edit()">＋ 写知识</button>
          <div v-for="(v,i) in [state.mine.filter(e=>!e.draft).length,state.mine.filter(e=>e.draft).length,state.stars.length]" :key="i"><b>{{v}}</b><small>{{['发布','草稿','收藏'][i]}}</small></div>
        </div>
        <section v-if="view==='desk'&&!q.trim()&&results.length" class="panel management">
          <div><strong>标题</strong><small>知识库</small><small>更新时间</small><small>操作</small></div>
          <div v-for="n in results" :key="n.id">
            <button v-if="n.draft" @click="edit(n)">{{n.title}}</button>
            <a v-else :href="'#read/'+n.id">{{n.title}}</a>
            <small>{{libraries[n.lib]}}</small><small>{{n.date}}</small>
            <button class="link" @click="edit(n)">编辑</button>
          </div>
        </section>
        <template v-else>
        <article class="panel post" v-for="n in results" :key="n.id">
          <div class="by"><span class="avatar" :class="'a'+n.author">{{authors[n.author][0]}}</span><strong>{{authors[n.author]}}</strong><small>{{n.draft?'草稿':n.date}}</small>
            <button v-if="n.author===4" @click="edit(n)">编辑</button>
            <button v-else class="follow" :aria-pressed="state.following.includes(n.author)" @click="toggle(state.following,n.author)">{{state.following.includes(n.author)?'已关注':'＋ 关注'}}</button>
          </div>
          <a v-if="!n.draft" :href="'#read/'+n.id" class="story"><h2>{{n.title}}</h2><p>{{n.body.split('\n')[0]}}</p><Cover v-if="n.id==='0'"/></a>
          <button v-else class="story" @click="edit(n)"><h2>{{n.title}}</h2><p>{{n.body}}</p></button>
          <footer><a :href="'#library/'+n.lib"><ColorIcon :name="icons[n.lib]"/>{{libraries[n.lib]}}</a><button v-if="!n.draft" aria-label="收藏文章" :aria-pressed="state.stars.includes(n.id)" @click="toggle(state.stars,n.id)"><UiIcon name="star"/>{{n.stars+Number(state.stars.includes(n.id))}}</button></footer>
        </article>
        </template>
        <div v-if="!results.length" class="panel empty">{{q?'没有匹配的知识，试试其他关键词。':view==='desk'?'这里还没有内容，点击「写知识」开始创作。':view==='stars'?'点击文章下方的星标，把喜欢的内容留在这里。':'暂无动态，试试其他主题或关注更多作者。'}}</div>
      </template>
    </main>
    <aside class="right">
      <section class="panel"><h2><ColorIcon name="spark"/>热门知识</h2>
        <a class="rank" v-for="(n,i) in [...published].sort((a,b)=>b.stars-a.stars).slice(0,5)" :key="n.id" :href="'#read/'+n.id"><b>0{{i+1}}</b>{{n.title}}</a>
      </section>
      <section class="panel"><h2>推荐作者</h2>
        <div class="person" v-for="i in [1,3,2]" :key="i"><span class="avatar" :class="'a'+i">{{authors[i][0]}}</span><div>{{authors[i]}}<small>{{topics[[0,1,4,3][i]]}}</small></div><button :aria-pressed="state.following.includes(i)" @click="toggle(state.following,i)">{{state.following.includes(i)?'已关注':'＋ 关注'}}</button></div>
      </section>
      <small>知屿 · 本地体验版<br>发布和关注仅在本浏览器生效</small>
    </aside>
  </div>
  <dialog ref="editor" class="dialog panel" aria-label="知识编辑器">
    <form v-if="draft" @submit.prevent="save(false)">
      <h2>{{draft.parent?'子节点':'知识节点'}}<button type="button" aria-label="关闭" @click="editor?.close()"><UiIcon name="close"/></button></h2>
      <label>知识库<select v-model="draft.lib" :disabled="state.mine.some(e=>e.id===draft?.id&&!e.draft)" @change="draft.parent=''"><option v-for="(name,i) in libraries" :key="i" :value="i">{{name}}</option></select></label>
      <label>上级节点<select v-model="draft.parent" :disabled="state.mine.some(e=>e.id===draft?.id&&!e.draft)"><option value="">根节点</option><option v-for="n in published.filter(e=>e.lib===draft?.lib)" :key="n.id" :value="n.id">{{n.title}}</option></select></label>
      <label>标题<input v-model="draft.title" required maxlength="72" placeholder="为这个知识点命名"></label>
      <label>正文<textarea v-model="draft.body" rows="7" required placeholder="写下观点、证据和关联…"></textarea></label>
      <small>内容保存在本浏览器，发布后会出现在本地动态中。</small>
      <footer><button type="button" v-if="draft.draft!==false" :disabled="!draft.title.trim()" @click="save(true)">存草稿</button><button class="submit" :disabled="!draft.title.trim()||!draft.body.trim()">{{draft.draft===false?'保存修改':'发布'}}</button></footer>
    </form>
  </dialog>
</div>
</template>
