# 书签流程弹窗优化 —— UI 交付

状态：**PRD 已读透；设计信源 = 「浏览器PC规范」组件库（2026-11-16 接入），代码未动工**。PRD = 【PRD】书签体验优化 V0.1（章旸 2026.11.12，12页，来源 `Downloads\【PRD】书签体验优化.pdf`）。理解全文见本目录 `PRD理解笔记_2026-11-16.md`。
范围提醒：PRD 是三大模块（收藏弹窗改造 / 书签半弹层+入口 / 云同步三弹窗），不止"两个气泡"；本目录现命名"书签弹窗优化"，若任务扩至半弹层/云同步仍属同一需求。

## 设计信源（Figma）

- 规范库：`https://www.figma.com/design/UZ7lBn8owqLzarfDYM1j5Z/浏览器PC规范`（fileKey `UZ7lBn8owqLzarfDYM1j5Z`）
- **权威范围（用户 2026-11-16 定）：只看「组件」页 `1:2`、「图标」页 `1:3` 和文件变量；其余页面（Cover/天禧规范/线上/键盘/色彩规范预览/字体系统规范）仅作参考。**
- 明暗双模式：**变量接口不可用（见文末），暗色 token 大部分拿不到**，仅从个别 `_dark` 实例反推到少量值；书签弹窗暗色规格需设计侧补稿。
- Token/组件/图标基线整理：本目录 `设计基线_浏览器PC规范_2026-11-16.md`（**已产出**）。

## 需求

优化书签相关流程弹窗（新收藏轻确认气泡 + 完整编辑气泡）。工作模式：
Figma 定稿 → 在 `C:\slbrowser\src\` 本地实现 UI 样式 → 起本地产物客户端验证 →
`git diff` 输出给研发整理；设计/产品共用分支走提交是后续的事，本阶段不 push。

## 代码基线（本需求开工时）

- src HEAD `08c66735da`（2026-08-21，tracked 全干净）；不同步线上 216 提交
  （书签弹窗视觉代码新旧基线一致，线上仅 +element id/BUILD.gn/uitest）。
- 基线产物 `src\out\release_9087271_x64\SLBrowser.exe` = 9.0.10.9251，已验证可运行。
- 增量编译命令（⚠️ 必须直调，depot_tools 的 ninja.bat 依赖 python3 在本机静默失败）：
  `C:\slbrowser\src\third_party\ninja\ninja.exe -C C:\slbrowser\src\out\release_9087271_x64 chrome`

## 改动落点

| 文件 | 内容 |
|---|---|
| `src\chrome\browser\lenovo\ui\bookmark\bookmark_add_bubble_view.cc/h` | 轻确认气泡（Ctrl+D 新收藏后；Initui :212，尺寸硬编码 291×100） |
| `src\chrome\browser\lenovo\ui\bookmark\bookmark_bubble_view_lenovo.cc/h` | 完整编辑气泡（名称/URL/文件夹树；Initui :306，尺寸 291×277，树滚动区 200×150） |
| `src\chrome\browser\ui\views\toolbar\toolbar_view.cc:795-844` | 入口分叉（ENABLE_SLB_BOOKMARK_UI；already_bookmarked 决定走哪个弹窗） |

轻确认「修改」按钮与文件夹名链接 → `Modify()`：先开编辑弹窗、后关自己，delegate move 转移，星星不高亮。

## 已知坑（改动时注意）

- Add 版 `OnDialogCancelled` 从未被调用、`remove_bookmark_` 不消费——关闭轻确认气泡**不会**撤销收藏（收藏在触发时已写入模型）。
- 编辑弹窗右按钮文案 = 「移除书签」（`IDS_BOOKMARK_BUBBLE_REMOVE_BOOKMARK`），绑 `CancelledAndClose` 真删除。
- 按钮尺寸硬编码 76×32 / 102×32；安装版 9.0.8 实测约 92×37（旧代码），以 src 代码为准。
- 暗色临时态（`lenovoprefs::bSetDarkModeTemp`）把登录引导从 FootnoteView 换挂 ExtraView，两条视觉路径不同。

## 交付物清单（随进度更新）

- `设计基线_浏览器PC规范_2026-11-16.md` —— **已产出**：颜色/阴影/字体 token、按钮与弹窗组件规格、图标清单、与现状代码差异表、4 个待确认冲突点
- `分析-现状弹窗结构.md` —— 待产出
- `mockup_*.html` —— 设计稿定稿后按视觉方案产出
- `patch_*.diff` + 研发说明 md —— 完成验证后从 src 导出（命名带日期，参考新标签页任务惯例）
- `assets/` —— 验证截图、切图

## 验证状态

代码未动工。Figma 规范库已接入并完成基线整理（2026-11-16）。

⚠️ **变量（Variables）取数受限**：`/v1/files/:key/variables/local` 返回 403 —— Figma 官方要求 **Enterprise 套餐 + Full seat + `file_variables:read`**，当前 PAT 账号（`maxiaokun`）非 Enterprise。基线文档里的"变量"是从节点样式反解的**已解析值**，暗色模式值大部分缺失。要完整明暗双模式需换 Enterprise token，或在 Figma 界面里逐屏核对。
