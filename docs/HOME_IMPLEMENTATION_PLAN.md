# Beyond 首页与移动端实现

首页依据 Figma 的 375 px 画板，在 Expo 原生页面中复用了原稿的八张图片、装饰、导航图标及 Newsreader / Inter 字体。日期和卡片标题按画板显示，系统状态栏和手势安全区由设备提供。原有的独立 [home.html](../home.html) 和 [Superdesign 导出](sparks-source.html) 记录早期设计。[Figma 首页](https://www.figma.com/design/KTLZKDKgeJso5VCoaT8B59/app%E6%BA%90%E6%96%87%E4%BB%B6?node-id=2001-1385)

| 入口 | 路由 | 主要操作 |
|---|---|---|
| Discover | `/`、`/collection`、`/article/[id]` | 浏览七张内容卡片、收藏每日摘录、搜索和筛选文章、进入关联课程或写笔记 |
| Read | `/read`、`/course/[id]`、`/lesson/[course]/[index]` | 浏览三门本地专题、继续上次学习、记录完成进度和查看历史 |
| Notes | `/notes`、`/compose`、`/thought/[id]` | 搜索、编辑、分享和删除笔记，可邀请知音伴读并保存本地模拟对话 |
| Profile | `/profile`、`/interests`、`/preferences`、`/saved`、`/history` | 查看统计、管理四个兴趣领域、修改昵称、字号和伴读偏好 |

本地文章和课程定义在 `data/explorations.ts`。`features/discover` 提供页面共同使用的色彩、排版、卡片和表单。 `state/library.tsx` 负责持久化兴趣、收藏、学习进度、笔记和设置，并读取旧版本记录。伴读使用根据笔记与来源生成的本地模板。

在项目根目录运行以下命令，使用 SDK 58 的 Expo Go 扫码。电脑和手机需要可以互相访问的同一局域网。

```powershell
npx expo start --go --lan
```

验收覆盖首页渲染、四个底部入口、兴趣选择、搜索与收藏、课程进度续学、笔记与伴读对话，以及 Android / iOS 的 SDK 58 开发包。
