# 联想浏览器 UI 一致性盘点报告

> 范围：`chrome/browser/lenovo/ui/` 全部 13 个区域 + 翻译模块 + 上游 Chromium UI 覆盖（工具栏/标签页/悬停卡/菜单/下拉框）。
> 方法：逐文件读代码提取精确样式数值（字号/字色/背景/描边/圆角/投影/尺寸/边距），对照统一 token 与基类是否被真正复用。
> 日期：2026-08-20。本文与《全仓库UI一致性盘点.csv》配套，供导入飞书。

---

## 一、一句话结论

**仓库里存在「统一基类」和「设计 token」的名头，但两者都是空壳或半空壳，实际样式值（圆角/字号/字色/边距/尺寸）散落在各组件里硬编码，同类组件各写各的。**

---

## 二、跨区域核心问题（六大类）

### 问题 1：统一基类名存实亡（最根本）

| 基类 | 现状 |
|---|---|
| `SLBBubbleDialogDelegateView` | 只有构造透传，**零默认样式**（无默认边距/圆角/字号/投影）。且大量气泡弹窗根本没继承它，直接用原生基类 |
| `LenovoMdTextButton` | 定制逻辑（圆角50、prominent蓝 #12B1F1）**全部被 `#if 0` 注释掉**，实际等同原生 `MdTextButton`；且**全程无任何组件实例化它** |
| `SlbWidgetDelegateView` | 完全空壳（只有个构造函数） |

**没走联想基类、直接用原生基类的组件清单**：`LenovoBubble`、`AvatarRing`、`AvatarTipsBubble`、`BookmarkAddBubbleView`、`BookmarkBubbleViewLenovo`、`AiRecommendCloseDialogView`、`TranslateBubbleView`。

### 问题 2：圆角完全失控（最严重，至少 6 套互相独立的值）

| 取值 | 出现位置 | 备注 |
|---|---|---|
| **5** | 菜单 `CornerRadiusForMenu()`、`menu_scroll_view_container`、`menu_item_view`（三处硬编码） | 生效值 |
| **8** | `menu_config_win.cc` `corner_radius=8` | **死值**，被上面的 `return 5` 遮蔽 |
| **16** | 翻译面板 `set_corner_radius(16)`、tab hover card `corner_radius_=16` | 各自硬编码，无共享 token |
| **4** | 图标胶囊背景 `GetCornerRadii()`（ENABLE_SLB_SKIN_ROUND_STYLE） | 与下面的 6 冲突 |
| **6** | 图标胶囊高亮路径 `GetHighlightPath()`、tab 圆角 token `LAYOUT_TAB_CORNERRADIUS`、omnibox 项高亮 | **同一胶囊：底 4 / 选中底 6** |
| **12 / 8 / 4** | AI 气泡 12、AI 按钮 8、侧边栏 8/4、头部按钮 4、tab search 徽标 2 | 同区域内都不统一 |

> 典型反例：翻译语言下拉框，**控件本体**圆角走 token `GetCornerRadiusMetric(kComboboxRadius)`，**下拉菜单**圆角却是硬编码 5 —— 同一控件两处圆角不同源不同值。而已存在的 `LAYOUT_TAB_CORNERRADIUS=6` token 被大多数组件无视。

### 问题 3：颜色一半 token、一半硬编码

- **主色 #1F62EE 硬编码 ≥5 处**（侧边栏气泡背景/按钮文字/引导虚框/渐变描边/书签引导气泡），`ThemeConstants` 无对应 token。
- **暗色背景三个值**：#2C2C2E（AI 气泡）、#303032（AI 按钮）、#121212（omnibox token）。
- **字色硬编码**：翻译图标 #2563EB/#B0B0B0、CloseButton #666/#C8C8C8、tab hover card domain #999/#666、菜单背景 `SK_ColorWHITE`（绕过 `kColorMenuBackground`）。
- **主题色体系自相矛盾**：浅色值硬编码在 `themes_helper.cc::GrayColor()`，深色值走 `LayoutColor()` token；`GetCustomColor` 用 `#if 1` 写死走 GrayColor、`DarkColor` 被 `#if 0` 禁用。

### 问题 4：暗黑模式两套判定并存

- omnibox / toggle：`#if ENABLE_SLB_DARK_MODE` + `LenovoThemeHelper::IsDarkMode()`。
- AI 气泡 / AI 按钮：`GetNativeTheme()->ShouldUseDarkColors()`。
- 两套判定在「联想自定义皮肤/暗色开关」场景可能得出不同结果 → 同屏组件明暗不一致。

### 问题 5：字体族 / 字号碎片化

- **字体族三种写法，甚至同一文件内并存**：`"Microsoft YaHei UI"` / `"Microsoft YaHei"`（少个 UI）/ `"Arial"` / 系统默认。
- **字号从 6px（tab search 徽标）到 16px**，硬编码散落；写法也分三种风格：`DeriveWithSizeDelta(±N)` 相对字号、`FontList("Microsoft YaHei, 14px")`、`FontList("Arial,8px")`。
- 侧边栏自身字号就有 8/9/12/14/16 五个档位，无字号 token。

### 问题 6：宏包裹不统一（同一类改动，有的进宏、有的裸奔）

- **翻译面板 `translate_bubble_view.cc` 所有样式改动没有宏包裹**——`set_fixed_width(312)`、`set_corner_radius(16)`、`set_margins(16)` 直接生效，连 stock 分支都没保留。
- 而 tab hover card / menu / toolbar 同类改动都包在 `ENABLE_SLB_BUILD`/`ENABLE_SLB_SKIN` 里，且有 `#else` 保留原值。
- 翻译图标同一文件内：颜色/insets/end padding **无宏**，但 `OnExecuting`/tooltip 逻辑又用 `ENABLE_SLB_BUILD`。
- 同一套 UI 被 `ENABLE_SLB_SKIN`/`DARK_MODE`/`VIDEO_SPEED_PLAYER`/`SIDEBAR`/`AVATAR` 四个互不相关宏切分。

---

## 三、其他跨区域问题

### 7. 关键尺寸硬编码、脱离 token
- 工具栏高 `38`、tab 高 `28`（ENABLE_SLB_SKIN）、头像 `GetIconSize()=22`（绕开 token `AVATAR_IMAGE_SIZE=50`/`AVATAR_BUTTON_SIZE=58`）。
- 标题栏按钮**宽度走 token=32，高度却 3 个硬编码分支**（27/45/51），按钮间距 1px → 「33/32 不等宽」。
- 翻译面板 312/352 宽、语言选择器 124×32、控件间距 16 全是裸常量。

### 8. 像素 hack 与魔数
- `SLBBrowserViewLayout` 里 `height()-1+1`、`-1` 等多处抵消式 hack；侧边栏隐藏按钮 `margin 119`、悬浮按钮距右下 18px、菜单「6」分散在三个文件。

### 9. 死代码 / 死 token
- `ButtonHighLightBackground`（侧边栏渐变选中态）已注释弃用。
- `INFOBAR_BACKGROUND_LOW_COLOR`/`INFOBAR_TEXT_LOW_COLOR` 定义后全仓零引用。
- `menu_config_win.cc corner_radius=8` 被 `return 5` 遮蔽成死值。
- `LenovoMdTextButton` 定制逻辑、tab search 徽标双实现（基类分支成死代码）。

### 10. InfoBar（信息条）delegate 层不一致
10 个 InfoBar 视觉样式零自定义（全走原生 `ConfirmInfoBarView`），不一致集中在 delegate 层：
- **图标资源**：`IDR_PRODUCT_LOGO_16`（6 个）vs `IDR_PRODUCT_LOGO_18`（4 个）。
- **文案来源**：l10n `IDS_` vs 硬编码中文（`create_ico`）。
- **按钮结构**：仅 `browser_voice_recovery` 有主次双按钮；4 个无按钮；其余单 `BUTTON_OK`。
- **设置入口**：仅 `repair_homepage`/`repair_pdf` 实现 `IsSettingable()`。
- **埋点写法**：`SLDataReportEx` / `SLB_DATA_REPORT` 宏 / `SLDataReport` 三种并存。

---

## 四、建议收敛方向（给研发/立项）

1. **先做实基类**：把 `SLBBubbleDialogDelegateView`、`LenovoMdTextButton` 真正实现成带默认样式（边距/圆角/字号/投影）的基类，而不是空壳；新建组件强制继承。
2. **圆角收敛到一个语义层**：删除 `menu_config_win` 的 8 死值、`CornerRadiusForMenu`/`menu_scroll_view_container`/`menu_item_view` 三处 5，统一到 `GetCornerRadiusMetric(ShapeContextTokens::*)`；面板 16、胶囊 4/6、菜单 5、tab 6 各自归位到一个 token 表。
3. **颜色统一走 `ui::ColorId`（theme token）**：移除 `SkColorSetRGB` 直写字色，恢复 `SetAutoColorReadabilityEnabled`；把 #1F62EE 等主色沉淀进 `ThemeConstants`。
4. **统一暗黑模式判定**：二选一，不要 `LenovoThemeHelper::IsDarkMode()` 和 `ShouldUseDarkColors()` 并存。
5. **字体族/字号统一 token**：去掉 "Microsoft YaHei" vs "Microsoft YaHei UI" vs "Arial" 混用。
6. **宏策略统一**：SLB 定制改动要么都进宏（带 #else 保留原值），要么都不进，杜绝「翻译面板裸奔、hover card 进宏」这种不一致。
7. **清理死代码/死 token**，把魔法数字（6、119、18、1px 间距）抽成命名常量。

---

## 五、分区明细

分区明细逐行见配套 CSV《全仓库UI一致性盘点.csv》。以下为各区域最突出的一两条问题索引：

| 区域 | 最突出问题 |
|---|---|
| 工具栏/地址栏/图标气泡/红点 | 暗色背景三值、AI 组件字号三种写法、气泡基类一半原生一半空壳 |
| 侧边栏/书签 | #1F62EE 硬编码 5 处、字号 5 档、图标 16/20/24 三套、两个书签弹窗布局不一致 |
| 信息条/控件/主题 | `LenovoMdTextButton`/`CloseButton` 均未用 token、10 个 InfoBar delegate 层各写各的 |
| 标签页/框架/头像 | tab 圆角/insets 与原生差异大、标题栏按钮高度三分支、头像绕过 token |
| 翻译模块/上游覆盖 | 圆角 6+ 套值、翻译面板样式裸奔无宏、颜色半 token 半硬编码 |
