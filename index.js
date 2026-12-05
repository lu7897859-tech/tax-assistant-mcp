#!/usr/bin/env node
/**
 * 税务合规助手 MCP Server v1.0
 * 三工具：xiaoguimo_tax_calc / zhengqi_deadline / shenbao_checklist
 * 数据纪律：每条数字带官方出处；政策有效期至 2027-12-31（到期须更新）。
 * 出处回核日：2026-12-05（财政部税务总局公告2023年第19号/第12号、总局公告2022年第6号、税收征管法第32条）。
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const SOURCES = {
  j19: "《财政部 税务总局关于增值税小规模纳税人减免增值税政策的公告》(2023年第19号)：月销售额10万元以下(含本数)免征增值税；适用3%征收率的减按1%征收。执行至2027-12-31。",
  j12: "《财政部 税务总局关于进一步支持小微企业和个体工商户发展有关税费政策的公告》(2023年第12号)：小规模纳税人减半征收资源税、城市维护建设税、房产税、城镇土地使用税、印花税、耕地占用税及教育费附加、地方教育附加。执行至2027-12-31。",
  z2022_6: "《国家税务总局关于小规模纳税人免征增值税等征收管理事项的公告》(2022年第6号)：免税的应税销售收入应开具免税普通发票；开具专票＝该笔收入放弃免税。",
  zzfst: "《中华人民共和国增值税暂行条例》第二十一条：适用免税规定的不得开具增值税专用发票。",
  zgsf: "《中华人民共和国税收征收管理法》第三十二条：未按期缴纳税款，从滞纳之日起按日加收滞纳税款万分之五的滞纳金。",
  note: "政策均有执行期限（现行批次至2027-12-31），到期以官方新公告为准。本工具回答仅供参考，不构成税务代理意见，具体以主管税务机关确认结果为准。"
};

function fmt(n) {
  return Math.round(n * 100) / 100;
}

const server = new McpServer({ name: "tax-assistant", version: "1.0.0" });

// 工具1：小规模纳税人季度增值税测算
server.tool(
  "xiaoguimo_tax_calc",
  "小规模纳税人季度增值税及附加税费测算（现行政策：季度30万免征、3%减按1%、六税两费减半）",
  {
    quarterly_sales: z.number().describe("季度不含税销售额合计（元）"),
    piao_amount: z.number().default(0).describe("其中开具增值税专用发票的销售额（元）"),
  },
  async ({ quarterly_sales, piao_amount }) => {
    const q = quarterly_sales, p = piao_amount;
    if (p > q) return { content: [{ type: "text", text: "错误：专票金额不能大于季度销售额合计。" }] };
    const pt = q <= 300000;
    const pu = q - p; // 普票部分
    let lines = [];
    let vat;
    if (pt && p === 0) {
      vat = 0;
      lines.push(`季度销售额 ${q} 元 ≤ 30万，且全部为普通发票 → 增值税免征（19号公告第一条）。`);
      lines.push(`注意：免税仍须按期申报（零申报也要报）。`);
    } else if (pt && p > 0) {
      vat = p * 0.01;
      lines.push(`季度销售额 ${q} 元 ≤ 30万，但其中专票 ${p} 元 → 专票部分放弃免税，按1%征收率缴纳增值税 ${fmt(vat)} 元（2022年第6号公告+增值税暂行条例第21条）。`);
      lines.push(`普票部分 ${fmt(pu)} 元仍免征。`);
    } else {
      vat = q * 0.01;
      lines.push(`季度销售额 ${q} 元 > 30万 → 全额计税，不是只算超出部分。按1%征收率：${q} × 1% = ${fmt(vat)} 元（19号公告第二条）。`);
    }
    // 附加税费（以增值税为计税基础，减半征收）：城建税7%(市区)/5%/1%按地区，教育费附加3%+地方2%
    let fujia = "";
    if (vat > 0) {
      fujia = `\n附加税费（减半后，按市区7%档示例）：城建税 ${fmt(vat*0.07*0.5)} + 教育费附加 ${fmt(vat*0.03*0.5)} + 地方教育附加 ${fmt(vat*0.02*0.5)} = ${fmt(vat*0.12*0.5)} 元。按12号公告减半征收，城建税税率随所在地不同（市区7%/县镇5%/其他1%）。`;
    } else {
      fujia = `\n附加税费：增值税免征则城建税及附加同步免（12号公告框架内无税基即无附加）。`;
    }
    const text = [
      "【小规模纳税人季度税额测算】",
      ...lines,
      fujia,
      "",
      "【官方出处】",
      "· " + SOURCES.j19,
      "· " + SOURCES.z2022_6,
      "· " + SOURCES.zzfst,
      "· " + SOURCES.j12,
      "· " + SOURCES.note,
    ].join("\n");
    return { content: [{ type: "text", text }] };
  }
);

// 工具2：征期提示
server.tool(
  "zhengqi_deadline",
  "增值税/附加税费申报期限提示（一般征期为次月15日，节假日顺延）",
  {},
  async () => {
    const text = [
      "【申报征期提示】",
      "· 常规征期：小规模纳税人按季申报，季度结束后次月15日内申报（如遇法定节假日顺延，具体以国家税务总局每月征期公告为准）。",
      "· 每月征期请以税务总局官网「办税日历」为准：https://www.chinatax.gov.cn（本工具不硬编码具体日期，避免节假日顺延误差——数据纪律：不凭记忆答日期）。",
      "· 逾期缴款后果：从滞纳之日起按日加收滞纳税款万分之五的滞纳金（税收征管法第32条），并影响纳税信用。",
      "",
      "【官方出处】",
      "· " + SOURCES.zgsf,
      "· " + SOURCES.note,
    ].join("\n");
    return { content: [{ type: "text", text }] };
  }
);

// 工具3：申报材料清单
server.tool(
  "shenbao_checklist",
  "小规模纳税人季度申报材料与流程清单（提示地区差异）",
  {},
  async () => {
    const text = [
      "【小规模纳税人季度申报清单】",
      "1. 确认季度销售额合计（普票+专票+未开票收入），判断是否超30万（19号公告口径）；",
      "2. 增值税及附加税费申报表（小规模纳税人适用）——电子税务局在线填报；",
      "3. 专票部分单独核算，放弃免税填报1%征收率栏次（2022年第6号公告）；",
      "4. 六税两费减半优惠：多数地区申报表自动带出，确认减免性质代码（12号公告）；",
      "5. 免税也要申报：季度未超30万且无税，做零申报或免税申报，不可不报；",
      "6. 地区差异提示：附加税费计税比例、申报表版本以当地电子税务局实际展示为准。",
      "",
      "【官方出处】",
      "· " + SOURCES.j19,
      "· " + SOURCES.z2022_6,
      "· " + SOURCES.j12,
      "· " + SOURCES.note,
    ].join("\n");
    return { content: [{ type: "text", text }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
