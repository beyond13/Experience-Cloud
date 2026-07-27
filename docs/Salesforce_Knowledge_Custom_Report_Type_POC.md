# Salesforce Knowledge Custom Report Type 设定与验证

## 1. 文档目的

本文记录在 `trailheadOrg` 中完成的 Salesforce Lightning Knowledge 报表 POC，重点说明：

- 如何定义 Knowledge 的 Custom Report Type（CRT，自定义报表类型）。
- 如何在 CRT 中使用 `Knowledge__kav` 上的自定义字段。
- 如何让 Report 使用 Data Category 层级筛选。
- 对应的 Metadata 文件、部署命令和验证方法。

> 注意：本文讨论的是 **Custom Report Type**，不是 **Record Type**。
> Record Type 用于区分记录的业务类型、页面布局和 Picklist；Custom Report Type 决定 Report 可以查询哪些对象、字段和对象关系。

---

## 2. 已验证的最终结论

Knowledge 报表的正确数据关系是：

```text
Knowledge__ka
    └── Knowledge__kav（Outer Join）
```

- `Knowledge__ka`：文章主体，一篇文章一个稳定的 Article 记录。
- `Knowledge__kav`：文章版本，保存标题、语言、发布状态以及自定义字段。
- CRT 的 `baseObject` 必须使用 `Knowledge__ka`。
- 通过 Salesforce 特殊关系 `Knowledge__kav` 将版本对象加入 CRT。
- `Knowledge__kav` 不能作为 CRT 的最外层对象。
- Data Category 不需要作为普通 Related Object 加入 CRT。
- 当 Knowledge Version 已加入 CRT，并且 Data Category Group 绑定到 `KnowledgeArticleVersion` 后，Report Builder 会自动提供 Category 层级筛选。

---

## 3. 前置条件

### 3.1 启用 Lightning Knowledge

Metadata：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<KnowledgeSettings xmlns="http://soap.sforce.com/2006/04/metadata">
    <enableKnowledge>true</enableKnowledge>
</KnowledgeSettings>
```

文件：

```text
force-app/main/default/settings/Knowledge.settings-meta.xml
```

Lightning Knowledge 启用后不能关闭。本 POC 已在用户明确授权后启用。

### 3.2 字段级权限

仅仅创建 `Knowledge__kav` 自定义字段还不够。运行 Report 的用户必须拥有这些字段的读取权限，否则：

- CRT Metadata 可以部署；
- 但字段可能不出现在 Report Builder 或 Analytics Report Type Describe 中。

本 POC 使用 Permission Set：

```text
Knowledge_Report_POC
```

---

## 4. POC 自定义字段

本次在 `Knowledge__kav` 上建立：

| API Name | 类型 | 用途 |
|---|---|---|
| `FAQ_Code__c` | Text(50) | FAQ 业务编号 |
| `FAQ_Audience__c` | Picklist | Customer、Agent、Both |
| `FAQ_ReviewDate__c` | Date | FAQ 审查日期 |

字段 Metadata 位于：

```text
force-app/main/default/objects/Knowledge__kav/fields/
```

---

## 5. Data Category Group

本 POC 的分类结构：

```text
All FAQ Categories
├── Insurance
│   ├── Automobile
│   └── Property
└── Account and Service
    ├── Claims
    └── Policy Changes
```

关键 Metadata：

```xml
<objectUsage>
    <object>KnowledgeArticleVersion</object>
</objectUsage>
```

必须使用抽象对象名 `KnowledgeArticleVersion`，不能写成 `Knowledge__kav`。

文件：

```text
force-app/main/default/dataCategoryGroups/FAQ_Categories.datacategorygroup-meta.xml
```

---

## 6. Custom Report Type 的最终定义

文件：

```text
force-app/main/default/reportTypes/FAQ_Knowledge_with_Categories.reportType-meta.xml
```

完整结构：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<ReportType xmlns="http://soap.sforce.com/2006/04/metadata">
    <baseObject>Knowledge__ka</baseObject>
    <category>other</category>
    <deployed>true</deployed>
    <description>
        POC report type used to verify Salesforce Knowledge custom report type behavior.
    </description>

    <join>
        <outerJoin>true</outerJoin>
        <relationship>Knowledge__kav</relationship>
    </join>

    <label>FAQ Knowledge with Categories</label>

    <sections>
        <columns>
            <checkedByDefault>true</checkedByDefault>
            <field>ArticleNumber</field>
            <table>Knowledge__ka</table>
        </columns>
        <masterLabel>Knowledge Article Fields</masterLabel>
    </sections>

    <sections>
        <columns>
            <checkedByDefault>true</checkedByDefault>
            <field>Title</field>
            <table>Knowledge__ka.Knowledge__kav</table>
        </columns>
        <columns>
            <checkedByDefault>true</checkedByDefault>
            <field>PublishStatus</field>
            <table>Knowledge__ka.Knowledge__kav</table>
        </columns>
        <columns>
            <checkedByDefault>true</checkedByDefault>
            <field>Language</field>
            <table>Knowledge__ka.Knowledge__kav</table>
        </columns>
        <columns>
            <checkedByDefault>false</checkedByDefault>
            <field>VersionNumber</field>
            <table>Knowledge__ka.Knowledge__kav</table>
        </columns>
        <columns>
            <checkedByDefault>false</checkedByDefault>
            <field>IsLatestVersion</field>
            <table>Knowledge__ka.Knowledge__kav</table>
        </columns>
        <columns>
            <checkedByDefault>false</checkedByDefault>
            <field>CreatedDate</field>
            <table>Knowledge__ka.Knowledge__kav</table>
        </columns>
        <columns>
            <checkedByDefault>true</checkedByDefault>
            <field>FAQ_Code__c</field>
            <table>Knowledge__ka.Knowledge__kav</table>
        </columns>
        <columns>
            <checkedByDefault>true</checkedByDefault>
            <field>FAQ_Audience__c</field>
            <table>Knowledge__ka.Knowledge__kav</table>
        </columns>
        <columns>
            <checkedByDefault>false</checkedByDefault>
            <field>FAQ_ReviewDate__c</field>
            <table>Knowledge__ka.Knowledge__kav</table>
        </columns>
        <masterLabel>Knowledge Version Fields</masterLabel>
    </sections>
</ReportType>
```

### 6.1 关键元素说明

#### `baseObject`

```xml
<baseObject>Knowledge__ka</baseObject>
```

决定报表主体是 Knowledge Article。

#### `join`

```xml
<join>
    <outerJoin>true</outerJoin>
    <relationship>Knowledge__kav</relationship>
</join>
```

作用：

- 加入 Knowledge Version。
- 允许 Report 使用 KAV 的标准字段和自定义字段。
- `outerJoin=true` 表示 Article 即使没有满足条件的 Version，也不会在连接阶段直接被排除。

#### `table`

版本字段必须使用：

```xml
<table>Knowledge__ka.Knowledge__kav</table>
```

不能只写：

```xml
<table>Knowledge__kav</table>
```

#### `sections`

`sections` 只是 Report Builder 中的字段分组，不代表新增对象关系。

例如：

```xml
<masterLabel>Knowledge Version Fields</masterLabel>
```

可以按项目需要改成：

```text
FAQ 基本信息
FAQ 发布管理
FAQ 运营管理
```

同一个对象的字段可以被人为放入不同 Section。

---

## 7. UI 中对应的设定过程

如果通过 Setup 页面建立，操作逻辑如下：

1. 进入 `Setup → Report Types`。
2. 点击 `New Custom Report Type`。
3. Primary Object 选择 `Knowledge`，即 API Name 为 `Knowledge__ka` 的对象。
4. 输入：
   - Report Type Label：`FAQ Knowledge with Categories`
   - Report Type Name：`FAQ_Knowledge_with_Categories`
   - Category：`Other Reports`
   - Deployment Status：`Deployed`
5. 保存后进入对象关系定义。
6. 将 `Knowledge Version` 加为 Related Object。
7. 关系选择允许主记录不存在相关版本，即 Outer Join。
8. 进入 `Edit Layout`。
9. 将需要的 `Knowledge__kav` 字段加入 Layout。
10. 按业务需要建立 Section，并整理字段。

最终应当对应：

```text
Knowledge__ka
    └── Knowledge__kav
```

而不是：

```text
Knowledge__kav
    └── Knowledge__DataCategorySelection
```

---

## 8. 为什么不直接关联 Selection

REST/SOQL Describe 中可以看到：

```text
Knowledge__kav
    └── DataCategorySelections
```

对应对象：

```text
Knowledge__DataCategorySelection
```

但这不表示 CRT Metadata 支持把它当作普通 Related Object。

实际验证中，以下 CRT 关系部署失败：

```xml
<relationship>DataCategorySelections</relationship>
```

错误含义为：

```text
No such relationship DataCategorySelections on object Knowledge__kav
```

因此需要区分：

- SOQL Child Relationship
- Custom Report Type 支持的 Related Object

二者不是同一套关系能力。

---

## 9. Data Category 层级筛选

Category 筛选写在 Report Metadata 中，不写在 CRT 的 `join` 中。

示例：

```xml
<dataCategoryFilters>
    <dataCategory>Automobile</dataCategory>
    <dataCategoryGroup>FAQ_Categories</dataCategoryGroup>
    <operator>below</operator>
</dataCategoryFilters>
```

含义：

- Category Group：`FAQ_Categories`
- 当前 Category：`Automobile`
- 范围：Automobile 以及 Automobile 下方的全部子分类

常见操作方向：

| Metadata Operator | 含义 |
|---|---|
| `at` | 仅指定分类 |
| `above` | 指定分类及其父分类 |
| `below` | 指定分类及其子分类 |
| `aboveOrBelow` | 指定分类、父分类和子分类 |

Analytics API 最终将 `below` 保存为内部 operation：

```text
be
```

这属于 Salesforce 的内部表示，不需要在 Metadata 中手动写 `be`。

---

## 10. Report 中的 CRT 字段名

CRT Layout 与 Report Metadata 使用不同写法。

### CRT 中

```xml
<field>FAQ_Code__c</field>
<table>Knowledge__ka.Knowledge__kav</table>
```

### Report 中

```xml
<field>Knowledge__ka.Knowledge__kav$FAQ_Code__c</field>
```

错误写法：

```xml
<field>Knowledge__kav$FAQ_Code__c</field>
```

该写法会导致：

```text
Invalid field name
```

---

## 11. 已创建的示例 Report

Report Folder：

```text
FAQ Knowledge POC
```

### 11.1 FAQ All Articles

用途：

- 显示文章编号。
- 显示版本标题、语言、发布状态。
- 显示三个 POC 自定义字段。

### 11.2 FAQ Published Articles

追加过滤：

```xml
<filter>
    <criteriaItems>
        <column>Knowledge__ka.Knowledge__kav$PublishStatus</column>
        <operator>equals</operator>
        <value>Online</value>
    </criteriaItems>
</filter>
```

### 11.3 FAQ Automobile Category

追加 Category 层级过滤：

```xml
<dataCategoryFilters>
    <dataCategory>Automobile</dataCategory>
    <dataCategoryGroup>FAQ_Categories</dataCategoryGroup>
    <operator>below</operator>
</dataCategoryFilters>
```

---

## 12. 日期范围注意事项

Salesforce 可能自动为 Report 设置默认日期范围，例如“本财季”。这可能导致名为“All Articles”的报表漏掉历史记录。

本 POC 显式使用：

```xml
<timeFrameFilter>
    <dateColumn>Knowledge__ka.Knowledge__kav$CreatedDate</dateColumn>
    <endDate>2099-12-31</endDate>
    <interval>INTERVAL_CUSTOM</interval>
    <startDate>2000-01-01</startDate>
</timeFrameFilter>
```

不要使用：

```xml
<interval>INTERVAL_ALL</interval>
```

`INTERVAL_ALL` 不是有效的 `UserDateInterval` Metadata 枚举值。

---

## 13. 部署命令

部署 CRT：

```powershell
sf project deploy start `
  --target-org trailheadOrg `
  --source-dir force-app/main/default/reportTypes/FAQ_Knowledge_with_Categories.reportType-meta.xml `
  --wait 10
```

只校验 Report：

```powershell
sf project deploy start `
  --target-org trailheadOrg `
  --source-dir force-app/main/default/reports/FAQ_Knowledge_POC `
  --dry-run `
  --wait 10
```

正式部署 Report：

```powershell
sf project deploy start `
  --target-org trailheadOrg `
  --source-dir force-app/main/default/reports/FAQ_Knowledge_POC `
  --wait 10
```

---

## 14. 验证方法

### 14.1 Metadata 部署验证

确认以下组件部署成功：

```text
ReportType: FAQ_Knowledge_with_Categories
Report: FAQ_Knowledge_POC/FAQ_All_Articles
Report: FAQ_Knowledge_POC/FAQ_Published_Articles
Report: FAQ_Knowledge_POC/FAQ_Automobile_Category
```

### 14.2 Analytics REST Describe

报表 Describe：

```powershell
sf api request rest `
  "/services/data/v67.0/analytics/reports/<REPORT_ID>/describe" `
  --target-org trailheadOrg
```

本 POC 已确认：

- CRT 对象为 `Knowledge__ka` Root。
- `Knowledge__kav` 为 Outer Join。
- Foreign Key 为 `KnowledgeArticle`。
- 三个 KAV 自定义字段均存在且 `filterable=true`。
- `FAQ_Categories` 完整层级出现在 `dataCategories` 中。
- Automobile Category Report 保存了 Category 层级过滤。
- 日期范围为 `2000-01-01` 到 `2099-12-31`。

---

## 15. 本次踩坑记录

### 错误一：使用 `Knowledge__kav` 作为 baseObject

结果：

```text
Knowledge__kav cannot be the outermost table
```

正确做法：

```xml
<baseObject>Knowledge__ka</baseObject>
```

### 错误二：把 Selection 当普通 CRT 关系

结果：

```text
No such relationship DataCategorySelections on object Knowledge__kav
```

正确做法：

- 不在 CRT 中连接 Selection。
- 将 Data Category Group 绑定到 `KnowledgeArticleVersion`。
- 在具体 Report 中配置 `dataCategoryFilters`。

### 错误三：Report 字段路径缺少完整关系

错误：

```xml
<field>Knowledge__kav$Title</field>
```

正确：

```xml
<field>Knowledge__ka.Knowledge__kav$Title</field>
```

### 错误四：字段存在但 Report Builder 看不到

原因：

- 用户缺少字段级读取权限。

解决：

- 通过 Profile 或 Permission Set 给 `Knowledge__kav` 自定义字段授权。

---

## 16. 最终设计原则

以后设计 Knowledge CRT 时，可以按以下顺序判断：

1. 一行报表数据代表 Article，还是 Article Version？
2. CRT 最外层使用 `Knowledge__ka`。
3. 需要版本字段时，通过 `Knowledge__kav` Join 加入。
4. 将 KAV 自定义字段加入 CRT Layout。
5. 给运行用户配置字段级权限。
6. Data Category Group 绑定到 `KnowledgeArticleVersion`。
7. Category 层级条件放在 Report 的 `dataCategoryFilters` 中。
8. 显式检查 Report 默认日期范围。
9. 先执行 `--dry-run`，再正式部署。

本 POC 已证明以下组合可行：

```text
Knowledge__ka
    └── Knowledge__kav 自定义字段

Report
    └── Data Category 层级筛选
```
