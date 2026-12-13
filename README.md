# 澄光采购运营台

Vue 3 + Vite 采购管理 Demo。初始数据为虚拟采购单，后续操作保存到当前浏览器的 localStorage。

运行（Node.js 20.19+ 或 22.12+）

```sh
npm install
npm run dev
npm run build
```

运营总览包含采购金额、供应商数、待审批量及订单状态分布。订单列表提供关键词搜索、状态筛选、金额排序和分页。可新建订单、查看详情、批准、退回或标记完成。

## glasscn 接入

src/glasscn.css 来自 glasscn 官方 glass-style 和 theme-lagoon registry，使用其浅色材质变量、Lagoon 配色、普通及厚玻璃、强调按钮和按压规则。将选用的 Tailwind utility 转成普通 CSS 选择器，保留变量计算和内嵌伪类规则。

GlassCard.vue 与 GlassButton.vue 是 Vue 3 组件适配。React/Radix 交互由 Vue 与原生控件实现。光学折射使用 glasscn 官方 glass-effects 和 glass-optics，经 Vue 生命周期挂载。Chromium 中侧栏导航和强调按钮启用 SVG 折射，其他浏览器使用 CSS 材质。弹窗使用原生 dialog，密集表格采用厚玻璃。侧栏可降低透明度。

- https://glasscn.app/r/glass-style.json
- https://glasscn.app/r/theme-lagoon.json
### 3037751932

