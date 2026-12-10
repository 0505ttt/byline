import type { Locale } from '@/core/i18n';

export const THREE_SECOND_HOOK_DSL_BY_LOCALE: Record<Locale, string> = {
  zh: `---
title: 为什么 90% 的演示页在 3 秒内就被划走
subtitle: 从读者第一反应出发，拆解发布会舞台与互动特稿背后的视觉光学、叙事张力与 60fps 节奏密码
theme: keynote
author: 设计随笔 · Byline
meta: KEYNOTE ESSAY · 3 MIN READ
coverImage: /demo/keynote-cover.webp
---

:::hero
eyebrow: ATTENTION MECHANICS · KEYNOTE ESSAY
title: 为什么 90% 的演示页在 3 秒内就被划走
subtitle: 信息爆炸时代，读者不是没有耐心——只是大家在 3,000 毫秒内就能嗅出敷衍的模板味。
meta: BYLINE DESIGN ESSAY · 2026.12 · 3 MIN READ
media: /demo/keynote-cover.webp
caption: 图 01 — 黄金 3 秒光学聚焦：在深炭舞台上收敛出一束明确主角，让第一屏自己建立信任感
:::

每天刷信息流时，我都会划过无数产品主页、项目介绍和公开文档。站在普通读者的角度复盘自己的滑屏习惯，会发现一个很真实的规律：**决定“关掉标签页”还是“愿意读完并转发”，往往就发生在第一屏还没停稳的前 3 秒钟。**

:::metric-strip
- value: 3.0s | label: 首屏建立直觉印象的窗口 | delta: 第一眼排版秩序感
- value: 16.6ms | label: 每一帧不可逾越的渲染预算 | delta: 60fps 丝滑底线
- value: 65ch | label: 长文沉浸阅读黄金行宽 | delta: 克制留白消除视觉疲劳
:::

:::chapter-break
number: 01
title: 一屏只讲一个决定性的观点
subtitle: 为什么发布会舞台比十页平铺文档更具说服力
:::

:::sticky-split
layout: media-left
===
media: /demo/keynote-scroll-rhythm.webp
tag: RULE 01 · 光学聚焦
title: 暗场不是为了炫酷，而是为了收束视线
高对比的深炭底色消除了周遭干扰，让超大紧字距标题与关键数字像聚光灯下的主角一样直击重点。
===
media: /demo/bento-motion-curve.webp
tag: RULE 02 · 物理质感
title: 卡顿 100 毫秒，高级感就瞬间崩塌
如果在滚动事件里频繁读取 DOM 尺寸触发重排，掉帧会立刻带来廉价感。只操作 transform、opacity 与 clip-path，才能维持丝绸般的跟手阻尼。
===
media: /demo/swiss-step-3.webp
tag: RULE 03 · 交互证据
title: 让读者亲手“验证”你的论点
比起用一整段形容词自夸“新版更清爽”，把前后对比放进一个可亲手拖动的滑块里，让指尖 2 秒的交互完成说服。
:::

:::compare-slider
before: /demo/compare-before-saas.webp | Before · 失去焦点的信息噪音墙
after: /demo/compare-after-editorial.webp | After · 单一焦点的杂志级呈现
caption: 左右拖动滑块，感受视觉降噪如何瞬间拉升内容的可信度
initial: 50
:::

:::spotlight
eyebrow: STAGE OPTICS
title: 暗场发布会舞台的三处光学聚焦拆解
media: /demo/keynote-scroll-rhythm.webp
caption: 点击编号锚点或使用 ← / → 键查看 3 秒注意力留存机制
- x: 28 | y: 36 | label: 01 | title: 深炭吸光底色 (#09090B) | body: 消除廉价霓虹紫蓝背景，仅以极克制的微琥珀光学层次托举主体文字。
- x: 60 | y: 48 | label: 02 | title: 紧字距大字阶主角 | body: -0.038em 紧凑字距让标题具备硬件发布会级的权威感与第一眼可读性。
- x: 74 | y: 72 | label: 03 | title: 16.6ms 物理阻尼预算 | body: 所有过渡严格落在合成层，让滚轮推进与状态切换拥有丝滑的物理重量。
:::

:::pull-quote
quote: Give your work a stage, not a doc. 你的心血值得一个聚光灯下的舞台，而不是一份淹没在信息流里的灰白文档。
author: Byline Notes
role: 产品设计宣言 · 2026
:::

:::bento-showcase
caption: 构成“3 秒惊艳感”的三个核心工程支柱
- media: /demo/keynote-cover.webp | title: 黄金 3 秒首屏定调 | span: wide | caption: 逐词自然显现的标题节奏配合微视差画面，在第一帧建立叙事悬念
- media: /demo/keynote-scroll-rhythm.webp | title: 节拍式内容推进 | span: normal | caption: 章节断点与数据跃升交替出现，彻底消除长文阅读疲劳
- media: /demo/bento-og-card.webp | title: 社交传播封面自洽 | span: normal | caption: 从信息流分享卡片到完整阅读页，视觉语言一脉相承
:::
`,

  en: `---
title: Why 90% of Product Pages Lose Readers in the First 3 Seconds
subtitle: Deconstructing the optics, narrative pacing, and 60fps compositor physics behind unforgettable keynote pages
theme: keynote
author: Design Essay · Byline
meta: KEYNOTE ESSAY · 3 MIN READ
coverImage: /demo/keynote-cover.webp
---

:::hero
eyebrow: ATTENTION MECHANICS · KEYNOTE ESSAY
title: Why 90% of Product Pages Lose Readers in the First 3 Seconds
subtitle: Readers have not lost their attention spans—they simply recognize generic templates within 3,000 milliseconds.
meta: BYLINE DESIGN ESSAY · DEC 2026 · 3 MIN READ
media: /demo/keynote-cover.webp
caption: Fig. 01 — First-3-second optical focus: a single disciplined focal point on an obsidian stage commands immediate clarity
:::

Every day I scroll past dozens of launch pages, pitch links, and public docs. Paying honest attention to my own reflexes as a reader reveals a simple truth: **the decision to close a tab or stay to the end almost always happens in the first three seconds before the page even finishes settling.**

:::metric-strip
- value: 3.0s | label: Decision window at first paint | delta: First-glance perception
- value: 16.6ms | label: Strict per-frame budget | delta: 60fps silk floor
- value: 65ch | label: Optimal reading line measure | delta: Calm longform pacing
:::

:::chapter-break
number: 01
title: One Decisive Idea Per Viewport
subtitle: Why a dark keynote stage persuades faster than ten crowded slides
:::

:::sticky-split
layout: media-left
===
media: /demo/keynote-scroll-rhythm.webp
tag: RULE 01 · OPTICAL FOCUS
title: Darkness is not decoration—it is subtraction
An obsidian canvas eliminates peripheral clutter so oversized tight-tracked display type and key figures land with unmistakable authority.
===
media: /demo/bento-motion-curve.webp
tag: RULE 02 · PHYSICAL WEIGHT
title: Drop one frame and the spell breaks
Triggering layout reflow during scroll immediately signals amateur tooling. Locking every transition to transform, opacity, and clip-path preserves hardware-grade fluidity.
===
media: /demo/swiss-step-3.webp
tag: RULE 03 · TACTILE PROOF
title: Let readers verify the claim with their own hand
Instead of claiming “much cleaner” in a paragraph of adjectives, place before and after inside a tactile drag scrubber and let two seconds of interaction close the argument.
:::

:::compare-slider
before: /demo/compare-before-saas.webp | Before · Unfocused wall of competing cards
after: /demo/compare-after-editorial.webp | After · Singular editorial clarity
caption: Drag left or right to experience how visual subtraction restores immediate credibility
initial: 50
:::

:::spotlight
eyebrow: STAGE OPTICS
title: Dissecting the Three Optical Anchors of a Dark Stage
media: /demo/keynote-scroll-rhythm.webp
caption: Click any numbered pin or press ← / → to inspect why readers stay past second three
- x: 28 | y: 36 | label: 01 | title: Obsidian Canvas (#09090B) | body: Zero neon purple gradients—only restrained optical depth so headlines command immediate focus.
- x: 60 | y: 48 | label: 02 | title: Tight-Tracked Display Type | body: -0.038em tracking gives keynote titles unmistakable sculptural authority on frame one.
- x: 74 | y: 72 | label: 03 | title: 16.6ms Motion Discipline | body: Every state change stays strictly on GPU compositor layers for zero-stutter tactile flow.
:::

:::pull-quote
quote: Give your work a stage, not a doc. Months of craft deserve a spotlight, never a forgotten gray wiki link.
author: Byline Notes
role: Product Manifesto · 2026
:::

:::bento-showcase
caption: Three engineering pillars behind a 3-second unmistakable first impression
- media: /demo/keynote-cover.webp | title: The 3-Second Opening | span: wide | caption: Staggered word reveal paired with subtle parallax frames suspense on frame one
- media: /demo/keynote-scroll-rhythm.webp | title: Rhythmic Act Pacing | span: normal | caption: Chapter breaks and metric bursts eliminate longform fatigue
- media: /demo/bento-og-card.webp | title: Cohesive Social Cover | span: normal | caption: Visual continuity from social timeline preview straight into the live story
:::
`,

  ja: `---
title: なぜ90%のプレゼンページは3秒以内にスクロール離脱されるのか
subtitle: 読者としての実体験から、記憶に残る発表会ページとインタラクティブ特集の光学的焦点・緩急・60fps設計を解体する
theme: keynote
author: デザイン随筆 · Byline
meta: KEYNOTE ESSAY · 読了目安 3分
coverImage: /demo/keynote-cover.webp
---

:::hero
eyebrow: ATTENTION MECHANICS · KEYNOTE ESSAY
title: なぜ90%のプレゼンページは3秒以内に離脱されるのか
subtitle: 読者に忍耐力がないわけではない。わずか3,000ミリ秒で「ありふれたテンプレート臭」を見抜いているだけだ。
meta: BYLINE DESIGN ESSAY · 2026.12 · 3 MIN READ
media: /demo/keynote-cover.webp
caption: 図 01 — 最初の3秒の光学的焦点：暗場に一筋の主役を絞ることで、初見の画面に揺るぎない説得力が宿る
:::

毎日タイムラインを眺めていると、無数のプロダクト紹介や公開ドキュメントが流れてきます。一人の読者として自分の指の動きを振り返ると、とても単純な事実に気づきます。**「タブを閉じるか」「最後まで読み通すか」は、画面が開いて最初の3秒でほぼ決まっているのです。**

:::metric-strip
- value: 3.0s | label: 離脱と没入を分ける臨界窓 | delta: 第一印象の閾値
- value: 16.6ms | label: 1フレームの厳格な描画予算 | delta: 60fps 滑らかさの基準
- value: 65ch | label: 長文を疲れず読む黄金行長 | delta: 余白と可読性の均衡
:::

:::chapter-break
number: 01
title: 1画面につき、決定的論点はたった一つ
subtitle: なぜキーノート舞台は10枚の羅列資料より強く心を動かすのか
:::

:::sticky-split
layout: media-left
===
media: /demo/keynote-scroll-rhythm.webp
tag: RULE 01 · 光学的集中
title: 暗転は演出ではなく、雑音の引き算である
深い黒曜石の背景が周囲のノイズを消し去り、緻密に詰められた大見出しと重要指標だけをスポットライトのように際立たせます。
===
media: /demo/bento-motion-curve.webp
tag: RULE 02 · 物理的な手触り
title: 100ミリ秒のカクつきが高級感を一瞬で壊す
スクロール中にDOM再計算を起こせば、途端に安っぽさが滲みます。transform・opacity・clip-pathのみを動かすことで絹のような追従性を保ちます。
===
media: /demo/swiss-step-3.webp
tag: RULE 03 · 触覚による証明
title: 主張は言葉で語るより、指先で確かめてもらう
形容詞を並べて「見やすくなった」と語る代わりに、前後比較スライダーを置けば、2秒のドラッグ操作が百の言葉に勝ります。
:::

:::compare-slider
before: /demo/compare-before-saas.webp | Before · 焦点が分散した情報ノイズの壁
after: /demo/compare-after-editorial.webp | After · 単一焦点の雑誌クオリティ
caption: スライダーを左右に動かし、視覚ノイズを引いた瞬間の信頼感の違いを体感してください
initial: 50
:::

:::spotlight
eyebrow: STAGE OPTICS
title: キーノート暗場ステージを支える3つの光学設計
media: /demo/keynote-scroll-rhythm.webp
caption: 番号ピンをクリック、または ← / → キーで3秒離脱を防ぐ設計意図を確認できます
- x: 28 | y: 36 | label: 01 | title: 深い黒曜石キャンバス (#09090B) | body: 派手な蛍光グラデーションを排し、控えめな光学階調だけで主役を浮かび上がらせます。
- x: 60 | y: 48 | label: 02 | title: 緻密に詰めた見出し字間 | body: -0.038em のタイトな字間が、第一フレームにハードウェア発表会級の説得力を宿します。
- x: 74 | y: 72 | label: 03 | title: 16.6ms の物理モーション予算 | body: すべての遷移を合成レイヤーに限定し、指先の操作に吸い付くような質感を維持します。
:::

:::pull-quote
quote: Give your work a stage, not a doc. 心血を注いだ仕事には、灰色の共有文書ではなく、スポットライトの当たる舞台こそがふさわしい。
author: Byline Notes
role: プロダクトマニフェスト · 2026
:::

:::bento-showcase
caption: 「3秒の衝撃」を支える3つのエンジニアリング柱
- media: /demo/keynote-cover.webp | title: 黄金3秒のオープニング | span: wide | caption: 語句単位の静かな立ち上がりと微視差で、初見のフレームに物語の引力を宿す
- media: /demo/keynote-scroll-rhythm.webp | title: 幕立てされたスクロール緩急 | span: normal | caption: 章区切りと数値ハイライトを交互に配し、長文の疲労をゼロにする
- media: /demo/bento-og-card.webp | title: SNSカードからの一貫体験 | span: normal | caption: タイムライン上の1枚絵から本文の没入まで、美意識を途切れさせない
:::
`,

  ko: `---
title: 왜 90%의 소개 페이지는 3초 만에 스와이프되어 사라지는가
subtitle: 독자의 첫 반응에서 출발해 키노트 무대와 인터랙티브 특집의 광학적 초점, 서사 호흡, 60fps 물리 설계를 해부하다
theme: keynote
author: 디자인 에세이 · Byline
meta: KEYNOTE ESSAY · 읽기 약 3분
coverImage: /demo/keynote-cover.webp
---

:::hero
eyebrow: ATTENTION MECHANICS · KEYNOTE ESSAY
title: 왜 90%의 소개 페이지는 3초 만에 사라지는가
subtitle: 독자의 집중력이 짧아진 것이 아닙니다. 단 3,000밀리초 만에 성의 없는 템플릿 냄새를 알아챌 뿐입니다.
meta: BYLINE DESIGN ESSAY · 2026.12 · 3 MIN READ
media: /demo/keynote-cover.webp
caption: 도판 01 — 골든 3초 광학 초점: 깊은 흑요석 무대 위 단 하나의 주인공에 시선을 모아 첫 화면부터 신뢰를 세웁니다
:::

매일 타임라인을 넘기며 수많은 제품 소개 페이지와 공개 문서를 스쳐 지나갑니다. 한 사람의 독자로서 내 손가락의 반응을 돌아보면 아주 단순한 사실이 보입니다. **탭을 닫을지 끝까지 읽고 공유할지는 첫 화면이 채 멈추기도 전인 3초 안에 결정됩니다.**

:::metric-strip
- value: 3.0s | label: 이탈과 몰입을 가르는 골든 타임 | delta: 첫인상 임계점
- value: 16.6ms | label: 프레임당 절대 렌더링 예산 | delta: 60fps 부드러움의 기준
- value: 65ch | label: 장문 몰입을 위한 황금 행폭 | delta: 여백과 가독성의 균형
:::

:::chapter-break
number: 01
title: 한 화면에는 결정적인 생각 단 하나만
subtitle: 왜 키노트 무대가 빽빽한 슬라이드 열 장보다 강한 설득력을 갖는가
:::

:::sticky-split
layout: media-left
===
media: /demo/keynote-scroll-rhythm.webp
tag: RULE 01 · 광학적 집중
title: 어둠은 멋 부림이 아니라 시선의 수렴이다
깊은 흑요석 배경이 주변 방해 요소를 모두 지워내면, 촘촘하게 조율된 대형 제목과 핵심 숫자만이 스포트라이트처럼 또렷이 각인됩니다.
===
media: /demo/bento-motion-curve.webp
tag: RULE 02 · 물리적 밀도
title: 100밀리초만 버벅거려도 품격은 무너진다
스크롤 도중 레이아웃 재계산이 발생하면 곧바로 조악한 인상을 줍니다. transform·opacity·clip-path만 구동해야 비단 같은 반응성을 지킬 수 있습니다.
===
media: /demo/swiss-step-3.webp
tag: RULE 03 · 손끝의 증명
title: 주장하지 말고 직접 확인하게 하라
수식어를 늘어놓아 “더 깔끔하다”고 적는 대신 전후 비교 슬라이더를 건네세요. 손끝으로 2초간 드래그하는 경험이 백 마디 설명을 대신합니다.
:::

:::compare-slider
before: /demo/compare-before-saas.webp | Before · 초점을 잃은 정보 소음의 벽
after: /demo/compare-after-editorial.webp | After · 단일 초점의 매거진 프레젠테이션
caption: 슬라이더를 좌우로 움직여 시각적 감산이 신뢰도를 어떻게 끌어올리는지 느껴보세요
initial: 50
:::

:::spotlight
eyebrow: STAGE OPTICS
title: 어두운 키노트 무대를 완성하는 세 가지 광학 앵커
media: /demo/keynote-scroll-rhythm.webp
caption: 번호 핀을 클릭하거나 ← / → 키를 눌러 첫 3초 시선 집중의 원리를 확인하세요
- x: 28 | y: 36 | label: 01 | title: 흑요석 캔버스 (#09090B) | body: 값싼 네온 그라데이션을 배제하고 절제된 광학 깊이로 오직 주인공 콘텐츠만 부각합니다.
- x: 60 | y: 48 | label: 02 | title: 촘촘하게 조율된 대형 서체 | body: -0.038em 자간으로 첫 프레임부터 하드웨어 발표회 수준의 압도적인 존재감을 세웁니다.
- x: 74 | y: 72 | label: 03 | title: 16.6ms 물리 모션 규율 | body: 모든 전환을 GPU 합성 레이어에만 고정해 끊김 없는 매끄러운 손맛을 지킵니다.
:::

:::pull-quote
quote: Give your work a stage, not a doc. 몇 달을 쏟아부은 결과물에는 회색 문서 링크가 아니라 조명이 비추는 무대가 어울립니다.
author: Byline Notes
role: 프로덕트 매니페스토 · 2026
:::

:::bento-showcase
caption: ‘3초의 압도적 첫인상’을 떠받치는 세 가지 엔지니어링 기둥
- media: /demo/keynote-cover.webp | title: 골든 3초 오프닝 | span: wide | caption: 자연스럽게 떠오르는 어절 리빌과 미세 패럴랙스로 첫 프레임부터 긴장감 형성
- media: /demo/keynote-scroll-rhythm.webp | title: 박자감 있는 서사 전개 | span: normal | caption: 챕터 구분선과 핵심 수치가 교차하며 긴 글의 피로감을 완전히 해소
- media: /demo/bento-og-card.webp | title: 소셜 카드부터 이어지는 일관성 | span: normal | caption: 타임라인 속 1200×630 커버에서 본문 몰입까지 하나의 미감으로 연결
:::
`,
};

export const THREE_SECOND_HOOK_DSL = THREE_SECOND_HOOK_DSL_BY_LOCALE.zh;
