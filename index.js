#!/usr/bin/env node

/**
 * beautiful-earth MCP Server
 *
 * 全球纪录片内容搜索 MCP 服务器
 * 支持从 13 个全球顶级纪录片网站搜索和拉取内容
 *
 * 工具列表：
 *   - search_documentaries  搜索纪录片（跨站点关键词搜索）
 *   - fetch_content         抓取指定 URL 的页面正文内容
 *   - list_sites            列出所有支持的纪录片网站
 *   - get_recommendations   根据主题获取推荐的纪录片网站
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import {
  searchDocumentaries,
  fetchPageContent,
  listAllSites,
  getRecommendations,
} from "./search-engine.js";

// ─── 创建 MCP 服务器 ─────────────────────────────────────────────
const server = new McpServer(
  {
    name: "beautiful-earth",
    version: "1.0.0",
  },
  {
    capabilities: { logging: {} },
    instructions: `Beautiful Earth 是一个全球纪录片内容搜索工具。

它可以从以下 13 个全球顶级纪录片网站搜索和拉取内容：

【官方制作机构】BBC iPlayer、National Geographic、PBS、NHK WORLD-JAPAN、ARTE
【流媒体平台】CuriosityStream、DAFilms、MagellanTV、DocPlay
【国内聚合站】中国纪录片网、央视网纪实频道、B站纪录片频道

使用方法：
1. 用 search_documentaries 搜索关键词（如"海洋生物"、"宇宙"、"古代文明"）
2. 用 fetch_content 抓取感兴趣的链接的详细内容
3. 用 list_sites 查看所有支持的站点
4. 用 get_recommendations 根据主题获取推荐网站

搜索建议：
- 看自然地理：优先搜索 National Geographic 或 BBC
- 看硬核科学：优先搜索 CuriosityStream
- 看社会人文：优先搜索 PBS 或 ARTE
- 看国产精品：优先搜索央视网或B站`,
  }
);

// ─── 工具 1: search_documentaries ────────────────────────────────
server.registerTool(
  "search_documentaries",
  {
    title: "搜索纪录片",
    description:
      "在全球纪录片网站中搜索关键词相关的纪录片内容。支持按类别和指定站点筛选。",
    inputSchema: z.object({
      query: z.string().describe("搜索关键词，如：海洋生物、宇宙探索、古代文明"),
      category: z
        .enum(["official", "streaming", "chinese"])
        .optional()
        .describe(
          "筛选站点类别：official=官方制作机构, streaming=流媒体平台, chinese=国内聚合站"
        ),
      site_ids: z
        .array(z.string())
        .optional()
        .describe(
          "指定搜索的站点ID列表，如：[\"bbc\", \"natgeo\"]。可用ID: bbc, natgeo, pbs, nhk, arte, curiositystream, dafilms, magellantv, docplay, docuchina, cctv, bilibili"
        ),
      max_sites: z
        .number()
        .min(1)
        .max(13)
        .optional()
        .describe("最多搜索的站点数量，默认为全部13个"),
    }),
  },
  async (params) => {
    const { query, category, site_ids, max_sites } = params;

    const result = await searchDocumentaries(query, {
      category,
      siteIds: site_ids,
      maxSites: max_sites || 13,
    });

    // 格式化输出
    let text = `## 🌍 纪录片搜索结果: "${result.query}"\n\n`;
    text += `搜索了 ${result.searchedSites} 个站点，共找到 ${result.totalResults} 条结果\n\n`;

    for (const siteResult of result.results) {
      text += `### 📺 ${siteResult.site} (${siteResult.country})\n`;
      text += `分类: ${siteResult.category}\n`;
      text += `站点: ${siteResult.siteUrl}\n`;

      if (siteResult.error) {
        text += `⚠️ 搜索出错: ${siteResult.error}\n\n`;
        continue;
      }

      if (siteResult.results.length === 0) {
        text += `无相关结果\n\n`;
        continue;
      }

      for (const item of siteResult.results) {
        text += `- **${item.title}**\n`;
        text += `  链接: ${item.url}\n`;
        if (item.snippet) {
          text += `  ${item.snippet}\n`;
        }
      }
      text += "\n";
    }

    return {
      content: [{ type: "text", text }],
    };
  }
);

// ─── 工具 2: fetch_content ───────────────────────────────────────
server.registerTool(
  "fetch_content",
  {
    title: "抓取页面内容",
    description:
      "抓取指定纪录片网页的详细内容，提取标题、正文、图片等信息。适合在搜索结果中找到感兴趣的链接后，获取更详细的内容。",
    inputSchema: z.object({
      url: z.string().url().describe("要抓取的纪录片网页 URL"),
    }),
  },
  async ({ url }) => {
    const content = await fetchPageContent(url);

    let text = `## 📄 页面内容\n\n`;
    text += `**URL:** ${content.url}\n`;
    text += `**标题:** ${content.title || "未提取到"}\n`;

    if (content.error) {
      text += `\n⚠️ 抓取出错: ${content.error}\n`;
      return { content: [{ type: "text", text }] };
    }

    if (content.metaDescription) {
      text += `**摘要:** ${content.metaDescription}\n`;
    }

    if (content.image) {
      text += `**封面图:** ${content.image}\n`;
    }

    if (content.headings && content.headings.length > 0) {
      text += `\n### 📌 章节标题\n`;
      for (const h of content.headings) {
        text += `- ${h}\n`;
      }
    }

    if (content.content) {
      text += `\n### 📝 正文内容\n\n${content.content}\n`;
    } else {
      text += `\n（未提取到正文内容）\n`;
    }

    text += `\n段落数: ${content.paragraphCount || 0}\n`;

    return { content: [{ type: "text", text }] };
  }
);

// ─── 工具 3: list_sites ─────────────────────────────────────────
server.registerTool(
  "list_sites",
  {
    title: "列出纪录片网站",
    description: "列出所有支持搜索的纪录片网站，按类别分组展示。",
  },
  async () => {
    const categories = listAllSites();

    let text = `## 🌐 全球纪录片网站列表\n\n`;

    for (const cat of categories) {
      text += `### ${cat.category}\n\n`;
      for (const site of cat.sites) {
        text += `**${site.name}** (${site.country}) [ID: \`${site.id}\`]\n`;
        text += `- ${site.description}\n`;
        text += `- 网址: ${site.url}\n`;
        if (site.strengths) {
          text += `- 擅长: ${site.strengths.join("、")}\n`;
        }
        if (site.note) {
          text += `- ⚠️ ${site.note}\n`;
        }
        text += "\n";
      }
    }

    text += `---\n`;
    text += `**搜索建议:**\n`;
    text += `- 🌿 看自然地理 → National Geographic 或 BBC\n`;
    text += `- 🔬 看硬核科学 → CuriosityStream\n`;
    text += `- 📚 看社会人文 → PBS 或 ARTE\n`;
    text += `- 🇨🇳 看国产精品 → 央视网 或 B站\n`;

    return { content: [{ type: "text", text }] };
  }
);

// ─── 工具 4: get_recommendations ─────────────────────────────────
server.registerTool(
  "get_recommendations",
  {
    title: "获取主题推荐",
    description:
      "根据纪录片主题（如自然地理、硬核科学、社会人文等）推荐最适合的纪录片网站。",
    inputSchema: z.object({
      topic: z
        .string()
        .describe(
          "纪录片主题，如：自然地理、硬核科学、社会人文、国产精品、日本文化、欧洲文化、战争历史、野生动物、艺术电影、宇宙探索"
        ),
    }),
  },
  async ({ topic }) => {
    const recommendations = getRecommendations(topic);

    let text = `## 🎯 主题推荐: "${topic}"\n\n`;

    if (recommendations.length === 0) {
      text += `暂无该主题的精确推荐，为您展示全部分类推荐。\n\n`;
    }

    for (const rec of recommendations) {
      text += `### ${rec.topic}\n`;
      for (const site of rec.recommendedSites) {
        text += `- **${site.name}** (${site.country}): ${site.description || ""}\n`;
        text += `  网址: ${site.url}\n`;
      }
      text += "\n";
    }

    return { content: [{ type: "text", text }] };
  }
);

// ─── 启动服务器 ──────────────────────────────────────────────────
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("🌍 Beautiful Earth MCP server is running (stdio mode)");
}

main().catch((err) => {
  console.error("Failed to start Beautiful Earth MCP server:", err);
  process.exit(1);
});
