# Salesforce Knowledge Custom Report Type 手顺书

## 1. 目的

本手顺书说明如何为 Lightning Knowledge 建立 Custom Report Type（自定义报表类型），实现：

- 显示 `Knowledge__kav` 的标准字段和自定义字段。
- 在 Report 中按照 Data Category 层级进行筛选。
- 使用 Metadata 管理并部署 CRT 和 Report。

> 本文讨论的是 **Custom Report Type**，不是 Record Type。
> Record Type 控制记录分类、页面布局和 Picklist；Custom Report Type 控制 Report 可以使用的对象、关系和字段。

文中图片为操作示意图，字段和 API Name 均来自本次 `trailheadOrg` 实际验证结果。

---

## 2. 最终结构

![Knowledge CRT 数据结构](./images/custom-report-type/01-architecture.svg)

正确结构：

```text
Knowledge__ka
    └── Knowledge__kav（Outer Join）
```

关键原则：

1. Primary Object 使用 `Knowledge__ka`。
2. `Knowledge__kav` 作为 Related Object。
3. `Knowledge__kav` 不能作为 CRT 的最外层对象。
4. Data Category Selection 不需要作为普通 Related Object 加入 CRT。
5. Category 层级条件配置在具体 Report 中。

---

## 3. 前置条件

### 3.1 Lightning Knowledge 已启用

路径：

```text
Setup
→ Knowledge Settings
→ Enable Lightning Knowledge
```

对应 Metadata：

```xml
<KnowledgeSettings xmlns="http://soap.sforce.com/2006/04/metadata">
    <enableKnowledge>true</enableKnowledge>
</KnowledgeSettings>
```

> Lightning Knowledge 启用后不能关闭。

### 3.2 准备 KAV 字段权限

需要确保运行 Report 的用户拥有 `Knowledge__kav` 自定义字段的读取权限。

本次 POC 字段：

| API Name | 类型 |
|---|---|
| `FAQ_Code__c` | Text |
| `FAQ_Audience__c` | Picklist |
| `FAQ_ReviewDate__c` | Date |

没有 FLS 读取权限时，字段可能已经在 CRT 中，但 Report Builder 仍然看不到。

---

## 4. 新建 Custom Report Type

进入：

```text
Setup
→ Report Types（レポートタイプ）
→ New Custom Report Type
```

![创建 Custom Report Type](./images/custom-report-type/02-create-report-type.svg)

输入内容：

| 项目 | 设定值 |
|---|---|
| Primary Object | `Knowledge` |
| Primary Object API | `Knowledge__ka` |
| Report Type Label | `FAQ Knowledge with Categories` |
| Report Type Name | `FAQ_Knowledge_with_Categories` |
| Category | `Other Reports` |
| Deployment Status | `Deployed` |

注意：

- UI 中通常显示对象 Label `Knowledge`。
- 不要尝试把 `Knowledge__kav` 作为 Primary Object。
- Report Type Name 部署后对应报表类型：

```text
FAQ_Knowledge_with_Categories__c
```

---

## 5. 设定 Knowledge Version 关系

保存 CRT 后，进入对象关系定义：

```text
Define Report Records Set
→ Click to relate another object
→ Knowledge Version
```

选择允许主记录没有相关版本的关系，即 Outer Join。

![设定 Knowledge Version Outer Join](./images/custom-report-type/03-join-version.svg)

对应 Metadata：

```xml
<baseObject>Knowledge__ka</baseObject>

<join>
    <outerJoin>true</outerJoin>
    <relationship>Knowledge__kav</relationship>
</join>
```

这里的：

```xml
<relationship>Knowledge__kav</relationship>
```

是 Salesforce Knowledge CRT 使用的特殊关系。

不要使用：

```xml
<relationship>DataCategorySelections</relationship>
```

该关系可以用于部分 SOQL 场景，但不能作为这个 CRT 的普通 Related Object。

---

## 6. 编辑 CRT Layout

进入：

```text
Custom Report Type Detail
→ Edit Layout
```

建议建立两个 Section：

```text
Knowledge Article Fields
Knowledge Version Fields
```

![配置 CRT Layout](./images/custom-report-type/04-layout-sections.svg)

### 6.1 Article Section

加入：

```text
ArticleNumber
```

Metadata：

```xml
<columns>
    <checkedByDefault>true</checkedByDefault>
    <field>ArticleNumber</field>
    <table>Knowledge__ka</table>
</columns>
```

### 6.2 Version Section

建议加入：

```text
Title
PublishStatus
Language
VersionNumber
IsLatestVersion
CreatedDate
FAQ_Code__c
FAQ_Audience__c
FAQ_ReviewDate__c
```

KAV 字段必须使用完整 Table 路径：

```xml
<columns>
    <checkedByDefault>true</checkedByDefault>
    <field>FAQ_Code__c</field>
    <table>Knowledge__ka.Knowledge__kav</table>
</columns>
```

不要写成：

```xml
<table>Knowledge__kav</table>
```

### 6.3 Section 的含义

Section 只是 Report Builder 中的字段分组。

管理员可以建立：

```text
FAQ 基本信息
FAQ 发布管理
FAQ 运营管理
```

即使字段都属于 `Knowledge__kav`，也可以分到不同 Section。Section 不会改变字段所属对象或对象关系。

---

## 7. 配置 Data Category Group

Data Category Group 必须绑定到：

```text
KnowledgeArticleVersion
```

示例层级：

```text
All FAQ Categories
├── Insurance
│   ├── Automobile
│   └── Property
└── Account and Service
    ├── Claims
    └── Policy Changes
```

Metadata 关键部分：

```xml
<objectUsage>
    <object>KnowledgeArticleVersion</object>
</objectUsage>
```

不要写：

```xml
<object>Knowledge__kav</object>
```

---

## 8. 新建 Report

进入：

```text
Reports
→ New Report
→ Other Reports
→ FAQ Knowledge with Categories
```

添加字段：

```text
Article Number
Title
Publish Status
Language
FAQ Code
FAQ Audience
FAQ Review Date
```

Report Metadata 中的 KAV 字段路径与 CRT Layout 不同。

正确：

```xml
<field>Knowledge__ka.Knowledge__kav$FAQ_Code__c</field>
```

错误：

```xml
<field>Knowledge__kav$FAQ_Code__c</field>
```

错误写法会导致：

```text
Invalid field name
```

---

## 9. 添加 Category 层级筛选

在 Report Builder 中打开 Filters，选择 Data Category Group、Category 和层级方向。

![Data Category 层级筛选](./images/custom-report-type/05-category-filter.svg)

示例要求：

```text
Category Group = FAQ Categories
Category = Automobile
范围 = Automobile 及其下级分类
```

Metadata：

```xml
<dataCategoryFilters>
    <dataCategory>Automobile</dataCategory>
    <dataCategoryGroup>FAQ_Categories</dataCategoryGroup>
    <operator>below</operator>
</dataCategoryFilters>
```

常见 Operator：

| Operator | 含义 |
|---|---|
| `at` | 仅当前分类 |
| `above` | 当前分类及父分类 |
| `below` | 当前分类及子分类 |
| `aboveOrBelow` | 当前分类、父分类和子分类 |

Category 条件写在具体 Report 中，不写进 CRT Join。

---

## 10. 日期范围检查

Salesforce 可能自动设置“本财季”等默认日期范围。

如果报表要求显示全部 POC 数据，建议显式检查 Time Frame Filter。

本 POC 使用：

```xml
<timeFrameFilter>
    <dateColumn>Knowledge__ka.Knowledge__kav$CreatedDate</dateColumn>
    <endDate>2099-12-31</endDate>
    <interval>INTERVAL_CUSTOM</interval>
    <startDate>2000-01-01</startDate>
</timeFrameFilter>
```

`INTERVAL_ALL` 不是有效的 Metadata 枚举值。

---

## 11. 部署

### 11.1 校验 CRT

```powershell
sf project deploy start `
  --target-org trailheadOrg `
  --source-dir force-app/main/default/reportTypes/FAQ_Knowledge_with_Categories.reportType-meta.xml `
  --dry-run `
  --wait 10
```

### 11.2 部署 CRT

```powershell
sf project deploy start `
  --target-org trailheadOrg `
  --source-dir force-app/main/default/reportTypes/FAQ_Knowledge_with_Categories.reportType-meta.xml `
  --wait 10
```

### 11.3 校验 Report

```powershell
sf project deploy start `
  --target-org trailheadOrg `
  --source-dir force-app/main/default/reports/FAQ_Knowledge_POC `
  --dry-run `
  --wait 10
```

---

## 12. 验证清单

- [ ] Lightning Knowledge 已启用。
- [ ] Primary Object 是 `Knowledge__ka`。
- [ ] Related Object 是 `Knowledge__kav`。
- [ ] Join 是 Outer Join。
- [ ] KAV 字段的 Table 是 `Knowledge__ka.Knowledge__kav`。
- [ ] 用户拥有 KAV 自定义字段读取权限。
- [ ] Data Category Group 绑定到 `KnowledgeArticleVersion`。
- [ ] Report Builder 能看到 KAV 自定义字段。
- [ ] Report Builder 能看到 Data Category 层级。
- [ ] Category `below` 筛选结果符合预期。
- [ ] 已检查默认日期范围。
- [ ] `--dry-run` 成功后再正式部署。

---

## 13. 常见错误

### `Knowledge__kav cannot be the outermost table`

原因：

```text
Knowledge__kav 被设为 baseObject
```

修正：

```xml
<baseObject>Knowledge__ka</baseObject>
```

### `No such relationship DataCategorySelections`

原因：

```text
把 SOQL Child Relationship 当成 CRT Related Object
```

修正：

- CRT 只连接 `Knowledge__kav`。
- Category Group 绑定 `KnowledgeArticleVersion`。
- Category 条件放在 Report 中。

### `Invalid field name: Knowledge__kav$Title`

修正：

```xml
<field>Knowledge__ka.Knowledge__kav$Title</field>
```

### 字段在对象上存在，但 Report Builder 看不到

检查：

1. 字段是否加入 CRT Layout。
2. 用户是否有字段读取权限。
3. Permission Set 是否已分配。
4. Report 是否使用正确的 CRT。

---

## 14. 工程文件

```text
force-app/main/default/
├── dataCategoryGroups/
│   └── FAQ_Categories.datacategorygroup-meta.xml
├── objects/Knowledge__kav/fields/
│   ├── FAQ_Code__c.field-meta.xml
│   ├── FAQ_Audience__c.field-meta.xml
│   └── FAQ_ReviewDate__c.field-meta.xml
├── permissionsets/
│   └── Knowledge_Report_POC.permissionset-meta.xml
├── reportTypes/
│   └── FAQ_Knowledge_with_Categories.reportType-meta.xml
├── reports/
│   ├── FAQ_Knowledge_POC.reportFolder-meta.xml
│   └── FAQ_Knowledge_POC/
│       ├── FAQ_All_Articles.report-meta.xml
│       ├── FAQ_Published_Articles.report-meta.xml
│       └── FAQ_Automobile_Category.report-meta.xml
└── settings/
    └── Knowledge.settings-meta.xml
```
