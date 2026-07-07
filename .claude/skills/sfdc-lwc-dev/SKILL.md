---
name: sfdc-lwc-dev
description: Salesforce DX + LWC + Experience Cloud 项目（本仓库 MyPage 契約照会履歴デモ）的开发操作规程与踩坑速查表。涵盖 sf CLI 命令模板、FlexiPage 结构规则、Apex/LWC 安全写法（USER_MODE、@wire vs 命令式调用、动态 SOQL 绑定变量）、本项目的工作纪律（TODOLIST 双同步、devlog、"行动"确认制）、以及教材写作规范（中文讲解+日语注释+管理界面操作步骤）。当用户要写/改 Apex、LWC、FlexiPage、权限集、Experience Cloud 站点，或要更新 TODOLIST/教材/devlog/CONVENTIONS 时，主动调用本 skill 对照检查，避免重复踩坑或漏掉文档同步。
---

# SFDC / LWC / Experience Cloud 开发规程（本项目专用）

本 skill 是本仓库（`G:\FightWithLWC\Experience Cloud`）积累的操作规程和踩坑速查表，
不是通用 Salesforce 教程。每次要写代码、部署、或写文档时，先对照这里，能避免重复犯错。

## 何时查阅哪一节

| 你正在做的事 | 看这一节 |
|---|---|
| 敲 `sf` 命令（部署/查询/开 org） | [sf CLI 命令模板](#sf-cli-命令模板) |
| 改 FlexiPage / App Builder / Experience Builder 布局 | [FlexiPage 结构规则](#flexipage-结构规则) |
| 写 Apex 方法给 LWC 调用 | [Apex 安全写法](#apex-安全写法) |
| LWC 里要不要用 `@wire` | [@wire vs 命令式调用](#wire-vs-命令式调用) |
| 改完东西要不要更新文档 | [工作纪律](#工作纪律必守) |
| 写 `docs/教材/` 里的章节 | [教材写作规范](#教材写作规范) |
| 教材/面接対策ガイド改完要不要重新导出 Word/HTML | [Word/HTML 导出流水线](#wordhtml-导出流水线) |

---

## sf CLI 命令模板

```powershell
# 部分部署（只传变化的目录，快）
sf project deploy start --source-dir "force-app/main/default/lwc"
sf project deploy start --source-dir "force-app/main/default/classes"
# 可以叠加多个 --source-dir
sf project deploy start --source-dir "force-app/main/default/classes" --source-dir "force-app/main/default/lwc"

# 全量部署
sf project deploy start

# 打开 org 里的页面 —— 默认用 Chrome（用户偏好）
sf org open --path "lightning/n/Contract_Inquiry_History" --browser chrome

# 灌样例数据
sf data import tree --files "data/Contracts.json"

# 查数据
sf data query --query "SELECT COUNT() FROM Contract__c"

# LWR サイトのメタデータを取得（型は ExperienceBundle ではなく DigitalExperienceBundle！）
sf org list metadata --metadata-type DigitalExperienceBundle   # 内部名を確認（例 site/MyPage1）
sf project retrieve start --metadata "DigitalExperienceBundle:site/MyPage1"
```

**踩坑：LWR サイトのメタデータ型を間違えやすい**
`ExperienceBundle` は Aura 時代の旧サイト用。`Build Your Own (LWR)` サイトは **`DigitalExperienceBundle`**
という別の型で、`site/<内部名>` という fullName を使う。取得先は
`force-app/main/default/digitalExperiences/site/<内部名>/`。中身の JSON は内部形式で**手書き非推奨**
（バージョン管理・バックアップ目的のみ。変更は Experience Builder 側で行う）。

**踩坑：PowerShell 解析 `sf --json` 输出**
`sf` 的更新提醒等警告走 stderr。如果用 `2>&1` 把 stderr 合并进 stdout，警告文字会混进 JSON 导致 `ConvertFrom-Json` 解析失败。
正确做法：**不要合并 stderr**，直接读 stdout；如果输出里混了警告行，从第一个 `{` 开始截取再 parse。

---

## FlexiPage 结构规则

FlexiPage 是"页面布局容器"的元数据格式——App Builder（内部）和 Experience Builder（站点）编辑的都是它，只是编辑器和上下文不同。

**组件嵌套必须是这个层级**（API 67.0 验证过）：
```
flexiPageRegions > itemInstances > componentInstance > componentName
```
直接在根下写 `componentInstances` 会报 `Property 'componentInstances' not valid`。写 FlexiPage XML 时对照现有的
[Contract_Inquiry_History.flexipage-meta.xml](../../../force-app/main/default/flexipages/Contract_Inquiry_History.flexipage-meta.xml) 抄结构，不要凭记忆手写。

**踩坑：ナビゲーションメニュー建好≠自动显示**——`Build Your Own (LWR)` 的 Header 从空白开始，
必须手动把「ナビゲーションメニュー」组件从组件面板拖进 Header 区域，再在属性面板里指定用哪个菜单
（例 `Default Navigation`），否则 Preview/发布后页面上看不到导航（第8章 8-5b）。

**LWC 要在 Experience Cloud 站点里可见**，`.js-meta.xml` 的 `targets` 必须包含：
```xml
<target>lightningCommunity__Page</target>
```
（内部 App Builder 用的是 `lightning__AppPage` / `lightning__RecordPage` 等，两者可以共存。）

**权限集踩坑**：必须项目（`required=true`）不能通过权限集设置 FLS，会报"必須項目…にはリリースできません"。
从权限集的字段列表里把它删掉即可（必填字段本来就默认可见/可写，不需要额外授权）。

---

## Apex 安全写法

**读取一律带 `WITH USER_MODE`**（静态 SOQL）或 `AccessLevel.USER_MODE`（`Database.query`/`queryWithBinds`），
让 SOQL 自动套用当前执行用户的对象/字段级权限（FLS），不要用 `without sharing` 或裸 SOQL 绕过权限检查。

**动态 SOQL 必须用绑定变量，绝不能字符串拼接用户输入**：

```apex
// 反面教材 —— SOQL 注入风险
String soql = 'SELECT Id FROM Contract__c WHERE HolderName__c = \'' + input + '\'';

// 正确写法 —— 值放进 Map，用 :变量名 引用
Map<String, Object> binds = new Map<String, Object>();
binds.put('holderName', '%' + input + '%');
String soql = 'SELECT Id FROM Contract__c WHERE HolderName__c LIKE :holderName';
return Database.queryWithBinds(soql, binds, AccessLevel.USER_MODE);
```

动态拼 WHERE 时，**只把用户实际填写的条件加进去**（用 `String.isNotBlank()` 判断），不要无条件把所有字段都拼上——
空值条件会变成"要求字段等于空字符串"，导致查不到任何数据。

---

## @wire vs 命令式调用

| | `@wire`（声明式） | 命令式调用 |
|---|---|---|
| 触发时机 | 页面渲染时/参数变化时自动 | 手动调用（按钮点击等） |
| Apex 端要求 | 必须 `cacheable=true`，且是只读方法 | 不加 `cacheable`（或显式关闭） |
| 结果接收 | 自动注入到 wire 回调的 `{data, error}` | 返回 `Promise`，用 `.then/.catch/.finally` |
| 适用场景 | 固定条件的只读列表 | 搜索、提交、任何"引数会变"的调用 |

选择依据一句话：**"打开就自动拿"用 `@wire`，"按下按钮才去拿"用命令式**。

参考实现：[ContractController.searchContracts](../../../force-app/main/default/classes/ContractController.cls)
和 [contractInquiryHistory.js](../../../force-app/main/default/lwc/contractInquiryHistory/contractInquiryHistory.js) 里的 `runSearch()`。

---

## 工作纪律（必守）

这些是本项目在 `CLAUDE.md` 里定的规矩，写代码/做变更前必须对照：

1. **"行动"才动手** —— 用户没说"行动"之前，只出方案/计划，不改代码或 org 配置。
2. **TODOLIST 双同步** —— [`TODOLIST.md`](../../../TODOLIST.md) 的"速览表"和"详情区"必须同时更新，不能只改一处。任务完成后把速览表贴出来跟用户对一下。
3. **踩坑双记录** —— 可复用的坑同时写进 [`docs/CONVENTIONS.md`](../../../docs/CONVENTIONS.md) 和这个 skill（或 memory）。
4. **文档同步** —— 改了用户能看到的功能，同步更新 README / 教材 / TODOLIST。
5. **devlog** —— 每个工作阶段写一篇 `devlog/YYYY-MM-DD_HH-mm.md`，**用北京时间（UTC+8）**。
6. **方案优先可视化** —— 功能提案尽量配 mockup，不要只写文字。
7. **修改前后都要扫描边界** —— 改动前用 grep 确认影响范围，改完再扫一遍周边，避免破坏无关功能。
8. **代码注释用日语**（中等密度，模拟日本项目），**教材讲解用中文**，**对话交流用中文**。

---

## 教材写作规范

`docs/教材/` 面向 LWC/Experience Cloud 初学者（本项目用户本人），每章除了代码讲解，
**必须**包含"管理界面操作"小节——只写代码不够，因为很多操作（建站、拖组件、配权限）根本不在代码里。

**管理界面操作小节的写法**：
- 用编号步骤，明确写出点击路径：`Setup（齿轮）→ 搜索框输入「XXX」→ 点击「YYY」→ ...`
- 每一步只做一件事，避免"配置好各项设置"这种模糊表述
- 涉及 Experience Cloud 建站/导航/组件拖放/权限分配的章节，这个小节要写得**格外详细**（这是用户明确要求的重点）
- 章末保留"この章で覚えること"式的要点总结（跟现有章节风格一致）
- **界面关键字用日文，英文放半角括号里**（用户的 SFDC 环境大概率是日文界面）。
  例：クイック検索（Quick Find）、設定（Setup）、デジタルエクスペリエンス（Digital Experiences）、公開（Publish）。
- **手顺里所有界面锚点必须先查证再落笔——禁止臆测、禁止过度自信（硬规则）。**
  界面锚点＝手顺中出现的菜单名、按钮名、字段名、下拉选项、Tab 名等一切描述性文言。写错会直接误导用户逐字操作、破坏可读性。
  - 查证途径（按优先级）：Salesforce 官方日文文档（help.salesforce.com，URL 加 `&language=ja` 参数，用 WebFetch/WebSearch）、
    用户提供的截图、org 实际界面。
  - 只有稳定高把握的通用词可凭记忆直接写：設定、公開、保存、キャンセル、クイック検索 等。
  - 精确下拉选项、随版本变化的标签，一律先查官方日文文档确认；查不到才写"（推测，以实际界面为准）"并请用户现场核对。
  - 用户/官方纠正过一次的术语，**全局 grep 统一替换**，别只改一处，并同步重新生成 Word/HTML 汇编。
  - 已确认的术语示例：メニューエディター、種別、**メニューの表示ラベル（Menu Display Label）**、
    **サイトページ（Site Page，链接站内页面用；不是"既存のページ"）**、一般公開、メニューを保存、Default Navigation、ナビゲーション。

参考现有章节结构：[docs/教材/README.md](../../../docs/教材/README.md) 目录、
[06-检索表单与命令式Apex.md](../../../docs/教材/06-检索表单与命令式Apex.md)（代码为主的章节写法）。
Experience Cloud 建站那一章要以"管理界面操作"为主线，代码部分只是把已有 LWC 拖进去这一步。

---

## Word/HTML 导出流水线

`docs/教材/*.md` 和 `docs/面接対策_MyPage_ExperienceCloud.md` 都有对应的 **Word（.docx）+ HTML 双版本汇编**，
是用户要求"随时能看效果"而固化的产物。**Markdown 是唯一正本**，Word/HTML 是每次改完 md 后重新生成的成果物，
不要手工去改 Word/HTML。

**改完任意 `.md` 后，必须重新跑生成脚本**（脚本已固化在仓库 [tools/docgen/](../../../tools/docgen/README.md)，
不是临时文件）：

```powershell
# 教材汇编（docs/教材/MyPage教材.docx / .html）
node tools/docgen/build_html.js
node tools/docgen/build_docx.js

# 面接対策ガイド（docs/面接対策_MyPage_ExperienceCloud.docx / .html）
node tools/docgen/build_interview_html.js
node tools/docgen/build_interview_docx.js
```

**管理界面模拟图（mockup）机制**：教材第8章、面接対策ガイド里的架构图/界面示意图，是先写成
HTML/SVG 片段（`docs/教材/assets/mockups.js`、`docs/assets/interview_mockups.js`），
用无头 Chrome（`--headless=new --force-device-scale-factor=2`）截图成 PNG（`render_mockups.js` /
`render_interview.js`），HTML 版直接内嵌 HTML/SVG 源码、Word 版插入 PNG。`.md` 源文件里用
`<!--MOCKUP:图id-->` 标记插入位置。改图先改 `mockups.js`，重新跑 `render_*.js`，再跑 `build_*`。

**Word 生成后必须校验**（PowerShell 默认 GBK 编码会导致中日文校验报错，要强制 UTF-8）：
```powershell
$env:PYTHONUTF8=1; $env:PYTHONIOENCODING='utf-8'
python <docx-skill路径>/scripts/office/validate.py "docs/教材/MyPage教材.docx"
```

依赖：`npm install -g docx`（Word 生成）、Chrome 已装在
`C:\Program Files (x86)\Google\Chrome\Application\chrome.exe`（截图 mockup 用）。
