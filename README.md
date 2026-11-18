# 联想浏览器 PC 端设计规范

Mac 与 Windows 共用的维护入口。GitHub 存放规范摘要、项目交接和已选用的图标源文件。组件、样式、变量和画板以 Figma 源文件为准。

## 开始任何浏览器 PC 需求前

新线程或新进程先读取本 README，再读 [执行规则 AGENTS.md](AGENTS.md) 和 [当前规范上下文 CONTEXT.md](CONTEXT.md)，随后打开任务涉及的 Figma 规范节点。Mac 与 Windows 共用这套入口。开始修改前同步仓库最新版本，并检查当前工作区已有修改。

- 做需求时，优先使用现有规范组件、实例、文字样式和颜色变量。覆盖不足的部分明确反馈，由用户决定是否补充规范组件。
- 回填样式时，在对应规范区放可编辑的实际样式和关键状态，检查需求稿是否重新引用了规范实例。
- 回填图标时，逐个查重并打散合入现有分类，沿用网格、命名和排列。需求稿重新绑定母版，保留场景尺寸和颜色。具体步骤见 [图标回填与分类合并](AGENTS.md#图标回填与分类合并)。
- 规范缺失的图标默认从 IconPark 下载原版 SVG，保存本地来源记录，交付时同步新增清单。3D 图片与插画按现有视觉资源分类归位。
- 交付附实际修改的 Figma 节点、验证结果和规范缺口。仓库说明与 Figma 不一致时，结合最近变更记录核对并反馈差异。

## 规范与项目入口

- [浏览器 PC 规范](https://www.figma.com/design/UZ7lBn8owqLzarfDYM1j5Z?node-id=1-2)
- [弹窗与浮层](https://www.figma.com/design/UZ7lBn8owqLzarfDYM1j5Z?node-id=2206-7927)
- [11 月版 · 书签项目](https://www.figma.com/design/yW4AKtnztP3p5uvDLMBKYw?node-id=90-8896)
- [维护上下文](CONTEXT.md)
- [跨平台维护流程](AGENTS.md)
- [IconPark 图标来源和许可证](icons/iconpark/README.md)

Windows 上已有材料需要合入时，参照 [跨平台维护流程](AGENTS.md) 创建独立分支，提交 PR 后逐项对照。
