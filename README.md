# Yano · HTML 阅读书架

静态 HTML 收藏库，使用 GitHub Pages 自动部署。

- 首页：https://read.yano.blog/
- 仓库：https://github.com/LjyYano/html-library
- 页面：[原始积累的 5 条建议](https://read.yano.blog/wealth-tips/) · [买车成本分析](https://read.yano.blog/car-cost/)

## 1. 首页

首页自动生成 **Notion 风格表格**：一篇 HTML 对应一行，展示名称、分类、标签和日期；支持搜索、行点击跳转和深浅色切换，不添加宣传区或卡片网格。

## 2. 新增网页

创建 `pages/<slug>/index.html`，可选在同目录添加 `article.json`：

```json
{
  "title": "文章标题",
  "description": "简短描述",
  "category": "读书笔记",
  "tags": ["阅读", "笔记"],
  "date": "2026-10-20",
  "source": "Bilibili"
}
```

直接提交到 `main`，GitHub Actions 会生成首页索引并部署，无需手动维护目录。

## 3. 为阅读网页增加 Anki Tab

同目录添加 `anki.json` 后，构建脚本会将 **Anki** 标签嵌入已有的 tab 布局，生成可展开的原句卡片。每张卡片可分别点击 **复制正面** 和 **复制背面**；复制时优先保留 HTML 的加粗与红色高亮，无法访问富文本剪贴板时回退为纯文本。还可下载支持富文本的 `anki-import.tsv` 和 `anki-cards.md`。已支持本仓库两种阅读页面模板。

JSON 结构：

```json
{
  "title": "文章 · Anki 精选原句",
  "source_type": "raw_srt",
  "source_note": "根据原始字幕逐字摘录，时间为字幕原始区间。",
  "source_url": "https://www.bilibili.com/video/XXXX/",
  "cards": [
    {
      "title": "简短的中性主题",
      "front": "字幕中的完整原句。",
      "back": "包含此句的连续原文上下文。",
      "time": "03:22–03:46",
      "bold": ["原句里的关键词"],
      "red": ["原句里的核心结论"]
    }
  ]
}
```

请遵循原定 `subtitle-to-anki` 规则：

- **默认 6–8 张**，宁少勿凑，按视频顺序去重。
- **Anki Basic，不采用问答式**；正面是值得复习的原句，不是 AI 改写或总结。
- 背面是**连续原文上下文和可信时间戳**，不得拼接不连续句子或杜撰案例。
- 只补标点、调整换行；逐句比对原始字幕，避免替换原词。
- 缺少原始 SRT 的情况下，不把网页整理稿称为「原始字幕」，不推测时间码。
- TSV 使用 UTF-8、**无表头、两列（正面 / 背面）**；Anki 导入时选择 Basic + Tab 分隔 + HTML 字段。

`bold` 与 `red` 为可选数组；其内容必须是原句或连续上下文中确实存在的连续字符串，只加样式而不改写原文。

`anki.json` 的选句需要根据来源人工/模型精读并完成校验；构建脚本仅负责渲染和导出，不从文章自动编造卡片。两份已配置的卡片集来自用户提供的 SRT（原始积累）和用户提供的 HTML 转录（买车分析）。

## 4. 思维导图统一模板（新增文章必须遵守）

从 2026-11-02 起，所有新增文章在 `pages/<slug>/` 中**必须**同时提交 `mindmap.md`，而不是自行绘制折叠卡片、宫格或列表。构建脚本检查此文件，缺少即构建失败；历史页面保留兼容例外。

- `mindmap.md` 仅使用 Markdown 标题：一个 `# 根节点`、至少两个 `## 分支`，可继续使用 `###`、`####` 表达真实的知识层级，内容须根据原始字幕整理，不能凭空补充。
- 页面仍保留 `data-tab="mindmap"` 和 `<section data-panel="mindmap">...</section>`。构建时 `scripts/mindmap.py` 自动替换该区域：**严格复用 `pages/car-cost/index.html` 原版 Markmap 思维导图**，包括浅紫渐变、680px 画布、彩色分支和原版 Markmap 初始化参数。不额外增加独立标题或卡片式 UI；仅在画布右上角添加全屏/退出全屏按钮（原生全屏优先，移动端 CSS 覆盖全屏兜底）。
- 网页优先调用 Markmap 浏览器库；CDN 不可用或本地离线打开时，自动切换至纯 SVG 交互回退。无需额外运行服务器。
- 可参考 `pages/ai-era-raising-children/mindmap.md` 的四层知识结构。今后新增页面只维护 `mindmap.md` 内容，无须复制或改写渲染 JS。

## 5. 本地预览

```bash
python3 scripts/build.py
python3 -m http.server 8000 --directory dist
```

然后打开 http://localhost:8000/ 。

## 6. 部署与域名

- Settings → Pages → Source 选择 **GitHub Actions**。
- DNS 添加 `CNAME`：主机 `read`，目标 `LjyYano.github.io`。
- Settings → Pages → Custom domain 设置 `read.yano.blog`，验证后启用 HTTPS。

**注意：** 当前仓库公开可见，不要提交个人隐私或未经授权的敏感内容；第三方视频完整转录公开转载可能存在版权问题。

## 7. 目录层级与全站访问

新文章的桌面和移动目录使用 .toc、.mobile-toc 或 data-reader-toc 容器。每项单独使用 button 或 a，编号放在文字开头。一级写作「6. 增长」，二级写作「6.1 内容形式」，三级写作「6.1.1 示例」。构建脚本统一按层级增加 24px 缩进，换行后保持对齐。离线单文件也请从本地构建结果生成。

GitHub Actions 构建时统一加密 dist，发布环境需提供 Node.js 22 或以上。运行 READER_SEAL=1 python3 scripts/build.py 可本地测试发布模式。默认本地构建保留可离线阅读的明文，请勿手动发布。访问需要 HTTPS、Service Worker 和 IndexedDB，首次解锁后 24 小时到期，刷新不延长。只提交公钥和加密的私钥，禁止在仓库中记录访问密码。网站访问限制不改变公开源码和 Git 历史的可见性。
