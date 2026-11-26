# HTML 组件库复核交接 · 2026-11-25

## 本轮收尾（2026-11-25 第三次交接 · 任务完成）
- 站点外壳改为 HeroUI 文档风格（提交 91e7cef、ecc1f6b 及后续）：顶栏+分组左导航+预览卡片；按用户反馈去掉导航竖线/底色、组标题改小号大写与项目区分、移除右侧 On this page、正文居中（920px）、搜索框纯圆角、浏览器框架自适应宽度不裁切、书签栏留 3 项、常驻页签选中态按 Figma 2629:2891 绑活动表面。
- Figma 连接恢复方式：远程 MCP 只接受 OAuth（旧 token 过期、starter 账号无桌面本地 Dev Mode MCP），改用 m-x-k4.17 账号 PAT 走 REST API（`X-Figma-Token`），可导出参考图与节点数据；PAT 无写入 scope。
- 单选列表按 Figma 2473:2725 补齐：「选中=是」右侧 48×28 蓝色文字小按钮「预览」（11px/左右10px/圆角14），仅选中项显示。Playwright 实测 box=48×28、未选中项不可见，浅深截图 `output/review/radio-list-*.png` 逐张对照通过。
- 临时深色检查 frame 2706:2692（含 2706:2693/2909/2915）已由用户经深链手动删除，REST 核实组件页无残留。
- 全量视觉复核：用 REST 导出 16 个规范节点（1868:3049、2125:4500、2401:2690、1970:3332、1952:3297、1952:3395、1888:4270、2473:2725、1915:4805、1985:26024、2078:4290、2291:2836、2226:2906、2142:5829、2011:4191、2012:3463）存于 `output/review/figma/`，与 HTML 逐组人工对照：按钮、表单、菜单、设置、弹窗、浏览器框架全部一致。Toast 彩色底 vs HTML 中性底为用户已确认决策，维持不变。
- tianxicode.jsonc 的 figma 远程 MCP 置为 enabled:false（避免过期 OAuth 卡启动）。
- 结论：HTML 样式、图标与当前 Figma 规范一致，验收完成。

## 前轮记录（2026-11-25 第二次交接）
- results.txt 完整：22 路由组合 + 选择器/开关/弹窗交互全部通过，无页面错误，360px 弹窗实测 360×144。
- 预览服务曾中断，已用 `python3 -m http.server 8828 --directory html` 重启。
- 补拍并逐张人工查看 settings/browser/icons/colors 两主题截图（此前缺失）。注意：`?check=` 参数不生效，主题实际由 localStorage `pc-spec-theme` 决定；脚本已改为 setItem+reload，并在截图前校验 data-theme，防止浅色误存为深色文件。
- 深色验收结论：状态切图经遮罩+currentColor 随主题（深色框架截图图标为浅色）；复选/开关/单选选中蓝、按钮前景、描边实底 #2C2C2E、Toast 中性底、页签栏 #18181B／活动表面 #2C2C2E、字体、弹窗阴影均符合。切图资源页直接展示原始 SVG，黑色填充单色文件深色下偏暗属预期。
- 单选列表的“辅助操作/预览按钮”在 HTML 中未呈现，需对照 Figma 2473:2725 确认是否补齐（新样式需用户确认）。
- Figma 访问受阻：FIGMA_OAUTH_TOKEN 与 FIGMA_ACCESS_TOKEN 均返回 Token expired（REST 与 MCP 同受影响）。临时 frame 2706:2692 删除必须等用户重新授权 Figma 后执行，删除前确认子实例 2706:2693、2706:2909、2706:2915 无其他引用。
- html/README.md 验收段与 CONTEXT.md「HTML 组件库」已同步本轮结论。output/、.playwright-cli/ 仍为临时产物不提交。
- 已提交 2bd931b 并成功推送 origin/main（此前超时问题已消失，86bc688..2bd931b 全部上云）。

## 用户目标
HTML 样式、图标与当前 Figma 完全一致。继续审查并修正，不能声称已全部完成。规范文件 UZ7lBn8owqLzarfDYM1j5Z，组件页1:2、图标页1:3。先读 README、AGENTS、CONTEXT、本文件。

## 已完成
- 首版 HTML 在 html/，本地提交7b55ebc；此前 GitHub 两次连接超时，尚未上传。
- 本轮修正工具栏缺失图标、问AI专用按钮、空心收藏星、常驻页签、窗口辅助图标、六个书签项，均用 Figma 原始 SVG。
- 修正按钮实际宽度（取消占位边框）、小按钮11px/左右10px、复选框20热区内16图形、开关40×24热区（切图阴影高26）、分段124×32、Toast40高/图文4间距、弹窗留白/阴影、设置行48/64高、输入区880×114结构。
- 下拉改为规范菜单，支持键盘、选择与关闭。新增原始资源与来源清单 review-icons.json、feedback-icons.json。
- 用户已确认 Toast 中性底＋状态图标；本机汉仪旗黑＋系统字体回退。字体本机实际PostScript名HYQiHei_60S、HYQiHei_70S，CSS已修正。
- 用户明确批准修复Figma两处绑定：工具栏2015:3521、书签栏2015:3617改为背景/浏览器框架/活动表面；单选列表2473:2709与2473:2715的背景、描边、标题、说明改为现有变量。已执行，未新增变量。

## 尚未完成／必须继续
1. 当前修改尚需全面截图与交互验收，特别检查两主题状态切图（静态浅色SVG在深色下可能未跟随主题蓝）、单选列表预览按钮、字体与阴影精度。
2. Figma存在临时深色检查frame 2706:2692，子实例2706:2693、2706:2909、2706:2915。检查完成必须删除临时frame。没有改原组件主题。
3. 导出深色控件失败原因已明确：实例放y500，父frame高400且裁切，导致无可见图层。失败原子回滚。下一位放可见区域或临时关闭裁切后导出，再清理。不能把失败当成已导出。
4. 截图工具get_screenshot返回JSON image_url而非image块，需按返回说明下载再看；之前深色截图未实际查看。
5. 本轮截图 output/review/*-light.png、*-dark.png 已生成。最后检查脚本/tmp/pc-spec-review-run.js：第一轮完成22路由、选择器/开关/弹窗操作后因require不可用未保存结果；已改return结果重跑，已核对 output/review/results.txt 完整：22个页面主题组合、errors为空、badImages全部为空；选择器及开关检查未抛错，弹窗360×144。截图尚未全部人工对照，不能认定视觉一致。
6. CUA连接两次超时，MCP Playwright提示现有profile占用。已通过独立 Playwright CLI 浏览器完成截图：node /Users/markun/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core/lib/tools/cli-client/cli.js -s=pc-spec-review ... 。该命令需要缓存目录权限；已获自动审核通过。npm wrapper缓存权限有问题，不要改用户缓存权限。
7. HTTP预览端口8828，若中断后没运行则从仓库运行 python3 -m http.server 8828 --directory html 。用户预览 http://localhost:8828/。
8. HTML README、README入口、AGENTS间距规则和CONTEXT已更新。GitHub此前超时，本次fetch返回403，远端最新状态仍未核实，尚未推送。完成剩余视觉复核后再交付。
9. .playwright-cli/ 与 output/ 是临时验证产物，不全部提交；交接文档可保留关键结果。避免包含临时FigmaURL或凭证。

## Figma工具
使用mcp__codex_apps__figma_*（旧mcp__figma曾无权限）。当前sessionId 710bb792-90c3-4f21-9d7d-748d39387fae。use_figma前读figma-use技能；get_design_context带skillNames figma-design-to-code。所有变更返回受影响节点ID。

## 边界
只复用现有规范；缺口先让用户确认。原AI演示站未修改。本轮不能宣称完全一致，需完成上述验证。

## 2026-11-26 小按钮字号统一

用户确认：小按钮（高28）统一为12/17、HYQiHei 60S，各外观及状态一致；最小宽48、左右内边距10保持。大按钮44高与中按钮36高继续14/20。HTML已同步。Figma更新被字体加载阻断：当前连接返回字体族HYQiHei不存在，事务未执行；Figma尚未修改。待恢复字体可用后，复用或建立「字体排版/控件/操作文字 12」并绑定所有小按钮文字。历史11px记录已被本条取代。

2026-11-26 后续确认：已将36处小按钮文字直接换绑「字体排版/正文/辅助说明 12」（样式ID S:fc451b72a6f67e3a16e553113459c40d9238fe81,），实测全部12/17、HYQiHei 50S。用户将自行把该样式50S改成60S。此前Figma未修改的阻塞记录已被本条取代；HTML保留最终目标60S。
