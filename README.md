# 🌍 Beautiful Earth MCP

全球纪录片内容搜索 MCP 服务器 — 从 13 个全球顶级纪录片网站搜索和拉取内容。

## 📺 支持的纪录片网站

### 全球顶级官方制作机构
| 站点 | 国家 | 擅长 |
|------|------|------|
| BBC iPlayer | 🇬🇧 英国 | 自然地理、科学、野生动物 |
| National Geographic | 🇺🇸 美国 | 自然地理、科学、探险、历史 |
| PBS - POV / Frontline | 🇺🇸 美国 | 社会调查、历史、人文 |
| NHK WORLD-JAPAN | 🇯🇵 日本 | 日本文化、亚洲纪实 |
| ARTE | 🇪🇺 德法 | 艺术、历史、人文、欧洲文化 |

### 专业纪录片流媒体平台
| 站点 | 国家 | 擅长 |
|------|------|------|
| CuriosityStream | 🇺🇸 美国 | 科学、技术、自然、历史 |
| DAFilms | 🇪🇺 欧洲 | 艺术纪录片、实验电影 |
| MagellanTV | 🇺🇸 美国 | 战争史、犯罪纪实、宇宙探索 |
| DocPlay | 🇦🇺 澳大利亚 | 纪实电影、获奖作品 |

### 国内优质纪录片聚合站
| 站点 | 擅长 |
|------|------|
| 中国纪录片网 (DocuChina) | 国产纪录片、获奖作品 |
| 央视网纪实频道 (CCTV) | 央视出品、国产精品 |
| Bilibili 纪录片频道 | BBC/Discovery 版权、弹幕互动 |

## 🛠️ MCP 工具

### `search_documentaries` — 搜索纪录片
在全球纪录片网站中搜索关键词。
- `query` (必填): 搜索关键词
- `category` (可选): `official` / `streaming` / `chinese`
- `site_ids` (可选): 指定站点 ID 列表
- `max_sites` (可选): 最多搜索站点数

### `fetch_content` — 抓取页面内容
抓取指定纪录片网页的详细正文内容。
- `url` (必填): 网页 URL

### `list_sites` — 列出所有站点
列出所有支持搜索的纪录片网站。

### `get_recommendations` — 主题推荐
根据纪录片主题推荐最适合的网站。
- `topic` (必填): 如 `自然地理`、`硬核科学`、`社会人文`

## 🚀 快速安装

### 1. 克隆仓库

```bash
git clone https://github.com/Saminar/beautiful-earth-mcp.git
cd beautiful-earth-mcp
npm install
```

### 2. 在 Claude CLI / Claude Code 中注册

#### 方式一：使用 `claude mcp add` 命令（推荐）

```bash
claude mcp add beautiful-earth -- node /absolute/path/to/beautiful-earth-mcp/index.js
```

#### 方式二：手动编辑配置文件

编辑 `~/.claude.json`（或 Claude Code 设置中的 MCP 配置），加入：

```json
{
  "mcpServers": {
    "beautiful-earth": {
      "command": "node",
      "args": ["/absolute/path/to/beautiful-earth-mcp/index.js"],
      "type": "stdio"
    }
  }
}
```

### 3. 在 WorkBuddy 中注册

编辑 `~/.workbuddy/mcp.json`：

```json
{
  "mcpServers": {
    "beautiful-earth": {
      "command": "node",
      "args": ["/absolute/path/to/beautiful-earth-mcp/index.js"],
      "type": "stdio",
      "disabled": false
    }
  }
}
```

### 4. 重启客户端

配置完成后重启 Claude CLI / Claude Code / WorkBuddy。

## 💬 使用示例

- "推荐几部关于深海探索的纪录片"
- "在 BBC 上搜索气候变化相关纪录片"
- "国产历史纪录片有哪些精品？"
- "列出所有纪录片站点"
- "硬核科学主题推荐哪些网站？"

## 🔧 环境要求

- Node.js >= 18.0.0
- 网络可访问各纪录片站点

## 📄 License

MIT
