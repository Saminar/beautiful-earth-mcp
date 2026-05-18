/**
 * 纪录片网站数据库
 * 包含三大类：官方制作机构、专业流媒体平台、国内资源聚合站
 */

export const SITE_CATEGORIES = {
  official: "全球顶级官方制作机构",
  streaming: "专业纪录片流媒体平台",
  chinese: "国内优质纪录片聚合站",
};

export const SITES = [
  // ========== 一、全球顶级官方制作机构 ==========
  {
    id: "bbc",
    name: "BBC iPlayer - Documentaries",
    country: "英国",
    category: "official",
    description:
      "全球纪录片的标杆，拥有《地球脉动》、《蓝色星球》等神作。",
    url: "https://www.bbc.co.uk/iplayer/categories/documentaries",
    searchUrl: "https://www.bbc.co.uk/search?q={query}&filter=iplayer",
    webSearchPattern: "site:bbc.co.uk documentary {query}",
    strengths: ["自然地理", "科学", "野生动物"],
    note: "通常需要英国IP访问",
  },
  {
    id: "natgeo",
    name: "National Geographic",
    country: "美国",
    category: "official",
    description: "专注于自然、科学、探险和历史，摄影极其精美。",
    url: "https://www.nationalgeographic.com",
    searchUrl:
      "https://www.nationalgeographic.com/search?q={query}&type=video",
    webSearchPattern: "site:nationalgeographic.com documentary {query}",
    strengths: ["自然地理", "科学", "探险", "历史"],
  },
  {
    id: "pbs",
    name: "PBS - POV / Frontline",
    country: "美国",
    category: "official",
    description:
      "以深度社会调查、政治、历史和人文纪录片著称，其《POV》系列是独立纪录片的殿堂。",
    url: "https://www.pbs.org/explore/documentaries",
    searchUrl: "https://www.pbs.org/search/?q={query}&type=videos",
    webSearchPattern: "site:pbs.org documentary {query}",
    strengths: ["社会调查", "历史", "人文", "独立纪录片"],
  },
  {
    id: "nhk",
    name: "NHK WORLD-JAPAN",
    country: "日本",
    category: "official",
    description:
      "提供大量关于日本文化、社会现状及亚洲纪实的纪录片，很多配有中文/英文配音或字幕。",
    url: "https://www3.nhk.or.jp/nhkworld/en/ondemand/category/1/",
    searchUrl:
      "https://www3.nhk.or.jp/nhkworld/en/ondemand/search/?q={query}",
    webSearchPattern: "site:nhk.or.jp documentary {query}",
    strengths: ["日本文化", "亚洲纪实", "社会现状"],
  },
  {
    id: "arte",
    name: "ARTE",
    country: "德法合办",
    category: "official",
    description: "欧洲最著名的文化频道，艺术、历史和人文类纪录片极具深度。",
    url: "https://www.arte.tv/en/videos/documentaries/",
    searchUrl: "https://www.arte.tv/en/search/?q={query}",
    webSearchPattern: "site:arte.tv documentary {query}",
    strengths: ["艺术", "历史", "人文", "欧洲文化"],
  },

  // ========== 二、专业纪录片流媒体平台 ==========
  {
    id: "curiositystream",
    name: "CuriosityStream",
    country: "美国",
    category: "streaming",
    description:
      "由探索频道（Discovery）创始人创办，涵盖科学、技术、自然、历史，性价比极高。",
    url: "https://curiositystream.com",
    searchUrl: "https://curiositystream.com/search/{query}",
    webSearchPattern: "site:curiositystream.com {query}",
    strengths: ["科学", "技术", "自然", "历史"],
  },
  {
    id: "dafilms",
    name: "DAFilms (Doc Alliance Films)",
    country: "欧洲",
    category: "streaming",
    description:
      "由欧洲七大纪录片电影节联合创办，专注于艺术纪录片和实验电影，是影迷寻找冷门佳作的首选。",
    url: "https://dafilms.com",
    searchUrl: "https://dafilms.com/search?q={query}",
    webSearchPattern: "site:dafilms.com {query}",
    strengths: ["艺术纪录片", "实验电影", "冷门佳作"],
  },
  {
    id: "magellantv",
    name: "MagellanTV",
    country: "美国",
    category: "streaming",
    description:
      "拥有超过3000部高清纪录片，特别是在战争史、犯罪纪实和宇宙探索方面非常强势。",
    url: "https://www.magellantv.com",
    searchUrl: "https://www.magellantv.com/search?q={query}",
    webSearchPattern: "site:magellantv.com {query}",
    strengths: ["战争史", "犯罪纪实", "宇宙探索"],
  },
  {
    id: "docplay",
    name: "DocPlay",
    country: "澳大利亚",
    category: "streaming",
    description: "专注于高品质、屡获殊荣的纪实电影。",
    url: "https://www.docplay.com",
    searchUrl: "https://www.docplay.com/search?q={query}",
    webSearchPattern: "site:docplay.com {query}",
    strengths: ["纪实电影", "获奖作品"],
  },

  // ========== 三、国内优质纪录片聚合站 ==========
  {
    id: "docuchina",
    name: "中国纪录片网 (DocuChina)",
    country: "中国",
    category: "chinese",
    description: "国家级纪录片平台，汇集了大量国产优秀纪录片及获奖作品。",
    url: "https://www.docuchina.cn",
    searchUrl: "https://www.docuchina.cn/search?q={query}",
    webSearchPattern: "site:docuchina.cn {query}",
    strengths: ["国产纪录片", "获奖作品"],
  },
  {
    id: "cctv",
    name: "央视网纪实频道 (CCTV)",
    country: "中国",
    category: "chinese",
    description:
      "官方正版，包含《舌尖上的中国》、《航拍中国》等所有央视出品及引进的大片。",
    url: "https://tv.cctv.com/jishi",
    searchUrl: "https://search.cctv.com/search.php?qtext={query}&type=video",
    webSearchPattern: "site:cctv.com 纪录片 {query}",
    strengths: ["央视出品", "国产精品", "引进大片"],
  },
  {
    id: "bilibili",
    name: "Bilibili (B站) 纪录片频道",
    country: "中国",
    category: "chinese",
    description:
      "目前国内纪录片氛围最好的平台，购买了大量BBC、Discovery版权，且有丰富的弹幕互动。",
    url: "https://www.bilibili.com/documentary",
    searchUrl:
      "https://search.bilibili.com/all?keyword={query}&search_type=video&tids=177",
    webSearchPattern: "site:bilibili.com 纪录片 {query}",
    strengths: ["BBC版权", "Discovery版权", "弹幕互动", "中文字幕"],
  },
];

/**
 * 主题推荐映射
 */
export const TOPIC_RECOMMENDATIONS = {
  自然地理: ["natgeo", "bbc"],
  硬核科学: ["curiositystream", "natgeo"],
  社会人文: ["pbs", "arte"],
  国产精品: ["cctv", "bilibili"],
  日本文化: ["nhk"],
  欧洲文化: ["arte", "dafilms"],
  战争历史: ["magellantv", "pbs"],
  野生动物: ["bbc", "natgeo"],
  艺术电影: ["dafilms", "docplay"],
  宇宙探索: ["curiositystream", "magellantv"],
};
