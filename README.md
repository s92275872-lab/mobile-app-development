# 移动应用开发

Beyond 是面向大学生的英文知识探索应用。可以从 Discover 阅读文章，在 Read 回看学习记录和收藏，在 Notes 写日记或向 AI 提学习问题。阅读进度、笔记和正文标记保存在各自的设备上。AI 问答需要单独启动后端并配置 DeepSeek API 密钥。

## 在手机上运行

准备一台装有 Git 和 Node.js 24（24.3 或更高的 24.x 版本）的电脑，以及一部装有支持 SDK 58 的 Expo Go 的手机。组员可以直接在电脑终端执行以下命令。

```sh
git clone https://github.com/s92275872-lab/mobile-app-development.git
cd mobile-app-development
npm ci
npx expo start --go --lan
```

手机和电脑连接同一 Wi-Fi，保持终端打开。iPhone 用系统相机扫终端二维码，Android 用 Expo Go 的扫码入口。每位组员扫码连接自己电脑上运行的服务。

如果校园网隔离设备，可以让电脑连接手机热点，然后重启上述 Expo 命令并扫新码。在 Windows 上，若防火墙询问是否允许 Node.js 访问网络，请允许当前可信网络。

## 启用 AI 问答

1. 在项目根目录把 `server/.env.example` 复制为 `server/.env.local`，填入 `DEEPSEEK_API_KEY`。保留模板中的 `STUDY_CHAT_HOST=0.0.0.0` 可让同一可信 Wi-Fi 下的手机连接。密钥文件已被 Git 忽略，密钥只由后端读取。
2. 在一个终端运行 `npm run start:chat`，另一个终端运行 `npx expo start --go --lan`。在手机上打开 **Notes → AI Chat**。
3. 在 Expo 局域网模式下，手机使用电脑 IP 的 8787 端口。若后端使用其他地址，在 Expo 的根目录 `.env.local` 设置 `EXPO_PUBLIC_STUDY_CHAT_URL=https://你的后端/api/study-chat`，然后重启 Expo。此变量只填 URL。

聊天会将当前问题和同一话题最近四轮有效聊天发给 DeepSeek，日记不会随请求发送。最后一条回复后满 30 分钟会开启新话题，原记录仍保存在本机。后端先判断学习范围，学习问题才进入回答步骤。默认的本地服务没有用户登录，若要对外提供服务，先接入身份验证和使用额度。

## 知识卡片库

`npm run start:chat` 同时启动 `GET /api/cards` 和 AI 问答。卡片库不需要 DeepSeek 密钥。首次启动会把 12 张新卡、7 张原 Discover 卡片及 8 篇早期文章导入本地 SQLite（`server/storage/cards.sqlite`）。

- 新卡片写在 `server/new-cards.json`，为每张卡保留稳定 ID，并填写分类、标签、思考题和来源链接。默认发布；如需隐藏草稿，可设置 `"published": false`。
- 修改种子卡后运行 `npm run import:cards` 更新数据库对应的 ID。取消发布时保留记录并设为 `false`，以便现有数据库也收到状态变更。
- Discover 会用设备上保存的兴趣排列卡片，下拉即可刷新。手机会缓存最近一次成功获取的卡片文本。后端地址不同时，设置 `EXPO_PUBLIC_CARDS_URL` 为完整的卡片接口 URL。

## 获取更新

在项目目录按 Ctrl+C 停止预览，然后执行以下命令。

```sh
git pull --ff-only
npm ci
npx expo start --go --lan
```

## 阅读标记

在文章或课程阅读页点击右下角的圆形笔按钮，选择 Highlight（高亮）、Underline（下划线）或 Erase（擦除），再用手指拖过文字；也可以点击单个词。Undo 可撤销本次阅读中最近的修改，关闭笔工具后恢复普通阅读。标记会在退出或刷新后保留。

标记保存在 `state/library.tsx` 的 `annotations` 字段中，文章使用 `article:<id>`，课节使用 `lesson:<course>:<index>` 作为键。每条标记记录段落、原文字符范围、样式和选中文字，调整字号或换行后仍能定位；当前没有服务器同步。

## 按日期查看学习历史

Read 页面默认显示学习历史，右上角 Favorites 进入独立的收藏页。历史上方的日历支持切换月份、点选日期、查看全部日期和按时间排序。切到 Date range 后先选开始日期，再选结束日期，即可查看包含起止两天的全部记录；支持跨月份、跨年份和反向点选。有阅读记录的日期会显示圆点。同一天重复阅读同一内容会合并，不同日期的阅读会分别保留；文章和课程记录会一起按时间排列。

文章记录继续使用 `reads`，课程的每日阅读记录使用 `courseReads`，课程总体进度仍放在 `progress`。旧版本保存的现有时间会继续显示；从这次更新起保留每日记录，不推测或补造过去没有保存的日期。

## 个人页与设置

点击 Profile 头像可直接从相册更换；Edit 页面可同时修改昵称和头像，点击保存后生效，也可恢复默认头像。自定义头像会缩为方形小图并随本机资料保存，Discover 和 AI Chat 的用户头像同步更新。

Profile 保留资料卡、个人兴趣图谱和“我的内容”，语言、外观、字号、兴趣管理、数据与帮助统一放在右上角齿轮设置中，避免重复菜单。支持 English / 简体中文界面切换，浅色 / 深色 / 跟随系统外观，以及文章与课程的两档阅读字号；设置在本机保存。界面语言不会翻译原文、日记或聊天内容，文章翻译尚未接入。

“数据与隐私”展示本机数据数量，可在网页下载 JSON 备份，在手机上调用系统分享保存备份。目前未提供导入还原或云同步；“帮助与关于”包含实际功能说明和项目入口。AI Chat 在后端在线时连接 DeepSeek。

## 个人兴趣图谱

兴趣图谱根据主动选择的兴趣、读过的文章、收藏和学习课程实时生成。字号与连线表达相对关注程度，点击主题可查看对应的阅读、收藏和课程连接，再点击内容可继续阅读。没有数据时显示探索主题和初始化入口，不生成虚构偏好。

计算逻辑在 `features/profile/interestModel.ts`：主动选择权重 4、收藏内容权重 3、课程学习权重 2、读过文章权重 1；同一内容跨日期重复阅读只计一次。图谱使用与 Discover 相同的主题目录，音乐、科学、文学、自然独立归类，文章也可连接多个相关主题。词云展示最相关的八个方向，全部方向均可通过选择器查看。忽略已失效内容和没有领域的每日摘句，不分析日记及聊天正文。

## 自由探索与主题扩展

探索页默认最多显示六个主题；Show More 打开独立的主题选择窗口，支持主题搜索、单选/多选、清除筛选，并在窗口内滚动长列表。关闭、完成、点击遮罩或系统返回均保留选择，主页面不展开长主题列表，保持文章阅读区域的位置。

主题目录 `data/topics.ts` 统一维护 20 个人文与跨学科方向，保留原有四个主题的 ID，供 Discover 主题入口、内容筛选、兴趣设置和个人图谱共同使用。主题 ID 为开放字符串，显示名称支持中英文。兴趣只影响结果排列，不限制自由搜索；用户主动勾选的筛选条件与搜索词共同生效，多个主题之间为“或”。

`data/discovery.ts` 将后端卡片和现有的本地内容组织为搜索索引，使用标题、简介、主题与中英文关键词搜索。`features/discover/search.ts` 处理关键词规范化、主题别名、多词查询和多选筛选，兼容 `article` / `video` 搜索记录；当前页面只登记了实际可阅读的文章，没有视频、云端搜索或虚构内容。尚无内容的新主题显示明确的空状态。

新增主题时，在共享目录提供稳定 `id`、中英名称、分组与别名；新增内容时，在内容索引提供稳定 `id`、`format`、`topicIds`、`title`、`summary`、`keywords`，并连接对应阅读页或视频播放入口。后端可在接入时替换本地索引来源，搜索、主题筛选和兴趣设置无需再按四个选项编写分支；目前只发布文章，视频播放器尚未接入。

## 开发检查

```sh
npm run typecheck
node --test tests/reading-marks.test.mjs tests/reading-hit-testing.test.mjs tests/learning-history.test.mjs tests/keyboard-ui.test.mjs tests/preferences.test.mjs tests/interest-map.test.mjs tests/discovery-search.test.mjs
```
