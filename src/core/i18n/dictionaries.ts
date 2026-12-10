import type { DirectiveBlockType } from '@/core/dsl';
import type { Locale } from './types';

export interface SlashBlockDictItem {
  label: string;
  description: string;
  hint: string;
  snippet: string;
}

export interface UiDictionary {
  meta: {
    homeTitle: string;
    homeDescription: string;
    studioTitle: string;
    slogan: string;
  };
  dock: {
    navAria: string;
    storiesAria: string;
    themesAria: string;
    localeAria: string;
    remixCta: string;
    newCta: string;
    storyLabels: Record<string, string>;
  };
  colophon: {
    publishedOn: string;
    remixLink: string;
  };
  blocks: {
    compareAria: string;
    zoomLabel: string;
    closeLightbox: string;
    prevImage: string;
    nextImage: string;
    chapterPrefix: string;
  };
  editor: {
    backHomeTitle: string;
    templatePlaceholder: string;
    blankTemplateOption: string;
    draftReady: string;
    savedLocallyPrefix: string;
    storageUnavailable: string;
    themeSwitcherAria: string;
    desktopViewport: string;
    mobileViewport: string;
    mobileTabEdit: string;
    mobileTabPreview: string;
    previewAria: string;
    outlineAria: string;
    outlineLabel: string;
    outlineBlockNames: {
      hero: string;
      stickySplit: (count: number) => string;
      metricStrip: (count: number) => string;
      compareSlider: string;
      bentoShowcase: (count: number) => string;
      pullQuote: string;
      spotlight: (count: number) => string;
      timeline: (count: number) => string;
      switchDeck: (count: number) => string;
    };
    modes: {
      beats: string;
      dsl: string;
      switcherAria: string;
    };
    beats: {
      storyMetaHeading: string;
      titleLabel: string;
      subtitleLabel: string;
      authorLabel: string;
      metaLabel: string;
      coverLabel: string;
      insertHere: string;
      insertBlockBottom: string;
      proseLabel: string;
      prosePlaceholder: string;
      moveUp: string;
      moveDown: string;
      duplicate: string;
      delete: string;
      mediaLeft: string;
      mediaRight: string;
      spanWide: string;
      spanNormal: string;
      replaceImage: string;
      uploadImage: string;
      addStep: string;
      addMetric: string;
      addCard: string;
      addMilestone: string;
      addTab: string;
      spotlightHint: string;
      spotlightPinTitle: string;
      spotlightPinBody: string;
      removeItem: string;
      eyebrowLabel: string;
      captionLabel: string;
      bodyLabel: string;
      dateLabel: string;
      metricValueLabel: string;
      metricTagLabel: string;
      tabLabelField: string;
      beforeLabel: string;
      afterLabel: string;
      quoteLabel: string;
      roleLabel: string;
      chapterNumberLabel: string;
      emptyStoryHint: string;
    };
    insertBlockBtn: string;
    uploadImageBtn: string;
    uploadingBtn: string;
    uploadInputAria: string;
    editorAria: string;
    editorHint: string;
    editorPlaceholder: string;
    uploadSuccess: (w: number, h: number) => string;
    uploadFailed: string;
    uploadNetworkError: string;
    uploadBlockCaption: (w: number, h: number) => string;
    uploadItemCaption: string;
    uploadDefaultTitle: string;
    slashMenuAria: string;
    slashMenuHeader: string;
    slashBlocks: Record<DirectiveBlockType, SlashBlockDictItem>;
  };
  publish: {
    publishBtn: string;
    updateBtn: string;
    publishing: string;
    copyLink: string;
    copied: string;
    openStory: string;
    shareOnX: string;
    ogPreviewLabel: string;
  };
  glide: {
    start: string;
    pause: string;
    resume: string;
    exit: string;
    speed: string;
    hint: string;
  };
  exporter: {
    exportBtn: string;
    exporting: string;
    exportFailed: string;
  };
  ai: {
    openBtn: string;
    paletteKicker: string;
    modalTitle: string;
    modalSubtitle: string;
    providerLabel: string;
    apiKeyLabel: string;
    apiKeyPlaceholder: string;
    serverKeyReadyNote: string;
    byokToggleLabel: string;
    byokLocalNotice: string;
    optionalNotice: string;
    genreLabel: string;
    genres: Record<'build-in-public' | 'feature' | 'keynote' | 'case-study', string>;
    toneLabel: string;
    tones: Record<'calm' | 'sharp' | 'warm', string>;
    targetLocaleLabel: string;
    thinkingLabel: string;
    thinkingHint: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitBtn: string;
    composingBtn: string;
    cancelBtn: string;
    stopBtn: string;
    streamingStatus: string;
    thinkingStatus: string;
    thinkingDoneLabel: string;
    missingKeyFriendly: string;
    emptyNotesError: string;
    rateLimitedError: string;
    requestFailed: string;
    blockBar: {
      label: string;
      polish: string;
      condense: string;
      upgrade: string;
      translate: string;
      customPlaceholder: string;
      customRun: string;
      upgradeTargets: Record<
        'sticky-split' | 'metric-strip' | 'spotlight' | 'timeline' | 'switch-deck' | 'pull-quote',
        string
      >;
    };
    reviewDock: {
      readyLabel: string;
      accept: string;
      refine: string;
      revert: string;
      refinePlaceholder: string;
      refineSubmit: string;
    };
  };
  agentConnect: {
    openBtn: string;
    kicker: string;
    title: string;
    subtitle: string;
    tabMcp: string;
    tabApi: string;
    tabPrompt: string;
    mcpIntro: string;
    downloadMcpBtn: string;
    mcpConfigLabel: string;
    mcpCliLabel: string;
    mcpToolsTitle: string;
    apiIntro: string;
    apiEndpointsLabel: string;
    apiCurlLabel: string;
    promptIntro: string;
    promptLabel: string;
    copyBtn: string;
    copiedBtn: string;
    securityNote: string;
    closeBtn: string;
  };
}

export const UI_DICTIONARIES: Record<Locale, UiDictionary> = {
  zh: {
    meta: {
      homeTitle: 'Byline — Give your work a stage, not a doc.',
      homeDescription:
        'Byline 是一款互动杂志级网页故事与展示页引擎：用轻量叙事文档语法，在 3 分钟内打造《纽约时报》互动报道与发布会水准的滚动长页。',
      studioTitle: 'Studio — Byline',
      slogan: 'Give your work a stage, not a doc.',
    },
    dock: {
      navAria: 'Byline 示范切换与创作控制栏',
      storiesAria: '内置示范故事',
      themesAria: '切换视觉母版',
      localeAria: '切换界面语言',
      remixCta: '以此骨架创作',
      newCta: '新建',
      storyLabels: {
        'build-in-public': '01 建造日志',
        'interaction-portfolio': '02 交互作品集',
        'three-second-hook': '03 三秒法则',
      },
    },
    colophon: {
      publishedOn: '发布于 Byline',
      remixLink: '复用此叙事骨架',
    },
    blocks: {
      compareAria: '前后对比滑块',
      zoomLabel: '放大',
      closeLightbox: '关闭灯箱',
      prevImage: '上一张',
      nextImage: '下一张',
      chapterPrefix: 'CHAPTER',
    },
    editor: {
      backHomeTitle: '返回 Byline 示范杂志首页',
      templatePlaceholder: '载入示范骨架…',
      blankTemplateOption: '空白故事骨架',
      draftReady: '已就绪',
      savedLocallyPrefix: '已本地保存',
      storageUnavailable: '本地存储不可用',
      themeSwitcherAria: '切换故事母版',
      desktopViewport: '桌面',
      mobileViewport: '375px',
      mobileTabEdit: '编辑',
      mobileTabPreview: '预览',
      previewAria: '实时互动预览视口',
      outlineAria: '章节与积木大纲',
      outlineLabel: '大纲',
      outlineBlockNames: {
        hero: '首屏',
        stickySplit: (n) => `吸顶分栏 (${n} 步)`,
        metricStrip: (n) => `数据跃升 (${n} 项)`,
        compareSlider: '前后对比拉杆',
        bentoShowcase: (n) => `杂志画廊 (${n} 卡)`,
        pullQuote: '引语',
        spotlight: (n) => `热区标注 (${n} 点)`,
        timeline: (n) => `演进时间轴 (${n})`,
        switchDeck: (n) => `视角切换 (${n} 卡)`,
      },
      modes: {
        beats: '节拍 Beats',
        dsl: '源码 DSL',
        switcherAria: '切换可视化节拍与源码视图',
      },
      beats: {
        storyMetaHeading: '故事眉栏与封面',
        titleLabel: '主标题',
        subtitleLabel: '副标题',
        authorLabel: '署名作者',
        metaLabel: '期号 / 阅读时长',
        coverLabel: '封面图',
        insertHere: '插入积木',
        insertBlockBottom: '+ 插入新积木',
        proseLabel: '正文段落',
        prosePlaceholder: '书写清晰克制的编辑部正文，支持 **加粗** 与行内代码…',
        moveUp: '上移',
        moveDown: '下移',
        duplicate: '复制',
        delete: '删除',
        mediaLeft: '图左文右',
        mediaRight: '图右文左',
        spanWide: '宽幅',
        spanNormal: '标准',
        replaceImage: '替换图片',
        uploadImage: '上传图片',
        addStep: '+ 添加节拍',
        addMetric: '+ 添加指标',
        addCard: '+ 添加图版',
        addMilestone: '+ 添加里程碑',
        addTab: '+ 添加视角',
        spotlightHint: '点击预览图任意位置放置新锚点，拖动锚点可直接微调坐标',
        spotlightPinTitle: '锚点标题',
        spotlightPinBody: '锚点注解说明',
        removeItem: '移除',
        eyebrowLabel: '眉栏标注',
        captionLabel: '图注说明',
        bodyLabel: '正文说明',
        dateLabel: '时间标签',
        metricValueLabel: '亮点指标（可选）',
        metricTagLabel: '指标说明',
        tabLabelField: '标签名',
        beforeLabel: '左侧 Before 标签',
        afterLabel: '右侧 After 标签',
        quoteLabel: '引语内容',
        roleLabel: '出处 / 身份',
        chapterNumberLabel: '章节号',
        emptyStoryHint: '点击下方按钮插入第一块互动积木，或按 ⌘K 唤起主编流式编排。',
      },
      insertBlockBtn: '插入积木 (/)',
      uploadImageBtn: '上传图片',
      uploadingBtn: '优化转码中…',
      uploadInputAria: '上传图片',
      editorAria: 'Byline 叙事节拍编辑器',
      editorHint: '新行键入 / 插入积木 · 支持拖拽或粘贴图片',
      editorPlaceholder: '输入 --- 故事元信息，或键入 / 插入互动叙事积木…',
      uploadSuccess: (w, h) => `已优化上传 WebP (${w}×${h})`,
      uploadFailed: '图片上传失败，请检查格式。',
      uploadNetworkError: '上传请求异常，请重试。',
      uploadBlockCaption: (w, h) => `已上传本地优化 WebP 图片（${w}×${h}）`,
      uploadItemCaption: '通过 Byline 本地安全上传并自动转为 WebP',
      uploadDefaultTitle: '上传配图',
      slashMenuAria: '插入互动叙事积木',
      slashMenuHeader: '插入互动积木 · ↑↓ 回车确认',
      slashBlocks: {
        hero: {
          label: 'Hero 首屏定调',
          description: '眉栏、大字主标题、副标题与微视差封面图',
          hint: '适合开篇建立 3 秒第一眼秩序',
          snippet: `:::hero
eyebrow: FEATURE STORY
title: 在这里输入引人注目的主标题
subtitle: 一句直击本质的副标题，为整篇故事定下基调。
meta: 2026.12 · 3 MIN READ
:::`,
        },
        'sticky-split': {
          label: 'StickySplit 吸顶图文分栏',
          description: '一侧画面吸顶固定，另一侧多段叙事交叉淡入（=== 分步）',
          hint: '适合产品拆解与多步深度讲演',
          snippet: `:::sticky-split
layout: media-left
===
media: /demo/swiss-step-1.webp
tag: STEP 01 · 核心洞察
title: 第一节拍标题
当读者滚动到这一段时，吸顶画框平滑呈现对应视觉证据。
===
media: /demo/swiss-step-2.webp
tag: STEP 02 · 关键转折
title: 第二节拍标题
使用 === 分隔下一个节拍，移动端自动降级为舒适图文流。
:::`,
        },
        'metric-strip': {
          label: 'MetricStrip 滚动跃升数据带',
          description: '视口触发弹簧计数的大数字与变化标注',
          hint: '适合增长复盘与关键成效验证',
          snippet: `:::metric-strip
- value: 12,800 | label: 真实阅读人数 | delta: +240% MoM
- value: 4.8x | label: 社交分享转化 | delta: 对比静态文档
- value: 60fps | label: 滚动交互帧率 | delta: 零重排合成层
:::`,
        },
        'compare-slider': {
          label: 'CompareSlider 前后对比拉杆',
          description: '支持鼠标拖拽、触控与方向键的高阻尼对比滑块',
          hint: '适合改版前后与视觉降噪对比',
          snippet: `:::compare-slider
before: /demo/compare-before-saas.webp | Before · 改版前
after: /demo/compare-after-editorial.webp | After · 改版后
caption: 拖动滑块对比前后视觉与信息密度差异
initial: 50
:::`,
        },
        'bento-showcase': {
          label: 'BentoShowcase 杂志画廊',
          description: '非对称杂志拼版网格，支持点击无闪烁灯箱',
          hint: '适合作品集细节与设计切片展示',
          snippet: `:::bento-showcase
caption: 点击卡片查看高清原图与图注
- media: /demo/bento-type-scale.webp | title: 视觉切片一 | span: wide | caption: 补充这一画面的设计背景与细节
- media: /demo/bento-motion-curve.webp | title: 视觉切片二 | span: normal | caption: 关键交互曲线与工程指标
:::`,
        },
        'pull-quote': {
          label: 'PullQuote 杂志引语',
          description: '高对比金句断点与作者出处元信息',
          hint: '适合打断长文疲劳、定格核心论断',
          snippet: `:::pull-quote
quote: 好的排版不是给文字化妆，而是替读者安排呼吸的停顿。
author: 署名作者
role: 身份 / 出处
:::`,
        },
        'chapter-break': {
          label: 'ChapterBreak 章节节拍分隔',
          description: '带自动编号、细栏线与副标题的章节转场',
          hint: '适合长文转场与章节视觉呼吸',
          snippet: `:::chapter-break
title: 新的章节标题
subtitle: 用一句副标题预告下一段叙事转折
:::`,
        },
        spotlight: {
          label: 'AnnotatedSpotlight 热区标注解读',
          description: '画面编号热区锚点，悬停或点击展开高对比注解卡',
          hint: '适合产品截图、架构图与摄影局部拆解',
          snippet: `:::spotlight
eyebrow: VISUAL ANATOMY
title: 点击画面编号锚点拆解设计细节
media: /demo/bento-type-scale.webp
caption: 悬停、点击锚点或按 ← / → 键切换注解视角
- x: 26 | y: 34 | label: 01 | title: 字阶比例锚点 | body: 以 1.25 Major Third 建立主副标题对比，不靠边框也能分辨层级。
- x: 64 | y: 58 | label: 02 | title: 呼吸留白比例 | body: 严格控制每屏视觉元素数量，让核心证据拥有完整停顿感。
:::`,
        },
        timeline: {
          label: 'InteractiveTimeline 演进时间轴',
          description: '带动态进度轨的交互里程碑，平滑切换日期、结论与配图',
          hint: '适合 Build in Public 建造日志与项目里程碑',
          snippet: `:::timeline
eyebrow: MILESTONES
title: 关键演进节点回放
===
date: DAY 01
title: 确立最小可行叙事舞台
metric: 120 位种子读者
media: /demo/swiss-step-1.webp
砍掉复杂控制台与注册墙，让作品本身成为第一屏。
===
date: DAY 15
title: 上线交互积木与离线导出
metric: 停留 3m 10s
media: /demo/swiss-step-2.webp
核心互动积木与单文件导出跑通，自然转发率跃升 4.6 倍。
:::`,
        },
        'switch-deck': {
          label: 'EditorialSwitch 多视角切换卡',
          description: '物理滑动胶囊标签，在多视角、多阶段与核心指标间丝滑切换',
          hint: '适合方案对比、多维拆解与阶段复盘',
          snippet: `:::switch-deck
eyebrow: PERSPECTIVES
title: 从三个维度审视一次改版
===
label: 设计理念
title: 用字阶与留白替代嵌套盒子
metric: -70%
metricLabel: 视觉噪音元素
media: /demo/gallery-after-calm.webp
当字重与行距秩序足够准确，界面本身便能安静退居幕后。
===
label: 工程实现
title: 纯 GPU 合成层与容器查询
metric: 60fps
metricLabel: 恒定滚动帧率
media: /demo/bento-motion-curve.webp
仅操作 transform、opacity 与 clip-path，375px 与桌面端共享一套精密网格。
:::`,
        },
      },
    },
    publish: {
      publishBtn: '发布故事',
      updateBtn: '更新已发布页',
      publishing: '发布中…',
      copyLink: '复制短链',
      copied: '已复制',
      openStory: '打开公开页',
      shareOnX: '分享到 X',
      ogPreviewLabel: '1200×630 社交封面预览',
    },
    glide: {
      start: '演示巡航',
      pause: '暂停',
      resume: '继续',
      exit: '退出巡航',
      speed: '倍速',
      hint: '空格暂停 · 滚动即刻接管',
    },
    exporter: {
      exportBtn: '导出 HTML',
      exporting: '打包中…',
      exportFailed: '导出失败，请重试。',
    },
    ai: {
      openBtn: '主编 AI',
      paletteKicker: 'EDITORIAL DESK · ⌘K',
      modalTitle: '将零散笔记流式编排为杂志故事',
      modalSubtitle: '实时流式长出全部 10 大互动积木，先预览再决定采纳或一键还原。',
      providerLabel: '官方服务商',
      apiKeyLabel: '自带 API Key',
      apiKeyPlaceholder: 'sk-…（仅存本地浏览器，绝不入库）',
      serverKeyReadyNote: '服务端主编引擎已就绪，可直接流式编排。',
      byokToggleLabel: '配置自带 API Key（BYOK）',
      byokLocalNotice: '密钥仅保存在当前浏览器本地并直连官方白名单接口，服务端绝不记录或落盘。',
      optionalNotice:
        '完全可选：不配置任何 Key 也能通过可视化节拍与全部 10 个积木流畅创作。',
      genreLabel: '叙事体裁',
      genres: {
        'build-in-public': 'Build in Public 复盘',
        feature: '深度特稿 Feature',
        keynote: '产品发布 Keynote',
        'case-study': '作品集案例 Case Study',
      },
      toneLabel: '语气调性',
      tones: {
        calm: '克制社论',
        sharp: '犀利观点',
        warm: '叙事温度',
      },
      targetLocaleLabel: '成稿语种',
      thinkingLabel: '深度思考',
      thinkingHint: '先构思叙事骨架再流式落稿',
      notesLabel: '粘贴原始笔记、语音转写或项目大纲',
      notesPlaceholder: '例如：产品上线 30 天增长复盘、关键时间节点、指标变化与核心反思…',
      submitBtn: '开始流式编排',
      composingBtn: '编排中…',
      cancelBtn: '关闭',
      stopBtn: '停止',
      streamingStatus: '正在编排节拍…',
      thinkingStatus: '主编构思中',
      thinkingDoneLabel: '构思轨迹',
      missingKeyFriendly:
        '尚未配置 API Key：展开上方「配置自带 API Key」填入 DeepSeek / OpenAI / OpenRouter 密钥，或在服务端配置 BYLINE_AI_API_KEY；若暂不使用 AI，可直接关闭面板用可视化节拍创作。',
      emptyNotesError: '请先输入或粘贴至少一段原始笔记。',
      rateLimitedError: '当前编辑部请求频率已达上限，请稍候片刻或使用自带 API Key 继续。',
      requestFailed: '流式编排未能完成，请检查密钥或稍后重试。',
      blockBar: {
        label: '单块主编',
        polish: '润色质感',
        condense: '精炼 -30%',
        upgrade: '升级积木',
        translate: '四语转译',
        customPlaceholder: '一句话微调，如“开头改成反问句”…',
        customRun: '执行',
        upgradeTargets: {
          'sticky-split': '吸顶图文分栏',
          'metric-strip': '滚动数据带',
          spotlight: '热区标注解读',
          timeline: '演进时间轴',
          'switch-deck': '多视角切换卡',
          'pull-quote': '高对比引语',
        },
      },
      reviewDock: {
        readyLabel: '编排完成 · 原稿未改动',
        accept: '采纳',
        refine: '继续微调',
        revert: '一键还原',
        refinePlaceholder: '输入追问指令，如“把第三章改得更犀利”',
        refineSubmit: '流式精修',
      },
    },
    agentConnect: {
      openBtn: 'MCP / API',
      kicker: 'AGENT CONNECT · LOCAL AI & OPENAPI',
      title: '接入本机 AI 协同创作',
      subtitle:
        '让电脑上的 AI（Antigravity、Claude Code、Codex、Cursor 等）直接读取 10 大积木规范、调用 Nano Banana 3 生图并推送进当前编辑器。',
      tabMcp: 'MCP 接入',
      tabApi: 'HTTP OpenAPI',
      tabPrompt: '一键创作指令',
      mcpIntro:
        '先下载零依赖 MCP 脚本到本地，再将以下配置填入你的 AI 客户端。脚本运行在你的本机，可安全读取本地生成的图片并上传至当前 Byline 实例。',
      downloadMcpBtn: '下载 MCP 脚本 (byline-mcp-server.mjs)',
      mcpConfigLabel: 'MCP 客户端配置（Claude Desktop / Cursor / Antigravity）',
      mcpCliLabel: 'Claude Code 一行注册命令',
      mcpToolsTitle: '已暴露 6 个核心 MCP 工具',
      apiIntro:
        '任何脚本或无 MCP 的智能体均可通过标准 HTTP OpenAPI 与 Byline 协同，支持先读规范、传图（Base64 / Multipart / 静态 SVG）、校验并推送可编辑草稿。',
      apiEndpointsLabel: '核心接口契约',
      apiCurlLabel: 'cURL 快速调用示例',
      promptIntro:
        '配好 MCP 后，把下面这段工作流指令直接发给你的本机 AI，即可实现“定制生图 + 10 积木排版 + 一键进编辑器”的方案 A 全流程。',
      promptLabel: '发给本机 AI 的标准创作指令',
      copyBtn: '复制',
      copiedBtn: '已复制',
      securityNote:
        '本地开发免密直连；部署至公网 VPS 时，只需在服务端设置 BYLINE_AGENT_API_KEY 并在客户端环境变量中传入相同密钥即可开启恒定时间 Bearer 鉴权。',
      closeBtn: '关闭',
    },
  },

  en: {
    meta: {
      homeTitle: 'Byline — Give your work a stage, not a doc.',
      homeDescription:
        'Byline turns lightweight narrative drafts into NYT-grade interactive editorial stories and keynote web showcases in minutes.',
      studioTitle: 'Studio — Byline',
      slogan: 'Give your work a stage, not a doc.',
    },
    dock: {
      navAria: 'Byline showcase & studio dock',
      storiesAria: 'Built-in editorial showcases',
      themesAria: 'Switch visual theme',
      localeAria: 'Switch interface language',
      remixCta: 'Remix Structure',
      newCta: 'New',
      storyLabels: {
        'build-in-public': '01 Build Log',
        'interaction-portfolio': '02 Monograph',
        'three-second-hook': '03 3-Sec Rule',
      },
    },
    colophon: {
      publishedOn: 'Published on Byline',
      remixLink: 'Remix this structure',
    },
    blocks: {
      compareAria: 'Before and after comparison slider',
      zoomLabel: 'ZOOM',
      closeLightbox: 'Close lightbox',
      prevImage: 'Previous plate',
      nextImage: 'Next plate',
      chapterPrefix: 'CHAPTER',
    },
    editor: {
      backHomeTitle: 'Back to Byline showcase magazine',
      templatePlaceholder: 'Load template…',
      blankTemplateOption: 'Blank Story Skeleton',
      draftReady: 'Ready',
      savedLocallyPrefix: 'Saved locally',
      storageUnavailable: 'Local storage unavailable',
      themeSwitcherAria: 'Switch story theme',
      desktopViewport: 'Desktop',
      mobileViewport: '375px',
      mobileTabEdit: 'Edit',
      mobileTabPreview: 'Preview',
      previewAria: 'Live interactive preview viewport',
      outlineAria: 'Story chapter outline',
      outlineLabel: 'OUTLINE',
      outlineBlockNames: {
        hero: 'Hero',
        stickySplit: (n) => `Sticky Split (${n})`,
        metricStrip: (n) => `Metrics (${n})`,
        compareSlider: 'Compare Slider',
        bentoShowcase: (n) => `Gallery (${n})`,
        pullQuote: 'Quote',
        spotlight: (n) => `Spotlight (${n})`,
        timeline: (n) => `Timeline (${n})`,
        switchDeck: (n) => `Switch Deck (${n})`,
      },
      modes: {
        beats: 'Beats',
        dsl: 'Source DSL',
        switcherAria: 'Switch between visual Beats and Source DSL',
      },
      beats: {
        storyMetaHeading: 'Story Masthead & Cover',
        titleLabel: 'Headline',
        subtitleLabel: 'Standfirst / Subtitle',
        authorLabel: 'Byline / Author',
        metaLabel: 'Issue / Read Time',
        coverLabel: 'Cover Plate',
        insertHere: 'Insert Block',
        insertBlockBottom: '+ Insert Block',
        proseLabel: 'Editorial Prose',
        prosePlaceholder: 'Write clear, restrained editorial prose with **bold** or `code`…',
        moveUp: 'Move up',
        moveDown: 'Move down',
        duplicate: 'Duplicate',
        delete: 'Delete',
        mediaLeft: 'Media Left',
        mediaRight: 'Media Right',
        spanWide: 'Wide',
        spanNormal: 'Grid',
        replaceImage: 'Replace',
        uploadImage: 'Upload',
        addStep: '+ Add Beat',
        addMetric: '+ Add Metric',
        addCard: '+ Add Plate',
        addMilestone: '+ Add Milestone',
        addTab: '+ Add Perspective',
        spotlightHint: 'Click anywhere on the plate to place a new hotspot; drag pins to fine-tune',
        spotlightPinTitle: 'Annotation title',
        spotlightPinBody: 'Annotation note',
        removeItem: 'Remove',
        eyebrowLabel: 'Eyebrow',
        captionLabel: 'Caption',
        bodyLabel: 'Narrative copy',
        dateLabel: 'Date / Milestone tag',
        metricValueLabel: 'Key figure (optional)',
        metricTagLabel: 'Metric label',
        tabLabelField: 'Tab label',
        beforeLabel: 'Before label',
        afterLabel: 'After label',
        quoteLabel: 'Quote',
        roleLabel: 'Role / Source',
        chapterNumberLabel: 'Number',
        emptyStoryHint: 'Insert your first interactive block below, or press ⌘K to compose with the Editorial Desk.',
      },
      insertBlockBtn: 'Insert (/)',
      uploadImageBtn: 'Upload',
      uploadingBtn: 'Optimizing…',
      uploadInputAria: 'Upload image',
      editorAria: 'Byline narrative beat editor',
      editorHint: 'Type / on a new line for blocks · Drop or paste images',
      editorPlaceholder: 'Write --- frontmatter or type / to insert interactive blocks…',
      uploadSuccess: (w, h) => `Uploaded WebP (${w}×${h})`,
      uploadFailed: 'Upload failed. Please check file format.',
      uploadNetworkError: 'Upload request failed. Please try again.',
      uploadBlockCaption: (w, h) => `Optimized local WebP asset (${w}×${h})`,
      uploadItemCaption: 'Securely uploaded and transcoded to WebP via Byline',
      uploadDefaultTitle: 'Uploaded Plate',
      slashMenuAria: 'Insert interactive narrative block',
      slashMenuHeader: 'INSERT INTERACTIVE BLOCK · ↑↓ ENTER',
      slashBlocks: {
        hero: {
          label: 'Hero Opening',
          description: 'Eyebrow rail, display headline, subtitle, and parallax visual',
          hint: 'Best for a decisive 3-second opening frame',
          snippet: `:::hero
eyebrow: FEATURE STORY
title: Write a sharp headline that earns the next scroll
subtitle: One decisive sentence to set the intellectual and visual tone.
meta: 2026.12 · 3 MIN READ
:::`,
        },
        'sticky-split': {
          label: 'StickySplit Narrative',
          description: 'Pinned visual stage synced to scrolling beats (=== separator)',
          hint: 'Best for product teardowns and step-by-step walkthroughs',
          snippet: `:::sticky-split
layout: media-left
===
media: /demo/swiss-step-1.webp
tag: STEP 01 · OBSERVATION
title: First narrative beat
As the reader scrolls here, the pinned stage cross-fades cleanly to the matching visual plate.
===
media: /demo/swiss-step-2.webp
tag: STEP 02 · INFLECTION
title: Second narrative beat
Separate each beat with ===. Mobile viewports gracefully stack into interleaved cards.
:::`,
        },
        'metric-strip': {
          label: 'MetricStrip Counters',
          description: 'Viewport-triggered spring numbers with delta callouts',
          hint: 'Best for launch numbers and hard proof',
          snippet: `:::metric-strip
- value: 12,800 | label: Organic readers | delta: +240% MoM
- value: 4.8x | label: Social card CTR | delta: vs static docs
- value: 60fps | label: Compositor motion | delta: Zero reflow
:::`,
        },
        'compare-slider': {
          label: 'CompareSlider',
          description: 'High-damping pointer, touch, and keyboard before/after scrubber',
          hint: 'Best for before/after redesigns and visual subtraction',
          snippet: `:::compare-slider
before: /demo/compare-before-saas.webp | Before · Cluttered template
after: /demo/compare-after-editorial.webp | After · Editorial calm
caption: Drag the handle or use arrow keys to inspect the before/after density
initial: 50
:::`,
        },
        'bento-showcase': {
          label: 'BentoShowcase Gallery',
          description: 'Asymmetric magazine plate grid with flicker-free lightbox',
          hint: 'Best for curated portfolio plates and visual evidence',
          snippet: `:::bento-showcase
caption: Click any plate to inspect full-resolution detail in the lightbox
- media: /demo/bento-type-scale.webp | title: Craft Detail I | span: wide | caption: Context and typographic craft notes for this plate
- media: /demo/bento-motion-curve.webp | title: Craft Detail II | span: normal | caption: Smooth spring kinetics locked to GPU layers
:::`,
        },
        'pull-quote': {
          label: 'PullQuote Break',
          description: 'High-contrast editorial quote with attribution line',
          hint: 'Best for breaking long reads with a memorable thesis',
          snippet: `:::pull-quote
quote: Typography is not decoration—it is the rhythm of breath arranged for the reader.
author: Author Name
role: Role / Publication
:::`,
        },
        'chapter-break': {
          label: 'ChapterBreak',
          description: 'Auto-numbered chapter divider with hairline rule and subtitle',
          hint: 'Best for quiet chapter pacing and scene turns',
          snippet: `:::chapter-break
title: Next Chapter Title
subtitle: Frame the next narrative turn with restraint
:::`,
        },
        spotlight: {
          label: 'AnnotatedSpotlight',
          description: 'Numbered hotspot pins on a plate with spring editorial callout cards',
          hint: 'Best for UI anatomy, architecture diagrams, and photography notes',
          snippet: `:::spotlight
eyebrow: VISUAL ANATOMY
title: Inspect key details via numbered hotspots
media: /demo/bento-type-scale.webp
caption: Hover, click pins, or press ← / → to cycle callouts
- x: 26 | y: 34 | label: 01 | title: Typographic Scale | body: A 1.25 Major Third scale establishes clear hierarchy without extra borders.
- x: 64 | y: 58 | label: 02 | title: Spatial Restraint | body: Generous margins give each visual proof room to breathe.
:::`,
        },
        timeline: {
          label: 'InteractiveTimeline',
          description: 'Tactile milestone rail with dynamic progress line and expandable plates',
          hint: 'Best for Build-in-Public chronicles and product roadmaps',
          snippet: `:::timeline
eyebrow: MILESTONES
title: Key inflection points along the build
===
date: DAY 01
title: Shipped the landing page as an editorial issue
metric: 120 early readers
media: /demo/swiss-step-1.webp
Dropped the login gate and let visitors interact with the story from second one.
===
date: DAY 15
title: Launched interactive blocks and offline export
metric: 3m 10s dwell
media: /demo/swiss-step-2.webp
Organic sharing rate jumped 4.6x once every story carried a magazine-grade cover card.
:::`,
        },
        'switch-deck': {
          label: 'EditorialSwitch',
          description: 'Shared-element capsule switcher comparing perspectives, phases, and metrics',
          hint: 'Best for multi-angle case studies and structured comparisons',
          snippet: `:::switch-deck
eyebrow: PERSPECTIVES
title: Three lenses on one overhaul
===
label: Design Thesis
title: Replace boxes with scale and whitespace
metric: -70%
metricLabel: Visual chrome removed
media: /demo/gallery-after-calm.webp
When weight and leading carry hierarchy cleanly, the interface stays quietly out of the way.
===
label: Engineering
title: Container queries & GPU-only motion
metric: 60fps
metricLabel: Locked frame budget
media: /demo/bento-motion-curve.webp
Only transform, opacity, and clip-path ever animate—keeping desktop and 375px silk-smooth.
:::`,
        },
      },
    },
    publish: {
      publishBtn: 'Publish',
      updateBtn: 'Update Live Page',
      publishing: 'Publishing…',
      copyLink: 'Copy Link',
      copied: 'Copied',
      openStory: 'Open Live Page',
      shareOnX: 'Share on X',
      ogPreviewLabel: '1200×630 Social Cover Preview',
    },
    glide: {
      start: 'Auto-Glide',
      pause: 'Pause',
      resume: 'Resume',
      exit: 'Exit cruise',
      speed: 'Speed',
      hint: 'Space to pause · Scroll to take over',
    },
    exporter: {
      exportBtn: 'Export HTML',
      exporting: 'Exporting…',
      exportFailed: 'Export failed. Please try again.',
    },
    ai: {
      openBtn: 'Editorial AI',
      paletteKicker: 'EDITORIAL DESK · ⌘K',
      modalTitle: 'Stream rough notes into an interactive issue',
      modalSubtitle: 'Live-streams all 10 Byline blocks onto the stage. Review before committing or revert in one keystroke.',
      providerLabel: 'Allowlisted Provider',
      apiKeyLabel: 'Personal API Key',
      apiKeyPlaceholder: 'sk-… (browser local only, never stored in DB)',
      serverKeyReadyNote: 'Server Editorial AI ready—start streaming immediately.',
      byokToggleLabel: 'Use your own API key (BYOK)',
      byokLocalNotice: 'Stored only in your browser and sent directly to allowlisted official endpoints—never logged or saved to SQLite.',
      optionalNotice:
        'Strictly optional: compose every interactive block visually in Beats mode with zero API keys.',
      genreLabel: 'Format',
      genres: {
        'build-in-public': 'Build in Public Log',
        feature: 'Editorial Feature',
        keynote: 'Product Keynote',
        'case-study': 'Portfolio Case Study',
      },
      toneLabel: 'Voice',
      tones: {
        calm: 'Calm Editorial',
        sharp: 'Sharp Thesis',
        warm: 'Warm Narrative',
      },
      targetLocaleLabel: 'Output Language',
      thinkingLabel: 'Deep Reasoning',
      thinkingHint: 'Plan narrative arc before streaming blocks',
      notesLabel: 'Paste rough notes, voice transcript, or outline',
      notesPlaceholder: 'e.g. 30-day launch retrospective, milestone dates, metrics, and design tradeoffs…',
      submitBtn: 'Stream Story',
      composingBtn: 'Streaming…',
      cancelBtn: 'Close',
      stopBtn: 'Stop',
      streamingStatus: 'Composing narrative beats…',
      thinkingStatus: 'Editor thinking',
      thinkingDoneLabel: 'Editorial outline',
      missingKeyFriendly:
        'No API key is configured yet. Expand "Use your own API key" above for DeepSeek / OpenAI / OpenRouter, or set BYLINE_AI_API_KEY on the server—otherwise close this panel and craft visually in Beats mode.',
      emptyNotesError: 'Please paste some rough notes first.',
      rateLimitedError: 'Editorial AI rate limit reached for this minute. Please wait briefly or supply your own API key.',
      requestFailed: 'Streaming composition could not finish. Please check your key and try again.',
      blockBar: {
        label: 'Block Desk',
        polish: 'Editorial Polish',
        condense: 'Tighten -30%',
        upgrade: 'Upgrade Block',
        translate: 'Translate',
        customPlaceholder: 'One-line edit, e.g. "open with a sharper question"…',
        customRun: 'Apply',
        upgradeTargets: {
          'sticky-split': 'StickySplit',
          'metric-strip': 'MetricStrip',
          spotlight: 'Spotlight',
          timeline: 'Timeline',
          'switch-deck': 'SwitchDeck',
          'pull-quote': 'PullQuote',
        },
      },
      reviewDock: {
        readyLabel: 'Draft streamed · Original untouched',
        accept: 'Accept',
        refine: 'Refine',
        revert: 'Revert',
        refinePlaceholder: 'Follow-up note, e.g. "make chapter two punchier"',
        refineSubmit: 'Stream Refine',
      },
    },
    agentConnect: {
      openBtn: 'MCP / API',
      kicker: 'AGENT CONNECT · LOCAL AI & OPENAPI',
      title: 'Connect Your Local AI Agent',
      subtitle:
        'Let AI agents on your machine (Antigravity, Claude Code, Codex, Cursor) read the 10-block DSL spec, generate bespoke visuals with Nano Banana 3, upload plates, and open live Studio drafts.',
      tabMcp: 'MCP Setup',
      tabApi: 'HTTP OpenAPI',
      tabPrompt: 'Authoring Prompt',
      mcpIntro:
        'Download the zero-dependency stdio MCP script to your machine, then register it in your AI client. It reads local generated images safely and uploads them to this Byline instance.',
      downloadMcpBtn: 'Download MCP Script (byline-mcp-server.mjs)',
      mcpConfigLabel: 'MCP Client JSON (Claude Desktop / Cursor / Antigravity)',
      mcpCliLabel: 'Claude Code CLI Registration',
      mcpToolsTitle: '6 Exposed MCP Tools',
      apiIntro:
        'Any script or agent without MCP can author stories over plain HTTP: fetch the spec, upload images (Base64 / Multipart / static SVG), validate DSL, and stage Studio drafts.',
      apiEndpointsLabel: 'Core Endpoint Contracts',
      apiCurlLabel: 'Quick cURL Example',
      promptIntro:
        'Once MCP is connected, paste this prompt into your local AI to run the full bespoke-illustration + 10-block scrollytelling pipeline.',
      promptLabel: 'Copyable Local-AI Workflow Prompt',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      securityNote:
        'Zero-friction auth in local studio. When deploying to a public VPS, set BYLINE_AGENT_API_KEY on the server and pass the same env var to your MCP client for constant-time Bearer verification.',
      closeBtn: 'Close',
    },
  },

  ja: {
    meta: {
      homeTitle: 'Byline — Give your work a stage, not a doc.',
      homeDescription:
        'Bylineは、軽量な記法だけで新聞のインタラクティブ特集や発表会品質のスクロールストーリーを数分で仕立てるWebマガジンエンジンです。',
      studioTitle: 'Studio — Byline',
      slogan: 'Give your work a stage, not a doc.',
    },
    dock: {
      navAria: 'Byline サンプル切替・制作ドック',
      storiesAria: '収録サンプル記事',
      themesAria: 'ビジュアルテーマ切替',
      localeAria: '表示言語の切替',
      remixCta: 'この構成で作成',
      newCta: '新規',
      storyLabels: {
        'build-in-public': '01 開発日誌',
        'interaction-portfolio': '02 作品集',
        'three-second-hook': '03 3秒の法則',
      },
    },
    colophon: {
      publishedOn: 'Byline で公開',
      remixLink: 'この構成をリミックス',
    },
    blocks: {
      compareAria: 'ビフォー・アフター比較スライダー',
      zoomLabel: '拡大',
      closeLightbox: 'ライトボックスを閉じる',
      prevImage: '前の図版',
      nextImage: '次の図版',
      chapterPrefix: 'CHAPTER',
    },
    editor: {
      backHomeTitle: 'Byline サンプルマガジンへ戻る',
      templatePlaceholder: 'テンプレート…',
      blankTemplateOption: '白紙ストーリー骨子',
      draftReady: '準備完了',
      savedLocallyPrefix: 'ローカル保存済',
      storageUnavailable: 'ローカル保存不可',
      themeSwitcherAria: 'ストーリーテーマ切替',
      desktopViewport: 'PC',
      mobileViewport: '375px',
      mobileTabEdit: '編集',
      mobileTabPreview: 'プレビュー',
      previewAria: 'リアルタイムプレビュー領域',
      outlineAria: '章・ブロック目次',
      outlineLabel: '目次',
      outlineBlockNames: {
        hero: 'ヒーロー',
        stickySplit: (n) => `スティッキー分割 (${n})`,
        metricStrip: (n) => `数値ハイライト (${n})`,
        compareSlider: '比較スライダー',
        bentoShowcase: (n) => `ギャラリー (${n})`,
        pullQuote: '引用',
        spotlight: (n) => `注釈スポット (${n})`,
        timeline: (n) => `タイムライン (${n})`,
        switchDeck: (n) => `視点切替 (${n})`,
      },
      modes: {
        beats: 'ビート Beats',
        dsl: 'ソース DSL',
        switcherAria: 'ビジュアルビートとソースDSLの切替',
      },
      beats: {
        storyMetaHeading: '記事ヘッダー・カバー図版',
        titleLabel: '主見出し',
        subtitleLabel: 'リード文・副題',
        authorLabel: '署名・著者',
        metaLabel: '号数・読了目安',
        coverLabel: 'カバー画像',
        insertHere: 'ブロック挿入',
        insertBlockBottom: '+ ブロックを追加',
        proseLabel: '本文段落',
        prosePlaceholder: '簡潔で落ち着いた本文を記述（**強調**・`コード`対応）…',
        moveUp: '上へ',
        moveDown: '下へ',
        duplicate: '複製',
        delete: '削除',
        mediaLeft: '図版左',
        mediaRight: '図版右',
        spanWide: 'ワイド',
        spanNormal: '標準',
        replaceImage: '画像変更',
        uploadImage: '画像追加',
        addStep: '+ ステップ追加',
        addMetric: '+ 指標追加',
        addCard: '+ 図版追加',
        addMilestone: '+ 節目を追加',
        addTab: '+ 視点を追加',
        spotlightHint: '図版の任意の位置をクリックして注釈ピンを配置・ドラッグで微調整',
        spotlightPinTitle: '注釈見出し',
        spotlightPinBody: '注釈解説',
        removeItem: '削除',
        eyebrowLabel: '眉見出し',
        captionLabel: 'キャプション',
        bodyLabel: '解説文',
        dateLabel: '時期・日付',
        metricValueLabel: '重要数値（任意）',
        metricTagLabel: '指標ラベル',
        tabLabelField: 'タブ名',
        beforeLabel: 'Before ラベル',
        afterLabel: 'After ラベル',
        quoteLabel: '引用文',
        roleLabel: '肩書き・出典',
        chapterNumberLabel: '章番号',
        emptyStoryHint: '下のボタンから最初のブロックを追加するか、⌘K で編集長AIを呼び出してください。',
      },
      insertBlockBtn: 'ブロック (/)',
      uploadImageBtn: '画像を追加',
      uploadingBtn: '最適化中…',
      uploadInputAria: '画像をアップロード',
      editorAria: 'Byline ナラティブエディタ',
      editorHint: '新しい行で / を入力してブロック挿入・画像ドロップ対応',
      editorPlaceholder: '--- メタ情報を書くか、/ を押してインタラクティブ要素を挿入…',
      uploadSuccess: (w, h) => `WebP最適化済 (${w}×${h})`,
      uploadFailed: 'アップロードに失敗しました。画像形式をご確認ください。',
      uploadNetworkError: '通信エラーが発生しました。再度お試しください。',
      uploadBlockCaption: (w, h) => `ローカル最適化 WebP 図版（${w}×${h}）`,
      uploadItemCaption: 'Byline で安全に WebP 変換されたローカル図版',
      uploadDefaultTitle: 'アップロード図版',
      slashMenuAria: 'インタラクティブブロックを挿入',
      slashMenuHeader: 'ブロック挿入 · ↑↓ Enter で決定',
      slashBlocks: {
        hero: {
          label: 'Hero 導入見出し',
          description: '眉見出し・大見出し・リード文・視差カバー図版',
          hint: '最初の3秒で記事の格調を決める導入に最適',
          snippet: `:::hero
eyebrow: FEATURE STORY
title: 3秒で視線を惹きつける主見出しをここに
subtitle: 物語の核心とトーンを一文で静かに提示します。
meta: 2026.12 · 3 MIN READ
:::`,
        },
        'sticky-split': {
          label: 'StickySplit 固定図版×語り',
          description: '片側の図版を固定し、スクロールに合わせて切替（=== 区切り）',
          hint: 'プロダクト解剖や段階的な解説に最適',
          snippet: `:::sticky-split
layout: media-left
===
media: /demo/swiss-step-1.webp
tag: STEP 01 · 課題の発見
title: 第1のビート見出し
スクロールに合わせて固定ステージの図版が滑らかにクロスフェードします。
===
media: /demo/swiss-step-2.webp
tag: STEP 02 · 転換点
title: 第2のビート見出し
各ステップは === で区切ります。モバイル幅では自然な縦積みカードに変化します。
:::`,
        },
        'metric-strip': {
          label: 'MetricStrip 数値カウント帯',
          description: '視界に入ると滑らかに跳ね上がる重要指標と変化ラベル',
          hint: '成果指標や成長データの提示に最適',
          snippet: `:::metric-strip
- value: 12,800 | label: 自然流入の読者数 | delta: +240% MoM
- value: 4.8x | label: SNSカードクリック率 | delta: 従来LP比
- value: 60fps | label: GPU合成モーション | delta: リフローゼロ
:::`,
        },
        'compare-slider': {
          label: 'CompareSlider 前後比較バー',
          description: 'ドラッグ・タッチ・矢印キー対応のビフォーアフター比較',
          hint: 'リニューアル前後の視覚比較に最適',
          snippet: `:::compare-slider
before: /demo/compare-before-saas.webp | Before · 過密な従来画面
after: /demo/compare-after-editorial.webp | After · 余白のある編集設計
caption: ハンドルを左右に動かし、情報密度と静けさの違いを体感してください
initial: 50
:::`,
        },
        'bento-showcase': {
          label: 'BentoShowcase 誌面ギャラリー',
          description: '非対称グリッド図版＋ちらつきのないライトボックス拡大',
          hint: '作品集やデザイン詳細の並置に最適',
          snippet: `:::bento-showcase
caption: 各カードをクリックするとライトボックスで原寸表示できます
- media: /demo/bento-type-scale.webp | title: ディテール図版 I | span: wide | caption: 書体設計やグリッド比率の意図を添えるキャプション
- media: /demo/bento-motion-curve.webp | title: ディテール図版 II | span: normal | caption: 60fpsの自然な減衰カーブと操作感
:::`,
        },
        'pull-quote': {
          label: 'PullQuote 誌面引用',
          description: '長文に緩急を生む高コントラスト引用と出典クレジット',
          hint: '主張の要点を際立たせる休止符に最適',
          snippet: `:::pull-quote
quote: 良い組版とは装飾ではなく、読者の呼吸と視線の間合いを設計することである。
author: 著者名
role: 肩書き・出典
:::`,
        },
        'chapter-break': {
          label: 'ChapterBreak 章区切り',
          description: '自動連番・罫線・副題で物語の場面を切り替える節',
          hint: '長文の場面転換と余白リズムに最適',
          snippet: `:::chapter-break
title: 新しい章のタイトル
subtitle: 次の展開を静かに予告するサブタイトル
:::`,
        },
        spotlight: {
          label: 'AnnotatedSpotlight 図版注釈ピン',
          description: '図版上の番号ピンをホバー・クリックして詳細解説を展開',
          hint: '画面構成・アーキテクチャ図・写真解説に最適',
          snippet: `:::spotlight
eyebrow: VISUAL ANATOMY
title: 番号ピンでデザインの意図を紐解く
media: /demo/bento-type-scale.webp
caption: ピンをクリック、または ← / → キーで注釈を切り替えられます
- x: 26 | y: 34 | label: 01 | title: 書体スケール比 | body: 1.25倍の比率により、枠線に頼らず明快な視線階層を構築します。
- x: 64 | y: 58 | label: 02 | title: 意図的な余白設計 | body: 一画面の要素数を絞り込み、図版と本文に静かな間合いを与えます。
:::`,
        },
        timeline: {
          label: 'InteractiveTimeline 進化タイムライン',
          description: '進捗ライン付きマイルストーンで歩みと転換点を滑らかに切替',
          hint: '開発日誌・プロダクト沿革・経歴紹介に最適',
          snippet: `:::timeline
eyebrow: MILESTONES
title: 主要な転換点をたどる
===
date: DAY 01
title: トップページをインタラクティブ特集化
metric: 初期読者 120名
media: /demo/swiss-step-1.webp
登録フォームを撤廃し、開いた瞬間から作品に触れられる構成へ刷新。
===
date: DAY 15
title: 対話ブロックとオフラインHTML出力を公開
metric: 滞在 3分10秒
media: /demo/swiss-step-2.webp
自然な共有率が4.6倍へ伸び、制作フロー全体が自己完結しました。
:::`,
        },
        'switch-deck': {
          label: 'EditorialSwitch 多視点切替カード',
          description: '物理スライドするカプセルタブで複数視点や成果を軽快に比較',
          hint: '設計思想・実装・成果の多角的な比較に最適',
          snippet: `:::switch-deck
eyebrow: PERSPECTIVES
title: ひとつの刷新を三つの視点で解剖する
===
label: 設計思想
title: 枠線ではなく書体と余白で整理する
metric: -70%
metricLabel: 装飾的な線枠を削減
media: /demo/gallery-after-calm.webp
文字の大小と行間が整えば、UIは主張しすぎず内容を引き立てます。
===
label: 実装設計
title: コンテナクエリと純GPU合成アニメ
metric: 60fps
metricLabel: 安定した描画フレーム
media: /demo/bento-motion-curve.webp
transform と opacity のみを駆動し、375px でも滑らかな手触りを維持します。
:::`,
        },
      },
    },
    publish: {
      publishBtn: '公開する',
      updateBtn: '公開ページを更新',
      publishing: '公開中…',
      copyLink: 'URLをコピー',
      copied: 'コピー済',
      openStory: '公開ページを見る',
      shareOnX: 'Xでシェア',
      ogPreviewLabel: '1200×630 OGPカバープレビュー',
    },
    glide: {
      start: '自動クルーズ',
      pause: '一時停止',
      resume: '再開',
      exit: '終了',
      speed: '速度',
      hint: 'Spaceで停止・スクロールで即手動復帰',
    },
    exporter: {
      exportBtn: 'HTML出力',
      exporting: '書き出し中…',
      exportFailed: 'HTMLの書き出しに失敗しました。',
    },
    ai: {
      openBtn: '編集長 AI',
      paletteKicker: 'EDITORIAL DESK · ⌘K',
      modalTitle: '断片メモをリアルタイムで特集記事へ編成',
      modalSubtitle: '全10種の対話ブロックを60fpsで段階生成。確認してから採用または即時復元できます。',
      providerLabel: '許可済みプロバイダー',
      apiKeyLabel: '個人 API Key',
      apiKeyPlaceholder: 'sk-…（ブラウザ内のみ保持・DB保存なし）',
      serverKeyReadyNote: 'サーバー側エンジン準備完了・そのまま生成できます。',
      byokToggleLabel: '自身の API Key を設定（BYOK）',
      byokLocalNotice: 'キーはこのブラウザにのみ保持され、許可済み公式APIへ直接送信されます。',
      optionalNotice:
        '完全任意：AIキーなしでもビート編集と全10種のブロックをそのまま利用できます。',
      genreLabel: '記事フォーマット',
      genres: {
        'build-in-public': '開発日誌 Build in Public',
        feature: '深掘り特集 Feature',
        keynote: '製品発表 Keynote',
        'case-study': '作品事例 Case Study',
      },
      toneLabel: '文体トーン',
      tones: {
        calm: '静謐な社説調',
        sharp: '鋭い論考調',
        warm: '温度ある語り',
      },
      targetLocaleLabel: '出力言語',
      thinkingLabel: '深い構成思考',
      thinkingHint: '骨格を設計してから本文を流し込む',
      notesLabel: '元のメモ・箇条書き・音声書き起こしを貼り付け',
      notesPlaceholder: '例：30日間の開発振り返り、節目となる日付、数値推移と気づき…',
      submitBtn: 'ストリーミング編成',
      composingBtn: '編成中…',
      cancelBtn: '閉じる',
      stopBtn: '停止',
      streamingStatus: 'ビートを編成しています…',
      thinkingStatus: '編集長が構成を思案中',
      thinkingDoneLabel: '構成メモ',
      missingKeyFriendly:
        'APIキーが未設定です。上の「自身の API Key を設定」を開いて DeepSeek / OpenAI / OpenRouter キーを入力するか、サーバー環境変数 BYLINE_AI_API_KEY を設定してください。AIなしでそのままビート編集も可能です。',
      emptyNotesError: '変換したいメモを先に入力してください。',
      rateLimitedError: '編集AIの利用上限に達しました。少し待ってから再試行するか、ご自身のキーをご利用ください。',
      requestFailed: 'ストリーミング編成を完了できませんでした。キーと通信をご確認ください。',
      blockBar: {
        label: '単体編集',
        polish: '誌面品質に推敲',
        condense: '30% 圧縮',
        upgrade: '対話ブロック化',
        translate: '4言語翻訳',
        customPlaceholder: '一行指示（例：「書き出しを問いかけに」）…',
        customRun: '適用',
        upgradeTargets: {
          'sticky-split': '固定図版×語り',
          'metric-strip': '数値ハイライト',
          spotlight: '図版注釈ピン',
          timeline: '進化タイムライン',
          'switch-deck': '多視点切替カード',
          'pull-quote': '誌面引用',
        },
      },
      reviewDock: {
        readyLabel: '編成完了 · 元の下書きは保護中',
        accept: '採用',
        refine: '追加微調整',
        revert: '元に戻す',
        refinePlaceholder: '追加の指示（例：「第2章をより鋭く」）',
        refineSubmit: '再調整',
      },
    },
    agentConnect: {
      openBtn: 'MCP / API',
      kicker: 'AGENT CONNECT · LOCAL AI & OPENAPI',
      title: 'ローカル AI エージェント連携',
      subtitle:
        'お手元の AI（Antigravity / Claude Code / Codex / Cursor 等）から 10 種のブロック仕様を取得し、Nano Banana 3 で専用図版を生成してスタジオ下書きへ直接流し込めます。',
      tabMcp: 'MCP 設定',
      tabApi: 'HTTP OpenAPI',
      tabPrompt: '制作プロンプト',
      mcpIntro:
        'まず依存関係ゼロの stdio MCP スクリプトをダウンロードし、クライアントに登録してください。ローカル実行のため、手元で生成した画像を安全に現在の Byline インスタンスへ送信できます。',
      downloadMcpBtn: 'MCP スクリプトをダウンロード (byline-mcp-server.mjs)',
      mcpConfigLabel: 'MCP クライアント設定 JSON',
      mcpCliLabel: 'Claude Code 登録コマンド',
      mcpToolsTitle: '公開されている 6 つの MCP ツール',
      apiIntro:
        'MCP 非対応のエージェントやスクリプトでも標準 HTTP OpenAPI 経由で仕様取得・画像アップロード・DSL 検証・スタジオ下書き作成が行えます。',
      apiEndpointsLabel: '主要エンドポイント',
      apiCurlLabel: 'cURL 呼び出し例',
      promptIntro:
        'MCP 連携後、以下の指示文をローカル AI に渡すだけで「専用ビジュアル生成 → 10 ブロック構成 → スタジオ反映」まで一気通貫で実行できます。',
      promptLabel: 'ローカル AI 向け標準制作プロンプト',
      copyBtn: 'コピー',
      copiedBtn: 'コピー済み',
      securityNote:
        'ローカル環境では鍵不要で動作します。公開 VPS 運用時はサーバー側で BYLINE_AGENT_API_KEY を設定し、クライアント側にも同じ環境変数を渡してください。',
      closeBtn: '閉じる',
    },
  },

  ko: {
    meta: {
      homeTitle: 'Byline — Give your work a stage, not a doc.',
      homeDescription:
        'Byline은 가벼운 문서 문법만으로 인터랙티브 매거진 특집과 키노트 수준의 스크롤 스토리 페이지를 3분 만에 완성하는 웹 스토리 엔진입니다.',
      studioTitle: 'Studio — Byline',
      slogan: 'Give your work a stage, not a doc.',
    },
    dock: {
      navAria: 'Byline 쇼케이스 및 스튜디오 제어 바',
      storiesAria: '내장 쇼케이스 스토리',
      themesAria: '비주얼 테마 전환',
      localeAria: '언어 전환',
      remixCta: '이 구조로 시작',
      newCta: '새 글',
      storyLabels: {
        'build-in-public': '01 빌드 로그',
        'interaction-portfolio': '02 포트폴리오',
        'three-second-hook': '03 3초 법칙',
      },
    },
    colophon: {
      publishedOn: 'Byline에 게시됨',
      remixLink: '이 구조 리믹스하기',
    },
    blocks: {
      compareAria: '전후 비교 슬라이더',
      zoomLabel: '확대',
      closeLightbox: '라이트박스 닫기',
      prevImage: '이전 도판',
      nextImage: '다음 도판',
      chapterPrefix: 'CHAPTER',
    },
    editor: {
      backHomeTitle: 'Byline 쇼케이스 매거진으로 돌아가기',
      templatePlaceholder: '템플릿 불러오기…',
      blankTemplateOption: '빈 스토리 골격',
      draftReady: '준비됨',
      savedLocallyPrefix: '로컬 저장됨',
      storageUnavailable: '로컬 저장 불가',
      themeSwitcherAria: '스토리 테마 전환',
      desktopViewport: '데스크톱',
      mobileViewport: '375px',
      mobileTabEdit: '편집',
      mobileTabPreview: '미리보기',
      previewAria: '실시간 인터랙티브 미리보기',
      outlineAria: '챕터 및 블록 목차',
      outlineLabel: '목차',
      outlineBlockNames: {
        hero: '히어로',
        stickySplit: (n) => `스티키 분할 (${n})`,
        metricStrip: (n) => `핵심 지표 (${n})`,
        compareSlider: '전후 비교 바',
        bentoShowcase: (n) => `갤러리 (${n})`,
        pullQuote: '인용구',
        spotlight: (n) => `핫스팟 주석 (${n})`,
        timeline: (n) => `타임라인 (${n})`,
        switchDeck: (n) => `관점 전환 (${n})`,
      },
      modes: {
        beats: '비트 Beats',
        dsl: '소스 DSL',
        switcherAria: '비주얼 비트와 소스 DSL 전환',
      },
      beats: {
        storyMetaHeading: '스토리 헤더 및 커버',
        titleLabel: '제목',
        subtitleLabel: '부제',
        authorLabel: '저자 / 서명',
        metaLabel: '호수 / 읽기 시간',
        coverLabel: '커버 이미지',
        insertHere: '블록 삽입',
        insertBlockBottom: '+ 새 블록 삽입',
        proseLabel: '본문 문단',
        prosePlaceholder: '절제된 에디토리얼 본문을 작성하세요 (**굵게**, `코드` 지원)…',
        moveUp: '위로',
        moveDown: '아래로',
        duplicate: '복제',
        delete: '삭제',
        mediaLeft: '이미지 왼쪽',
        mediaRight: '이미지 오른쪽',
        spanWide: '와이드',
        spanNormal: '표준',
        replaceImage: '이미지 교체',
        uploadImage: '이미지 업로드',
        addStep: '+ 단계 추가',
        addMetric: '+ 지표 추가',
        addCard: '+ 카드 추가',
        addMilestone: '+ 이정표 추가',
        addTab: '+ 관점 추가',
        spotlightHint: '미리보기 이미지의 원하는 위치를 클릭해 핀을 배치하고 드래그로 미세 조정하세요',
        spotlightPinTitle: '주석 제목',
        spotlightPinBody: '주석 설명',
        removeItem: '제거',
        eyebrowLabel: '아이브로우',
        captionLabel: '캡션',
        bodyLabel: '본문 설명',
        dateLabel: '날짜 / 단계',
        metricValueLabel: '핵심 수치 (선택)',
        metricTagLabel: '지표 설명',
        tabLabelField: '탭 이름',
        beforeLabel: 'Before 라벨',
        afterLabel: 'After 라벨',
        quoteLabel: '인용문',
        roleLabel: '직함 / 출처',
        chapterNumberLabel: '챕터 번호',
        emptyStoryHint: '아래 버튼으로 첫 블록을 삽입하거나 ⌘K로 편집장 AI를 열어보세요.',
      },
      insertBlockBtn: '블록 삽입 (/)',
      uploadImageBtn: '이미지 업로드',
      uploadingBtn: '최적화 중…',
      uploadInputAria: '이미지 업로드',
      editorAria: 'Byline 내러티브 비트 에디터',
      editorHint: '새 줄에 / 입력해 블록 삽입 · 이미지 드래그/붙여넣기 지원',
      editorPlaceholder: '--- 메타 정보를 입력하거나 / 로 인터랙티브 블록을 추가하세요…',
      uploadSuccess: (w, h) => `WebP 최적화 완료 (${w}×${h})`,
      uploadFailed: '업로드에 실패했습니다. 이미지 형식을 확인하세요.',
      uploadNetworkError: '업로드 요청 중 오류가 발생했습니다.',
      uploadBlockCaption: (w, h) => `로컬 최적화 WebP 이미지 (${w}×${h})`,
      uploadItemCaption: 'Byline에서 안전하게 WebP로 변환된 이미지 자산',
      uploadDefaultTitle: '업로드 도판',
      slashMenuAria: '인터랙티브 내러티브 블록 삽입',
      slashMenuHeader: '블록 삽입 · ↑↓ Enter 선택',
      slashBlocks: {
        hero: {
          label: 'Hero 오프닝',
          description: '아이브로우 바, 대형 제목, 부제, 패럴랙스 커버 도판',
          hint: '첫 3초의 시선을 장악하는 도입부에 적합',
          snippet: `:::hero
eyebrow: FEATURE STORY
title: 3초 안에 시선을 사로잡는 핵심 제목을 입력하세요
subtitle: 이야기의 결을 단 한 문장으로 또렷하게 정리합니다.
meta: 2026.12 · 3 MIN READ
:::`,
        },
        'sticky-split': {
          label: 'StickySplit 고정 분할',
          description: '한쪽 비주얼을 고정하고 스크롤에 맞춰 전환 (=== 구분)',
          hint: '제품 해부와 단계별 서사에 적합',
          snippet: `:::sticky-split
layout: media-left
===
media: /demo/swiss-step-1.webp
tag: STEP 01 · 핵심 관찰
title: 첫 번째 내러티브 비트
독자가 이 문단에 도달하면 고정된 도판이 매끄럽게 크로스페이드됩니다.
===
media: /demo/swiss-step-2.webp
tag: STEP 02 · 결정적 전환
title: 두 번째 내러티브 비트
각 단계는 === 로 구분하며, 모바일에서는 자연스러운 세로 카드로 전환됩니다.
:::`,
        },
        'metric-strip': {
          label: 'MetricStrip 지표 스트립',
          description: '뷰포트 진입 시 스프링 곡선으로 상승하는 핵심 수치',
          hint: '성장 회고와 성과 입증에 적합',
          snippet: `:::metric-strip
- value: 12,800 | label: 자연 유입 독자 수 | delta: +240% MoM
- value: 4.8x | label: 소셜 카드 클릭률 | delta: 기존 문서 대비
- value: 60fps | label: 합성 레이어 모션 | delta: 리플로우 제로
:::`,
        },
        'compare-slider': {
          label: 'CompareSlider 전후 비교',
          description: '드래그·터치·방향키를 지원하는 고감도 비교 슬라이더',
          hint: '개편 전후 UI와 시각 밀도 비교에 적합',
          snippet: `:::compare-slider
before: /demo/compare-before-saas.webp | Before · 복잡한 기존 화면
after: /demo/compare-after-editorial.webp | After · 정제된 매거진 레이아웃
caption: 핸들을 좌우로 움직여 시각적 밀도와 여백의 차이를 직접 확인하세요
initial: 50
:::`,
        },
        'bento-showcase': {
          label: 'BentoShowcase 갤러리',
          description: '비대칭 매거진 그리드 및 깜빡임 없는 라이트박스',
          hint: '포트폴리오 디테일과 도판 큐레이션에 적합',
          snippet: `:::bento-showcase
caption: 카드를 클릭하면 라이트박스에서 원본 비율로 감상할 수 있습니다
- media: /demo/bento-type-scale.webp | title: 디자인 디테일 I | span: wide | caption: 타이포그래피 위계와 여백 비율에 대한 기록
- media: /demo/bento-motion-curve.webp | title: 디자인 디테일 II | span: normal | caption: 60fps 물리 감쇠 곡선 설계
:::`,
        },
        'pull-quote': {
          label: 'PullQuote 인용구',
          description: '긴 글의 호흡을 환기하는 고대비 인용 블록',
          hint: '핵심 통찰을 강조하는 리듬 전환에 적합',
          snippet: `:::pull-quote
quote: 좋은 타이포그래피는 장식이 아니라 독자가 숨을 고르는 리듬을 설계하는 일이다.
author: 저자 이름
role: 직함 / 출처
:::`,
        },
        'chapter-break': {
          label: 'ChapterBreak 챕터 구분',
          description: '자동 번호, 1px 구분선, 부제가 포함된 챕터 전환',
          hint: '긴 서사의 장 전환과 호흡 조절에 적합',
          snippet: `:::chapter-break
title: 새로운 챕터 제목
subtitle: 다음 서사의 전환점을 간결하게 예고합니다
:::`,
        },
        spotlight: {
          label: 'AnnotatedSpotlight 핫스팟 주석',
          description: '이미지 위 번호 핀을 클릭·호버해 정교한 주석 카드를 펼칩니다',
          hint: '제품 화면 해부, 아키텍처 도식, 사진 해설에 적합',
          snippet: `:::spotlight
eyebrow: VISUAL ANATOMY
title: 번호 핀을 눌러 화면의 세부 설계를 확인하세요
media: /demo/bento-type-scale.webp
caption: 핀을 클릭하거나 ← / → 키로 주석 포인트를 전환할 수 있습니다
- x: 26 | y: 34 | label: 01 | title: 타이포그래피 비율 | body: 1.25 Major Third 스케일로 불필요한 테두리 없이 명확한 위계를 세웁니다.
- x: 64 | y: 58 | label: 02 | title: 절제된 여백 밀도 | body: 시선의 휴식 공간을 확보해 핵심 시각 증거가 또렷하게 남도록 설계합니다.
:::`,
        },
        timeline: {
          label: 'InteractiveTimeline 진화 타임라인',
          description: '동적 진행선과 함께 날짜·핵심 결론·도판을 매끄럽게 전환합니다',
          hint: '공개 빌드 일지, 제품 마일스톤, 커리어 연대기에 적합',
          snippet: `:::timeline
eyebrow: MILESTONES
title: 주요 마일스톤으로 돌아보는 전개
===
date: DAY 01
title: 첫 화면을 인터랙티브 매거진으로 전환
metric: 초기 독자 120명
media: /demo/swiss-step-1.webp
가입 장벽을 없애고 방문 1초 만에 작품과 호흡하는 구조를 완성했습니다.
===
date: DAY 15
title: 인터랙티브 블록 및 오프라인 HTML 내보내기 출시
metric: 체류 3분 10초
media: /demo/swiss-step-2.webp
자연 공유율이 4.6배 상승하며 독자가 곧 다음 창작자가 되는 선순환이 열렸습니다.
:::`,
        },
        'switch-deck': {
          label: 'EditorialSwitch 다중 관점 카드',
          description: '물리 슬라이딩 캡슐 탭으로 여러 관점과 핵심 지표를 비교합니다',
          hint: '설계 철학·구현·성과 비교와 단계별 회고에 적합',
          snippet: `:::switch-deck
eyebrow: PERSPECTIVES
title: 하나의 리디자인을 세 가지 관점으로 해부
===
label: 설계 철학
title: 카드 상자 대신 서체 위계와 여백으로 정리
metric: -70%
metricLabel: 시각적 장식 요소 절감
media: /demo/gallery-after-calm.webp
글자 크기와 행간 질서가 정확하면 인터페이스는 조용히 뒤로 물러납니다.
===
label: 엔지니어링
title: 컨테이너 쿼리와 순수 GPU 합성 모션
metric: 60fps
metricLabel: 고정 프레임 예산
media: /demo/bento-motion-curve.webp
transform과 opacity만 구동해 375px 모바일과 데스크톱 모두 흔들림 없이 매끄럽습니다.
:::`,
        },
      },
    },
    publish: {
      publishBtn: '게시하기',
      updateBtn: '게시 페이지 업데이트',
      publishing: '게시 중…',
      copyLink: '링크 복사',
      copied: '복사됨',
      openStory: '공개 페이지 열기',
      shareOnX: 'X에 공유',
      ogPreviewLabel: '1200×630 소셜 커버 미리보기',
    },
    glide: {
      start: '자동 크루즈',
      pause: '일시정지',
      resume: '재개',
      exit: '종료',
      speed: '배속',
      hint: 'Space 일시정지 · 스크롤 시 즉시 수동 전환',
    },
    exporter: {
      exportBtn: 'HTML 내보내기',
      exporting: '내보내는 중…',
      exportFailed: 'HTML 내보내기에 실패했습니다.',
    },
    ai: {
      openBtn: '편집장 AI',
      paletteKicker: 'EDITORIAL DESK · ⌘K',
      modalTitle: '흩어진 메모를 실시간 매거진 스토리로 편성',
      modalSubtitle: '10종 인터랙티브 블록을 60fps로 스트리밍 생성합니다. 미리 확인 후 채택하거나 즉시 복원하세요.',
      providerLabel: '허용된 공식 제공자',
      apiKeyLabel: '개인 API Key',
      apiKeyPlaceholder: 'sk-… (브라우저 로컬 전용, DB 저장 안 함)',
      serverKeyReadyNote: '서버 편집장 엔진이 준비되었습니다. 바로 생성할 수 있습니다.',
      byokToggleLabel: '개인 API Key 설정 (BYOK)',
      byokLocalNotice: '키는 현재 브라우저에만 보관되며 허용된 공식 엔드포인트로 직접 전송됩니다.',
      optionalNotice:
        '완전 선택 기능입니다. AI 키 없이도 비트 모드에서 10종 블록을 모두 자유롭게 편집할 수 있습니다.',
      genreLabel: '서사 포맷',
      genres: {
        'build-in-public': '공개 빌드 일지',
        feature: '심층 특집 Feature',
        keynote: '제품 발표 Keynote',
        'case-study': '포트폴리오 케이스',
      },
      toneLabel: '문체 톤',
      tones: {
        calm: '절제된 에디토리얼',
        sharp: '날카로운 논점',
        warm: '온기 있는 서사',
      },
      targetLocaleLabel: '출력 언어',
      thinkingLabel: '심층 구성 사고',
      thinkingHint: '서사 골격을 먼저 설계한 뒤 스트리밍 작성',
      notesLabel: '원본 메모, 음성 받아쓰기 또는 개요를 붙여 넣으세요',
      notesPlaceholder: '예: 출시 30일 회고, 핵심 마일스톤, 지표 변화와 설계 통찰…',
      submitBtn: '스트리밍 편성',
      composingBtn: '편성 중…',
      cancelBtn: '닫기',
      stopBtn: '중지',
      streamingStatus: '내러티브 비트를 편성하는 중…',
      thinkingStatus: '편집장이 구성을 설계 중',
      thinkingDoneLabel: '구성 사고 기록',
      missingKeyFriendly:
        'API 키가 설정되지 않았습니다. 위의 "개인 API Key 설정"을 펼쳐 DeepSeek / OpenAI / OpenRouter 키를 입력하거나 서버에 BYLINE_AI_API_KEY를 설정하세요. AI 없이도 비트 모드에서 바로 창작할 수 있습니다.',
      emptyNotesError: '먼저 변환할 메모를 입력해 주세요.',
      rateLimitedError: '분당 AI 요청 한도에 도달했습니다. 잠시 후 다시 시도하거나 개인 API 키를 입력해 주세요.',
      requestFailed: '스트리밍 편성을 완료하지 못했습니다. 키를 확인하고 다시 시도해 주세요.',
      blockBar: {
        label: '블록 편집장',
        polish: '매거진 문체 다듬기',
        condense: '30% 압축',
        upgrade: '인터랙티브 승격',
        translate: '4개국어 번역',
        customPlaceholder: '한 줄 미세 조정 (예: "첫 문장을 질문으로")…',
        customRun: '적용',
        upgradeTargets: {
          'sticky-split': '스티키 분할',
          'metric-strip': '지표 스트립',
          spotlight: '핫스팟 주석',
          timeline: '진화 타임라인',
          'switch-deck': '다중 관점 카드',
          'pull-quote': '인용구',
        },
      },
      reviewDock: {
        readyLabel: '편성 완료 · 원본 초안 보존됨',
        accept: '채택',
        refine: '추가 미세 조정',
        revert: '원본 복원',
        refinePlaceholder: '추가 요청 (예: "2장을 더 간결하게")',
        refineSubmit: '스트리밍 다듬기',
      },
    },
    agentConnect: {
      openBtn: 'MCP / API',
      kicker: 'AGENT CONNECT · LOCAL AI & OPENAPI',
      title: '로컬 AI 에이전트 연결',
      subtitle:
        '내 컴퓨터의 AI(Antigravity, Claude Code, Codex, Cursor 등)가 10종 블록 규격을 읽고 Nano Banana 3로 맞춤 이미지를 생성해 스튜디오 초안으로 바로 전달합니다.',
      tabMcp: 'MCP 설정',
      tabApi: 'HTTP OpenAPI',
      tabPrompt: '제작 프롬프트',
      mcpIntro:
        '먼저 의존성 없는 stdio MCP 스크립트를 다운로드한 뒤 로컬 AI 클라이언트에 등록하세요. 내 컴퓨터에서 실행되므로 로컬 생성 이미지를 안전하게 현재 Byline 서버로 업로드할 수 있습니다.',
      downloadMcpBtn: 'MCP 스크립트 다운로드 (byline-mcp-server.mjs)',
      mcpConfigLabel: 'MCP 클라이언트 설정 JSON',
      mcpCliLabel: 'Claude Code 등록 명령어',
      mcpToolsTitle: '제공되는 6개 핵심 MCP 도구',
      apiIntro:
        'MCP가 없는 스크립트나 에이전트도 표준 HTTP OpenAPI로 규격 조회, 이미지 업로드(Base64/Multipart/정적 SVG), DSL 검증 및 스튜디오 초안 생성이 가능합니다.',
      apiEndpointsLabel: '핵심 엔드포인트',
      apiCurlLabel: 'cURL 빠른 호출 예시',
      promptIntro:
        'MCP 연결 후 아래 프롬프트를 로컬 AI에 전달하면 맞춤 삽화 생성부터 10종 블록 편집 및 스튜디오 열기까지 한 번에 완료됩니다.',
      promptLabel: '로컬 AI용 표준 제작 프롬프트',
      copyBtn: '복사',
      copiedBtn: '복사됨',
      securityNote:
        '로컬 환경에서는 별도 키 없이 바로 동작합니다. 공개 VPS 배포 시 서버에 BYLINE_AGENT_API_KEY를 설정하고 클라이언트 환경 변수에도 동일한 키를 지정하세요.',
      closeBtn: '닫기',
    },
  },
};

export function getDictionary(locale: Locale): UiDictionary {
  return UI_DICTIONARIES[locale] ?? UI_DICTIONARIES.zh;
}
