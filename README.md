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

聊天会将当前问题和本次打开页面后最近四轮有效聊天发给 DeepSeek，日记不会随请求发送。后端先判断学习范围，学习问题才进入回答步骤。默认的本地服务没有用户登录，若要对外提供服务，先接入身份验证和使用额度。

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

## 开发检查

```sh
npm run typecheck
node --test tests/reading-marks.test.mjs
```
