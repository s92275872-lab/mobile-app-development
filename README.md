# 移动应用开发

Beyond 是面向大学生的英文知识探索应用。可以从 Discover 阅读文章，在 Read 回看学习记录和收藏，在 Notes 写日记或使用离线模拟聊天。阅读进度、笔记和正文标记保存在各自的设备上。项目自带图片、字体和示例内容，运行时无需配置 API 密钥。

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
node --test tests/reading-marks.test.mjs tests/reading-hit-testing.test.mjs
```
