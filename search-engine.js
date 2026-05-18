/**
 * beautiful-earth: 纪录片内容搜索引擎
 * 通过 web 搜索从全球纪录片网站抓取相关内容
 */

import { SITES, SITE_CATEGORIES, TOPIC_RECOMMENDATIONS } from "./sites.js";

/**
 * 构建 Google 搜索 URL
 */
function buildGoogleSearchUrl(query, numResults = 10) {
  const params = new URLSearchParams({
    q: query,
    num: String(numResults),
  });
  return `https://www.google.com/search?${params.toString()}`;
}

/**
 * 构建 DuckDuckGo HTML 搜索 URL
 */
function buildDuckDuckGoUrl(query) {
  const params = new URLSearchParams({ q: query });
  return `https://html.duckduckgo.com/html/?${params.toString()}`;
}

/**
 * 通用 HTML 抓取，带超时和错误处理
 */
async function fetchHtml(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9,zh-CN;q=0.8",
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 从 DuckDuckGo HTML 搜索结果页解析结果
 */
function parseDuckDuckGoResults(html) {
  const results = [];
  // 匹配 DuckDuckGo HTML 版搜索结果
  const resultRegex =
    /<a[^>]+class="result__a"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
  const snippetRegex =
    /<a[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi;

  const links = [...html.matchAll(resultRegex)];
  const snippets = [...html.matchAll(snippetRegex)];

  for (let i = 0; i < links.length && i < 15; i++) {
    const url = decodeURIComponent(
      links[i][1].replace(/.*uddg=/, "").replace(/&.*/, "")
    );
    const title = links[i][2].replace(/<[^>]+>/g, "").trim();
    const snippet = snippets[i]
      ? snippets[i][1].replace(/<[^>]+>/g, "").trim()
      : "";

    // 过滤广告和 DuckDuckGo 内部链接
    if (
      url &&
      title &&
      !url.includes("duckduckgo.com") &&
      !url.includes("ad_provider") &&
      !url.startsWith("//")
    ) {
      results.push({ title, url, snippet });
    }
  }
  return results;
}

/**
 * 通过 web 搜索获取某个站点的纪录片内容
 */
async function searchSite(site, query) {
  const searchQuery = site.webSearchPattern.replace("{query}", query);

  try {
    const ddgUrl = buildDuckDuckGoUrl(searchQuery);
    const html = await fetchHtml(ddgUrl);
    const results = parseDuckDuckGoResults(html);

    return {
      site: site.name,
      siteId: site.id,
      country: site.country,
      category: SITE_CATEGORIES[site.category],
      siteUrl: site.url,
      searchQuery,
      results: results.map((r) => ({
        title: r.title,
        url: r.url,
        snippet: r.snippet,
      })),
      resultCount: results.length,
    };
  } catch (err) {
    return {
      site: site.name,
      siteId: site.id,
      country: site.country,
      category: SITE_CATEGORIES[site.category],
      siteUrl: site.url,
      searchQuery,
      results: [],
      resultCount: 0,
      error: err.message,
    };
  }
}

/**
 * 从网页 URL 抓取页面内容（正文提取）
 */
async function fetchPageContent(url) {
  try {
    const html = await fetchHtml(url, 20000);

    // 移除 script, style, nav, footer, header 等无关标签
    let cleaned = html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<nav[\s\S]*?<\/nav>/gi, "")
      .replace(/<footer[\s\S]*?<\/footer>/gi, "")
      .replace(/<header[\s\S]*?<\/header>/gi, "")
      .replace(/<aside[\s\S]*?<\/aside>/gi, "");

    // 提取 title
    const titleMatch = cleaned.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch
      ? titleMatch[1].replace(/<[^>]+>/g, "").trim()
      : "";

    // 提取 meta description
    const metaDescMatch = cleaned.match(
      /<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["']/i
    );
    const metaDesc = metaDescMatch ? metaDescMatch[1].trim() : "";

    // 提取 og:image
    const ogImageMatch = cleaned.match(
      /<meta[^>]*property=["']og:image["'][^>]*content=["']([\s\S]*?)["']/i
    );
    const ogImage = ogImageMatch ? ogImageMatch[1].trim() : "";

    // 提取正文主要区域（article / main / body）
    let bodyContent = "";
    const articleMatch = cleaned.match(
      /<article[^>]*>([\s\S]*?)<\/article>/i
    );
    const mainMatch = cleaned.match(/<main[^>]*>([\s\S]*?)<\/main>/i);

    if (articleMatch) {
      bodyContent = articleMatch[1];
    } else if (mainMatch) {
      bodyContent = mainMatch[1];
    } else {
      const bodyMatch = cleaned.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
      bodyContent = bodyMatch ? bodyMatch[1] : cleaned;
    }

    // 提取段落文本
    const paragraphs = [];
    const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let pMatch;
    while ((pMatch = pRegex.exec(bodyContent)) !== null) {
      const text = pMatch[1]
        .replace(/<[^>]+>/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (text.length > 20) {
        paragraphs.push(text);
      }
    }

    // 提取 h1-h3 标题
    const headings = [];
    const hRegex = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi;
    let hMatch;
    while ((hMatch = hRegex.exec(bodyContent)) !== null) {
      const text = hMatch[1]
        .replace(/<[^>]+>/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (text.length > 2) {
        headings.push(text);
      }
    }

    return {
      url,
      title,
      metaDescription: metaDesc,
      image: ogImage,
      headings: headings.slice(0, 10),
      content: paragraphs.slice(0, 20).join("\n\n"),
      paragraphCount: paragraphs.length,
    };
  } catch (err) {
    return {
      url,
      error: err.message,
      title: "",
      content: "",
    };
  }
}

/**
 * 搜索所有站点或指定类别的站点
 */
export async function searchDocumentaries(query, options = {}) {
  const { category, siteIds, maxSites = 13, concurrency = 4 } = options;

  let targetSites = SITES;

  if (siteIds && siteIds.length > 0) {
    targetSites = SITES.filter((s) => siteIds.includes(s.id));
  } else if (category) {
    targetSites = SITES.filter((s) => s.category === category);
  }

  targetSites = targetSites.slice(0, maxSites);

  // 并发控制搜索
  const results = [];
  for (let i = 0; i < targetSites.length; i += concurrency) {
    const batch = targetSites.slice(i, i + concurrency);
    const batchResults = await Promise.all(
      batch.map((site) => searchSite(site, query))
    );
    results.push(...batchResults);
  }

  const totalResults = results.reduce((sum, r) => sum + r.resultCount, 0);

  return {
    query,
    searchedSites: results.length,
    totalResults,
    results,
  };
}

/**
 * 获取主题推荐的站点列表
 */
export function getRecommendations(topic) {
  const recommendations = [];

  for (const [key, siteIds] of Object.entries(TOPIC_RECOMMENDATIONS)) {
    if (
      key.includes(topic) ||
      topic.toLowerCase().includes(key.toLowerCase())
    ) {
      const sites = siteIds.map((id) => SITES.find((s) => s.id === id));
      recommendations.push({
        topic: key,
        recommendedSites: sites.map((s) => ({
          name: s.name,
          id: s.id,
          country: s.country,
          description: s.description,
          url: s.url,
          strengths: s.strengths,
        })),
      });
    }
  }

  if (recommendations.length === 0) {
    // 无精确匹配，返回全部推荐
    return Object.entries(TOPIC_RECOMMENDATIONS).map(([key, siteIds]) => ({
      topic: key,
      recommendedSites: siteIds.map((id) => {
        const s = SITES.find((site) => site.id === id);
        return {
          name: s.name,
          id: s.id,
          country: s.country,
          description: s.description,
          url: s.url,
        };
      }),
    }));
  }

  return recommendations;
}

/**
 * 获取所有站点列表
 */
export function listAllSites() {
  return Object.entries(SITE_CATEGORIES).map(([catKey, catName]) => ({
    category: catName,
    sites: SITES.filter((s) => s.category === catKey).map((s) => ({
      id: s.id,
      name: s.name,
      country: s.country,
      description: s.description,
      url: s.url,
      strengths: s.strengths,
      note: s.note,
    })),
  }));
}

export { fetchPageContent };
