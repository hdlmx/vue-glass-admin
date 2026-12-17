# 知屿

基于 Vue 3 和 Vite 的知识社区原型，位于 feature/knowledge-hub 分支。原管理系统保留在 main。

使用 npm ci 安装依赖，npm run dev 启动开发服务。提交前运行 npm run typecheck 和 npm run build。

- 发现页按主题或关注关系筛选文章，支持搜索和收藏。
- 知识库按父子关系组织文章。打开文章后可添加子节点。
- 工作台管理草稿和已发布内容。顶部可切换深浅主题。

示例内容位于 src/hub/data.ts，页面入口为 src/Hub.vue。个人内容和偏好保存在当前浏览器的 localStorage 中。发布仅更新本地列表，尚未连接账号服务、跨设备同步或消息推送。
