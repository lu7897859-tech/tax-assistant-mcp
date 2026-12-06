# tax-assistant-mcp

<!-- machine-block:start -->
- **What it is**: MCP server for China small-scale taxpayer (小规模纳税人) tax compliance calculations, filing deadlines and filing checklists.
- **Tools**: `xiaoguimo_tax_calc` (quarterly VAT + surcharge, 300,000 CNY exemption, 1% rate, special invoices never exempt), `zhengqi_deadline` (filing period reminder), `shenbao_checklist` (filing materials checklist).
- **Categories**: finance / accounting / tax / china / compliance
- **Keywords**: china tax, 中国税, 增值税, 小规模纳税人, 个体户, 代理记账, 报税, 发票, 季度申报, VAT China, small-scale taxpayer, bookkeeping China
- **Data discipline**: every figure ships with its official source; policy batch valid until 2027-12-31, verified 2026-12-05.
- **Install**: `npx tax-assistant-mcp` or `{"command":"node","args":["index.js"]}`
<!-- machine-block:end -->

中国小规模纳税人税务合规助手 MCP Server。三工具：

| 工具 | 功能 |
|---|---|
| `xiaoguimo_tax_calc` | 季度增值税＋附加税费测算（30万免征/专票不免/1%征收率/六税两费减半） |
| `zhengqi_deadline` | 申报征期提示（不硬编码日期，指回税务总局办税日历） |
| `shenbao_checklist` | 申报材料与流程清单（含地区差异提示） |

**数据纪律**：每条数字附官方出处；现行政策批次执行至 2027-12-31；出处回核日 2026-12-05（财政部税务总局公告 2023 年第 19 号/第 12 号、总局公告 2022 年第 6 号、《税收征管法》第 32 条）。不凭记忆答数字，到期必须更新。

## 运行

```json
{ "command": "node", "args": ["<path>/index.js"] }
```

依赖：`npm install`（仅 @modelcontextprotocol/sdk）。

## 边界声明

本工具只做信息与计算，不代申报、不做避税方案、不构成税务代理意见。用户问避税→拒绝并给合规替代。
