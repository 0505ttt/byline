import type { Locale } from '@/core/i18n';

export const BUILD_IN_PUBLIC_DSL_BY_LOCALE: Record<Locale, string> = {
  zh: `---
title: 为什么我一个人做了 Byline：公开建造日志
subtitle: 不堆发光仪表盘，也不强迫读者读灰白文档——我如何把互动杂志的阅读节奏浓缩成一套零代码网页故事引擎
theme: swiss
author: 独立开发者手记 · Byline
meta: 2026.12 · 4 MIN READ
coverImage: /demo/swiss-cover.webp
---

:::hero
eyebrow: BUILD IN PUBLIC · ISSUE 01
title: 为什么我一个人做了 Byline：公开建造日志
subtitle: 当大多数工具都在做千篇一律的控制台与文档模板时，我想把产品展示、个人作品集和项目复盘，做成能随滚轮呼吸的互动杂志。
meta: 2026.12 · 独立开发手记 · 4 MIN READ
media: /demo/swiss-cover.webp
caption: 图 01 — 瑞士网格与叙事节拍：把零散图文编排成带呼吸感、吸顶分栏与可交互对比的独立网页故事
:::

每次用心做完一个项目，最让我头疼的往往不是写代码，而是**怎么把它体面地讲出来**。直接贴一个灰白文档链接到社交平台，信息流里一眼划过去毫无舞台感；为了写一篇项目复盘专门手写一套定制网页，成本又实在太高。

动手做 **Byline** 的第一天，我给自己定下一条很简单的原则：**Give your work a stage, not a doc.** 不靠臃肿的建站拖拽，也不需要写前端代码，只要按叙事节拍填好文字和配图，就能拥有互动特稿级的网页舞台。

:::metric-strip
- value: 10 | label: 内置互动叙事积木 | delta: 可视化与源码双向无损
- value: 4 套 | label: 高定杂志视觉母版 | delta: 瑞士网格至暗场发布会
- value: 100% | label: 单文件离线 HTML 导出 | delta: 双击即开 · 零后端依赖
:::

:::chapter-break
number: 01
title: 砍掉登录墙，让页面自己说话
subtitle: 从个人痛点出发，我做出的三个核心取舍
:::

:::sticky-split
layout: media-left
===
media: /demo/swiss-step-1.webp
tag: STEP 01 · 起念
title: 静态文档缺少“情绪节拍”
Notion 很适合平时自己记笔记、整理资料，但当你把链接公开分享出去时，平铺直叙的灰白列表很难在最初的 3 秒内抓住读者的注意力。我希望作品本身一打开就有完整的视觉秩序。
===
media: /demo/swiss-step-2.webp
tag: STEP 02 · 解法
title: 吸顶分栏让画面与文字同屏对话
我把最耐看的杂志特稿版式拆成了可自由组合的积木：左侧视觉图版按 1px 瑞士网格吸顶固定，右侧段落随滚轮推进，所有过渡严格锁在 GPU transform 与 opacity 合成层，375px 手机屏幕也能自动重排。
===
media: /demo/swiss-step-3.webp
tag: STEP 03 · 开放
title: 不绑架你的数据，也不绑架你的工具
没有登录墙，打开浏览器就能直接开写并生成带 1200×630 杂志封面的短链；你还可以把电脑上的本地 AI（MCP / OpenAPI）接进来生图排版，或者把成品导出成单个离线 HTML 文件自己带走。
:::

:::chapter-break
number: 02
title: 信息减法：亲手拖动感受差异
subtitle: 拖动下方拉杆，直观对比“堆砌卡片的模板页”与“克制排印的叙事页”
:::

:::compare-slider
before: /demo/compare-before-saas.webp | Before · 堆满指标卡与荧光按钮的传统模板
after: /demo/compare-after-editorial.webp | After · 瑞士网格与呼吸留白的杂志级叙事
caption: 拖动中间滑块或使用键盘左右方向键（← / →），对比两种页面的视觉噪音与阅读重心
initial: 48
:::

:::pull-quote
quote: 网格系统不是束缚创造力的牢笼，而是替读者安排呼吸、停顿与信任半径的隐形骨架。
author: Josef Müller-Brockmann
role: 《Grid Systems in Graphic Design》致敬笔记
:::

:::timeline
eyebrow: BUILD CHRONICLE
title: 从第一个原型到完整引擎的三个阶段
===
date: STAGE 01
title: 搭起可视化与源码双模内核
metric: 10 类互动积木
media: /demo/swiss-step-1.webp
默认用直观的节拍卡片（Beats）点哪改哪，切到源码模式又是干净可读的纯文本语法，双向无损实时同步。
===
date: STAGE 02
title: 调校四套母版与四语种排印
metric: 60fps 合成层
media: /demo/swiss-step-2.webp
砍掉廉价的紫蓝霓虹渐变与阴影套娃，针对中、英、日、韩分别调校断行规则与 1200×630 离线封面渲染。
===
date: STAGE 03
title: 打通单文件离线导出与本机 AI 协同
metric: MCP + OpenAPI
media: /demo/swiss-step-3.webp
每一篇故事既能一键发布为可复用的公开短链，也能接入本地 AI 协同生图排版，或连同配图编译成独立 HTML 永久留存。
:::

:::spotlight
eyebrow: GRID ANATOMY
title: 瑞士网格排印的三个微米级锚点
media: /demo/bento-type-scale.webp
caption: 悬停、点击画面编号锚点（或按 ← / → 键）查看局部排印拆解
- x: 24 | y: 30 | label: 01 | title: 1.25 Major Third 字阶 | body: 主标题、章节名与正文严格按 1.25 比例递增，不靠阴影盒子就能建立一眼清晰的秩序。
- x: 56 | y: 52 | label: 02 | title: 1px 显式瑞士栏线 | body: 用极细单像素网格线替代厚重圆角卡片，在纯白画布上维持高信息密度与呼吸感。
- x: 78 | y: 74 | label: 03 | title: 单一国际橙强调色 | body: 全页仅在进度条、关键数据与行动焦点使用 #FF3B00，杜绝视觉噪音分散阅读重心。
:::

:::chapter-break
number: 03
title: 60fps 与零外网依赖的工程洁癖
subtitle: 点击任意工程切片，可在无闪烁灯箱中查看高清原图
:::

:::bento-showcase
caption: 点击任意卡片进入全屏灯箱（支持 Esc 关闭与左右方向键切换）
- media: /demo/bento-type-scale.webp | title: 跨端离线字阶标尺 | span: wide | caption: 1.25 Major Third 字阶比例，西文经典排印与中日韩字重精准配对，彻底告别外网字体超时闪烁
- media: /demo/bento-motion-curve.webp | title: 60fps 弹簧合成层 | span: normal | caption: 所有滚动联动严守 transform / opacity / clip-path，零重排抖动并完整尊重 prefers-reduced-motion
- media: /demo/bento-og-card.webp | title: 杂志封面级动态 OG | span: normal | caption: 64px 安全边距与 1px 眉栏底线，分享到社交平台自动呈现高辨识度 1200×630 封面卡片
:::

如果你也在做独立项目、整理复盘，或者想把自己的作品讲得更有分量——点击底部悬浮栏的 **「以此骨架创作」**，免登录就可以直接换成你自己的故事。
`,

  en: `---
title: Why I Built Byline Solo: A Build-in-Public Chronicle
subtitle: No glowing SaaS dashboards, no flat gray docs—how I distilled interactive magazine pacing into a zero-code web story engine
theme: swiss
author: Solo Maker Notes · Byline
meta: DEC 2026 · 4 MIN READ
coverImage: /demo/swiss-cover.webp
---

:::hero
eyebrow: BUILD IN PUBLIC · ISSUE 01
title: Why I Built Byline Solo: A Build-in-Public Chronicle
subtitle: When almost every tool looks like another crowded control panel, I wanted a calmer way to give independent launches, portfolios, and build logs the stage of a living magazine.
meta: DEC 2026 · SOLO BUILD NOTES · 4 MIN READ
media: /demo/swiss-cover.webp
caption: Fig. 01 — Swiss grids and narrative pacing: turning plain notes and plates into a responsive, interactive editorial story
:::

Whenever I finish building something I care about, the hardest part is rarely the code—it is **presenting the work with the weight it deserves**. Dropping a plain wiki link into a social feed feels flat, yet hand-coding a bespoke web page for every single write-up takes far too long.

On Day 1 of building **Byline**, I wrote down one straightforward rule: **Give your work a stage, not a doc.** No bloated site-builder chrome and no frontend boilerplate—just write in clear beats, drop in your visuals, and publish a story that breathes with the scroll.

:::metric-strip
- value: 10 | label: Interactive narrative blocks | delta: Lossless Beats & DSL sync
- value: 4 | label: Curated editorial themes | delta: Swiss grid to dark keynote
- value: 100% | label: Offline single-file HTML | delta: Opens locally · zero backend
:::

:::chapter-break
number: 01
title: Drop the Login Wall, Let the Page Speak
subtitle: Three practical decisions behind a solo-built storytelling studio
:::

:::sticky-split
layout: media-left
===
media: /demo/swiss-step-1.webp
tag: STEP 01 · THE ITCH
title: Static docs have no emotional tempo
Note tools like Notion are great for private archives, yet the moment you share a plain document publicly, a wall of identical text blocks struggles to hold attention past the first three seconds.
===
media: /demo/swiss-step-2.webp
tag: STEP 02 · THE ENGINE
title: Pinned visuals put craft and narrative in dialogue
I broke classic editorial spreads into reusable interactive blocks: a visual anchor stays pinned on a 1px Swiss grid while prose beats advance smoothly on GPU transform and opacity layers, adapting cleanly to 375px mobile viewports.
===
media: /demo/swiss-step-3.webp
tag: STEP 03 · OPEN WORKFLOW
title: Own your drafts, connect your own tools
Start editing immediately without creating an account, publish a clean short link with a dynamic 1200×630 cover, plug in your own local AI via MCP or OpenAPI, or export a standalone offline HTML file to keep forever.
:::

:::chapter-break
number: 02
title: Subtract the Noise, Feel the Difference
subtitle: Drag the scrubber below to compare a cluttered template against quiet editorial clarity
:::

:::compare-slider
before: /demo/compare-before-saas.webp | Before · Cluttered card-wall SaaS template
after: /demo/compare-after-editorial.webp | After · Restrained Swiss editorial spread
caption: Drag the center handle or press Left / Right arrow keys to compare visual density and focus
initial: 48
:::

:::pull-quote
quote: A grid system is never a cage for imagination; it is the quiet architecture that grants a reader room to breathe and trust.
author: Josef Müller-Brockmann
role: Tribute note on Grid Systems in Graphic Design
:::

:::timeline
eyebrow: BUILD CHRONICLE
title: Three Stages From First Prototype to Studio Engine
===
date: STAGE 01
title: Built a lossless visual-and-text narrative core
metric: 10 story blocks
media: /demo/swiss-step-1.webp
Edit visually in clean Beats cards by default, or switch to readable plain-text DSL whenever you want exact structural control.
===
date: STAGE 02
title: Tuned four magazine themes and four-script typography
metric: 60fps compositor
media: /demo/swiss-step-2.webp
Eliminated neon gradients and nested card shadows, adding native CJK line-breaking rules and offline 1200×630 social cover rendering.
===
date: STAGE 03
title: Connected air-gapped HTML export and local AI MCP
metric: MCP + OpenAPI
media: /demo/swiss-step-3.webp
Every story can be published to a remixable short link, co-authored with local AI image and writing tools, or compiled into one self-contained HTML file.
:::

:::spotlight
eyebrow: GRID ANATOMY
title: Three Architectural Anchors Behind the Swiss Theme
media: /demo/bento-type-scale.webp
caption: Hover, click any numbered pin, or press ← / → to inspect each typographic decision
- x: 24 | y: 30 | label: 01 | title: 1.25 Major Third Scale | body: Display, chapter, and body sizes climb on a strict harmonic ratio so hierarchy reads effortlessly without card borders.
- x: 56 | y: 52 | label: 02 | title: 1px Archival Hairlines | body: Explicit single-pixel rules keep high technical density legible while preserving generous breathing room.
- x: 78 | y: 74 | label: 03 | title: Singular Signal Accent | body: International orange (#FF3B00) is reserved strictly for progress, key deltas, and interactive focal points.
:::

:::chapter-break
number: 03
title: 60fps Craft With Zero Fragile Dependencies
subtitle: Click any editorial plate below to inspect full resolution in the lightbox
:::

:::bento-showcase
caption: Click any plate to open the flicker-free lightbox (Esc to close, arrow keys to browse)
- media: /demo/bento-type-scale.webp | title: Offline Type Scale | span: wide | caption: A 1.25 Major Third hierarchy pairing classic Western typography with native East Asian weights and zero CDN stalls
- media: /demo/bento-motion-curve.webp | title: 60fps Spring Compositor | span: normal | caption: Strictly transform, opacity, and clip-path—zero scroll layout thrashing and full prefers-reduced-motion respect
- media: /demo/bento-og-card.webp | title: Magazine Cover OG Cards | span: normal | caption: 64px archival margins and hairline mastheads rendered cleanly at 1200×630 for social timelines
:::

If you are shipping an independent project or writing a thoughtful retrospective, click **Remix Structure** in the floating dock below—you can swap in your own story right away without signing up.
`,

  ja: `---
title: なぜ一人で Byline を作ったのか：個人開発の公開ビルド日誌
subtitle: 過剰なダッシュボードも退屈な文書も手放し、インタラクティブ雑誌の読後感をノーコードの物語エンジンに凝縮した記録
theme: swiss
author: 個人開発ノート · Byline
meta: 2026.12 · 読了目安 4分
coverImage: /demo/swiss-cover.webp
---

:::hero
eyebrow: BUILD IN PUBLIC · ISSUE 01
title: なぜ一人で Byline を作ったのか：個人開発の公開ビルド日誌
subtitle: 似通った管理画面風ページが並ぶ中で、プロダクト紹介やポートフォリオ、開発記録をスクロールで呼吸する一冊の特集誌にしたくて作り始めました。
meta: 2026.12 · 個人開発ログ · 4 MIN READ
media: /demo/swiss-cover.webp
caption: 図 01 — スイスグリッドと語りの緩急：文章と図版を、余白とインタラクションを備えたWebストーリーへ仕立てる
:::

力を注いで作ったプロダクトを公開するとき、いちばん悩むのはコードそのものより**「どうすれば誠実に、印象深く届けられるか」**でした。共有ドキュメントのURLだけではタイムラインで埋もれてしまい、かといって記事ごとに専用ページを手組みするのは重すぎます。

**Byline** を書き始めた日に決めた軸は一つだけです。**Give your work a stage, not a doc.** 複雑なWeb制作ツールを覚える必要はなく、文章と図版をリズムに沿って並べるだけで特集誌のような舞台を立ち上げられること。

:::metric-strip
- value: 10 | label: 搭載インタラクティブブロック | delta: ビジュアル＆DSL双方向同期
- value: 4 種 | label: 雑誌クオリティのテーマ | delta: スイスグリッドから暗場キーノートまで
- value: 100% | label: 単一HTMLオフライン書き出し | delta: サーバー不要でそのまま開ける
:::

:::chapter-break
number: 01
title: ログイン壁を外し、ページそのものに語らせる
subtitle: 個人開発の現場から導き出した3つの設計判断
:::

:::sticky-split
layout: media-left
===
media: /demo/swiss-step-1.webp
tag: STEP 01 · きっかけ
title: 静的なドキュメントには「緩急」がない
Notion は日々のメモや整理には最高ですが、そのまま外へ発信すると画一的な白黒レイアウトになってしまい、最初の3秒で作品の熱量や秩序を伝えるのが難しいと感じていました。
===
media: /demo/swiss-step-2.webp
tag: STEP 02 · 解法
title: 固定図版と文章が同じ視界で対話する
特集記事の美しい構成を10個のブロックに分解しました。1pxのスイスグリッドに図版を固定し、スクロールに合わせてGPU合成レイヤーのみで滑らかに切り替え、375pxのスマホ画面にも自然に最適化します。
===
media: /demo/swiss-step-3.webp
tag: STEP 03 · 開放性
title: データも制作ツールも囲い込まない
登録不要ですぐ編集・公開でき、1200×630の表紙OG画像を自動生成します。手元のローカルAI（MCP / OpenAPI）を繋いで図版生成から流し込むことも、単一HTMLとして丸ごと保存することも可能です。
:::

:::chapter-break
number: 02
title: 情報を引くことで立ち上がる静けさ
subtitle: スライダーを左右に動かし、過密なテンプレートと編集設計の差を体感してください
:::

:::compare-slider
before: /demo/compare-before-saas.webp | Before · 要素を詰め込んだ従来テンプレート
after: /demo/compare-after-editorial.webp | After · 余白と秩序を備えたスイス誌面設計
caption: ハンドルをドラッグするか矢印キー（← / →）で、視覚ノイズと読解負荷の違いを比較できます
initial: 48
:::

:::pull-quote
quote: グリッドは創造性を縛る檻ではない。読者に呼吸の間合いと揺るぎない秩序を届けるための静かな骨格である。
author: Josef Müller-Brockmann
role: 『Grid Systems in Graphic Design』へのオマージュ
:::

:::timeline
eyebrow: BUILD CHRONICLE
title: 最初の試作から完成に至る3つのステップ
===
date: STAGE 01
title: ビジュアルとテキスト記法の双方向コアを構築
metric: 10 種のブロック
media: /demo/swiss-step-1.webp
普段は直感的なカード（Beats）で迷わず編集でき、細部を詰めたいときはプレーンテキストDSLへいつでも劣化なく切り替えられます。
===
date: STAGE 02
title: 4テーマと日中韓英のタイポグラフィを調整
metric: 60fps 合成設計
media: /demo/swiss-step-2.webp
派手な蛍光グラデーションや過剰な影を排し、禁則処理やオフラインOGフォントを含めて4言語の組版を整えました。
===
date: STAGE 03
title: 単一HTML書き出しとローカルAI連携を開放
metric: MCP + OpenAPI
media: /demo/swiss-step-3.webp
公開リンクの共有だけでなく、手元のAIエージェントとの協働や、画像込みの完全オフラインHTMLアーカイブに対応しました。
:::

:::spotlight
eyebrow: GRID ANATOMY
title: スイスグリッドを支える3つの組版アンカー
media: /demo/bento-type-scale.webp
caption: 図版上の番号ピンをクリック、または ← / → キーで各ディテールを確認できます
- x: 24 | y: 30 | label: 01 | title: 1.25倍の調和スケール | body: 大見出し・章見出し・本文を精密な比率で設計し、過剰な枠線なしで視線秩序を保ちます。
- x: 56 | y: 52 | label: 02 | title: 1pxの明示的グリッド罫線 | body: 厚みのある影付きボックスを排し、細い単一罫線で技術記事の明快さと余白を両立します。
- x: 78 | y: 74 | label: 03 | title: 単一アクセントの節度 | body: インターナショナルオレンジは進捗バーと重要指標のみに絞り、読解の集中を妨げません。
:::

:::chapter-break
number: 03
title: 60fpsと外部依存ゼロを貫く設計美学
subtitle: 各図版をクリックすると、ちらつきのないライトボックスで細部を確認できます
:::

:::bento-showcase
caption: カードをクリックして拡大表示（Escで閉じる・左右キーで切替）
- media: /demo/bento-type-scale.webp | title: オフライン対応タイポグラフィ | span: wide | caption: 1.25倍の書体スケールに欧文と日本語明朝・ゴシックを最適配分。外部フォント遅延による崩れを根絶
- media: /demo/bento-motion-curve.webp | title: 60fps スプリング合成 | span: normal | caption: transform / opacity / clip-path のみに限定し、prefers-reduced-motion にも完全準拠
- media: /demo/bento-og-card.webp | title: 雑誌表紙クオリティのOG画像 | span: normal | caption: 四辺64pxの余白と1px罫線で仕立てた1200×630カバーを自動生成
:::

ご自身のプロダクト発表や開発記録を、記憶に残る一冊の特集へと仕立ててみませんか。下部のフローティングバーから **「この構成で作成」** を押せば、ログイン不要ですぐに編集を始められます。
`,

  ko: `---
title: 왜 혼자서 Byline을 만들었는가: 1인 개발 공개 빌드 일지
subtitle: 요란한 대시보드도 평면적인 문서도 내려놓고, 인터랙티브 매거진의 호흡을 노코드 웹 스토리 엔진에 담아낸 기록
theme: swiss
author: 1인 개발 노트 · Byline
meta: 2026.12 · 읽기 약 4분
coverImage: /demo/swiss-cover.webp
---

:::hero
eyebrow: BUILD IN PUBLIC · ISSUE 01
title: 왜 혼자서 Byline을 만들었는가: 1인 개발 공개 빌드 일지
subtitle: 천편일률적인 콘솔형 템플릿 사이에서, 내 프로젝트와 포트폴리오, 회고록을 스크롤에 따라 숨 쉬는 매거진으로 전하고 싶어 직접 만들었습니다.
meta: 2026.12 · 1인 개발 기록 · 4 MIN READ
media: /demo/swiss-cover.webp
caption: 도판 01 — 스위스 그리드와 서사의 박자: 글과 이미지를 여백과 인터랙션이 살아 있는 웹 스토리로 엮다
:::

정성껏 만든 프로젝트를 세상에 꺼내 놓을 때마다 가장 막막했던 건 코드보다 **어떻게 제대로 보여줄 것인가**였습니다. 회색 문서 링크 하나만 던져두면 타임라인에서 금세 묻혀 버리고, 글 하나를 위해 매번 전용 웹페이지를 코딩하는 건 너무 무거웠습니다.

**Byline**을 만들기 시작한 첫날, 스스로에게 단 하나의 기준을 세웠습니다. **Give your work a stage, not a doc.** 복잡한 웹사이트 빌더 없이도 글과 이미지만 차분히 채우면 특집 매거진 같은 무대가 완성되는 도구입니다.

:::metric-strip
- value: 10 | label: 내장 인터랙티브 블록 | delta: 비주얼 카드·DSL 무손실 동기화
- value: 4 종 | label: 매거진 비주얼 테마 | delta: 스위스 그리드부터 다크 키노트까지
- value: 100% | label: 단일 파일 오프라인 HTML | delta: 서버 없이 더블클릭으로 열람
:::

:::chapter-break
number: 01
title: 로그인 장벽을 걷어내고 페이지가 말하게 하라
subtitle: 1인 개발자의 실제 불편에서 출발한 세 가지 설계 원칙
:::

:::sticky-split
layout: media-left
===
media: /demo/swiss-step-1.webp
tag: STEP 01 · 출발점
title: 정적인 문서에는 ‘감정의 박자’가 없다
Notion은 혼자 메모하고 아카이브하기에는 훌륭하지만, 외부로 공유하는 순간 똑같은 단색 문서 레이아웃에 갇혀 첫 3초 안에 시선과 신뢰를 붙잡기가 어렵다고 느꼈습니다.
===
media: /demo/swiss-step-2.webp
tag: STEP 02 · 해법
title: 고정된 도판과 서사가 한 화면에서 호흡하다
가장 읽기 좋은 특집 매거진 구성을 10개의 블록으로 나누었습니다. 1px 스위스 그리드 위에 도판을 고정하고 GPU transform·opacity 레이어만으로 부드럽게 전환하며, 375px 모바일 화면에도 자연스럽게 대응합니다.
===
media: /demo/swiss-step-3.webp
tag: STEP 03 · 개방성
title: 데이터도 작업 도구도 가두지 않는다
회원가입 없이 바로 쓰고 1200×630 표지 카드가 달린 단축 링크를 발행할 수 있습니다. 내 컴퓨터의 로컬 AI(MCP / OpenAPI)를 연결해 맞춤 삽화와 초안을 바로 넘기거나, 단일 HTML로 영구 소장할 수도 있습니다.
:::

:::chapter-break
number: 02
title: 덜어낼수록 선명해지는 설득력
subtitle: 아래 슬라이더를 직접 움직여 과밀한 템플릿과 절제된 매거진의 차이를 확인하세요
:::

:::compare-slider
before: /demo/compare-before-saas.webp | Before · 카드와 버튼이 넘치는 기존 템플릿
after: /demo/compare-after-editorial.webp | After · 스위스 그리드와 여백 중심의 매거진
caption: 가운데 핸들을 드래그하거나 방향키(← / →)를 눌러 시각적 소음과 시선 집중도의 차이를 비교하세요
initial: 48
:::

:::pull-quote
quote: 그리드 시스템은 상상력을 가두는 틀이 아니라, 독자에게 숨 고를 여백과 단단한 신뢰를 건네는 보이지 않는 건축이다.
author: Josef Müller-Brockmann
role: 《Grid Systems in Graphic Design》 헌정 노트
:::

:::timeline
eyebrow: BUILD CHRONICLE
title: 첫 프로토타입에서 완성까지 세 단계의 구축 과정
===
date: STAGE 01
title: 비주얼 카드와 텍스트 DSL 양방향 코어 구축
metric: 10종 스토리 블록
media: /demo/swiss-step-1.webp
기본 화면에서는 직관적인 비트 카드(Beats)로 바로 편집하고, 원할 때 언제든 깔끔한 텍스트 DSL로 무손실 전환할 수 있습니다.
===
date: STAGE 02
title: 4종 테마와 한·중·일·영 4개 언어 조판 조율
metric: 60fps 합성 레이어
media: /demo/swiss-step-2.webp
값싼 네온 그라데이션과 과한 그림자를 걷어내고, 한글 keep-all 줄바꿈과 오프라인 1200×630 OG 커버 렌더링을 다듬었습니다.
===
date: STAGE 03
title: 오프라인 HTML 내보내기와 로컬 AI MCP 연결
metric: MCP + OpenAPI
media: /demo/swiss-step-3.webp
모든 이야기는 리믹스 가능한 단축 링크로 발행하거나, 로컬 AI 도구와 협업하거나, 이미지가 내장된 독립 HTML 파일로 저장할 수 있습니다.
:::

:::spotlight
eyebrow: GRID ANATOMY
title: 스위스 그리드를 지탱하는 세 개의 정밀 앵커
media: /demo/bento-type-scale.webp
caption: 도판 위 번호 핀을 클릭하거나 ← / → 키로 세부 타이포그래피 의도를 살펴보세요
- x: 24 | y: 30 | label: 01 | title: 1.25 Major Third 비례 | body: 제목과 본문 크기를 엄격한 조화 비율로 배치해 카드 상자 없이도 단번에 위계가 읽힙니다.
- x: 56 | y: 52 | label: 02 | title: 1px 명시적 헤어라인 | body: 두꺼운 그림자 컨테이너를 덜어내고 얇은 단일 선으로 기술적 밀도와 여백의 균형을 잡습니다.
- x: 78 | y: 74 | label: 03 | title: 단일 인터내셔널 오렌지 | body: 강조색은 독서 진행 바와 핵심 인터랙션 초점에만 절제해 사용해 시각적 잡음을 차단합니다.
:::

:::chapter-break
number: 03
title: 60fps와 외부 의존성 제로를 향한 엔지니어링
subtitle: 아래 도판을 클릭하면 깜빡임 없는 라이트박스에서 원본 디테일을 볼 수 있습니다
:::

:::bento-showcase
caption: 카드를 클릭해 전체 화면 라이트박스 열기 (Esc 닫기 · 방향키 이동)
- media: /demo/bento-type-scale.webp | title: 오프라인 안전 타이포그래피 | span: wide | caption: 1.25 Major Third 스케일과 한글 keep-all 어절 줄바꿈으로 외부 폰트 지연 없이 출판물 수준의 가독성 구현
- media: /demo/bento-motion-curve.webp | title: 60fps 스프링 합성 레이어 | span: normal | caption: transform·opacity·clip-path만 구동해 스크롤 리플로우를 원천 차단하고 prefers-reduced-motion 준수
- media: /demo/bento-og-card.webp | title: 매거진 커버급 동적 OG | span: normal | caption: 사방 64px 안전 여백과 1px 헤어라인으로 소셜 공유 순간부터 압도적인 첫인상 완성
:::

당신의 프로젝트 기록이나 개인 회고도 로그인 없이 바로 무대 위로 올릴 수 있습니다. 하단 플로팅 바의 **‘이 구조로 시작’** 버튼을 눌러 내 이야기로 바꿔 보세요.
`,
};

export const BUILD_IN_PUBLIC_DSL = BUILD_IN_PUBLIC_DSL_BY_LOCALE.zh;
