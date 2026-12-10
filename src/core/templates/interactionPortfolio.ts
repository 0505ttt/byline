import type { Locale } from '@/core/i18n';

export const INTERACTION_PORTFOLIO_DSL_BY_LOCALE: Record<Locale, string> = {
  zh: `---
title: 重新设计信息密度：交互设计作品集排版示范
subtitle: 从繁杂的控件矩阵收敛至克制的情境焦点——一份可一键套用的画廊风个人作品集骨架
theme: gallery
author: 作品集排版示范 · Byline
meta: GALLERY TEMPLATE · 3 MIN READ
coverImage: /demo/gallery-cover.webp
---

:::hero
eyebrow: PORTFOLIO SHOWCASE · GALLERY THEME
title: 重新设计信息密度：交互设计作品集排版示范
subtitle: 好的数字工具不应该像飞机驾驶舱一样向人咆哮。这是一份为设计师与独立创作者准备的画廊风作品集示范骨架。
meta: GALLERY LAYOUT · REMIXABLE BLUEPRINT · 3 MIN READ
media: /demo/gallery-cover.webp
caption: Plate 01 — 画廊策展母版示范：以柔灰纸感、极大留白与清晰图注衬托你的核心设计作品
:::

作品集塞进 80MB 的静态 PDF 里，往往把细腻的交互反馈压缩成死板的拼图。用 **Byline** 的画廊母版，你可以直接把代表作编排成一座可以漫步、可以亲手拖拽对比的线上展厅——点击底部「以此骨架创作」就能替换成你自己的案例。

:::chapter-break
number: 01
title: 删掉多余边框，让内容自己成为秩序
subtitle: 用前后对比拉杆直观呈现改版前后的视觉减法
:::

:::compare-slider
before: /demo/gallery-before-dense.webp | Before · 控件四处分散的拥挤旧界面
after: /demo/gallery-after-calm.webp | After · 收敛至核心焦点的静谧画布
caption: 拖动拉杆观察视觉重心如何从竞争性控件矩阵收敛为清晰的主次层级
initial: 52
:::

:::metric-strip
- value: -70% | label: 装饰性边框与卡片盒子 | delta: 以 1px 细线与字阶分界
- value: 375px | label: 移动端至宽屏自适应 | delta: 零横向溢出与字阶错位
- value: 0ms | label: 状态切换布局重排开销 | delta: 纯合成层阻尼过渡
:::

:::chapter-break
number: 02
title: 三个决定质感的排印与动效原则
subtitle: 向下滚动，查看这套画廊骨架背后的设计思路
:::

:::sticky-split
layout: media-right
===
media: /demo/bento-type-scale.webp
tag: PRINCIPLE 01 · 字体即界面
title: 当字阶足够准确，就不需要那么多卡片盒子
用 1px 极细分割线与明确的字号层级替代层层嵌套的圆角阴影框。去除视觉噪音后，作品图版与说明文字本身就是最清晰的导航。
===
media: /demo/bento-motion-curve.webp
tag: PRINCIPLE 02 · 物理阻尼
title: 动效只回答“从哪来、到哪去”
抛弃浮夸的装饰性弹跳，仅保留临界阻尼曲线连接状态切换，让每一次点击与滚动都像翻开厚重的画册纸页。
===
media: /demo/bento-og-card.webp
tag: PRINCIPLE 03 · 分享即展签
title: 作品链接发出去的那一刻，体验就已经开始
每一份公开发布的作品链接都自带美术馆展签式的 1200×630 封面图，让合作者在点开之前就先感受到你的审美秩序。
:::

:::switch-deck
eyebrow: PERSPECTIVE DECK
title: 从三个剖面拆解一套克制的作品集呈现
===
label: 设计减法
title: 用留白与字阶取代层层嵌套的卡片盒子
metric: -70%
metricLabel: 视觉装饰边框削减
media: /demo/gallery-after-calm.webp
caption: 焦点之外的一切退回 1px 极淡边界，正文与图版成为唯一主角
当界面不再试图把所有选项同时塞进第一屏，读者的视线自然从四处扫视收敛为安静的线性深读。
===
label: 工程实现
title: 容器查询驱动 375px 与宽屏一致呼吸感
metric: 60fps
metricLabel: 零重排合成层预算
media: /demo/bento-motion-curve.webp
caption: 全程仅操作 transform 与 opacity，完整尊重 prefers-reduced-motion
无论是手机单手浏览还是宽屏审阅，画廊母版都保持一致的装裱比例与顺滑响应。
===
label: 分享与归档
title: 自带展签封面，也可离线单文件留存
metric: 1200×630
metricLabel: 自动生成动态 OG 封面
media: /demo/bento-og-card.webp
caption: 每一篇案例链接自带高辨识度封面，并支持一键导出离线 HTML 作品集
发给招聘方或客户时不再需要传几十兆的 PDF 压缩包，一个短链或一份轻巧的独立 HTML 即可离线阅览。
:::

:::pull-quote
quote: 真正的极简不是把功能藏进深不见底的菜单，而是让界面在不需要说话时保持优雅的沉默。
author: Byline Gallery Notes
role: 画廊母版排版手记
:::

:::bento-showcase
caption: 精选版式与装裱参考图版（点击查看高清原图）
- media: /demo/gallery-cover.webp | title: 空间留白标尺系统 | span: wide | caption: 参考画廊装裱比例建立的四级留白阶梯
- media: /demo/gallery-after-calm.webp | title: 静谧编辑画布 | span: normal | caption: 移动端 375px 与桌面宽屏保持一致的阅读呼吸感
- media: /demo/compare-after-editorial.webp | title: 社论长文模式 | span: normal | caption: 专为深度案例复盘设计的 65ch 黄金行宽
:::
`,

  en: `---
title: Redesigning Information Density: Interaction Portfolio Showcase
subtitle: Converging crowded chrome into calm contextual focus—a remixable Gallery-theme portfolio blueprint
theme: gallery
author: Portfolio Showcase · Byline
meta: GALLERY TEMPLATE · 3 MIN READ
coverImage: /demo/gallery-cover.webp
---

:::hero
eyebrow: PORTFOLIO SHOWCASE · GALLERY THEME
title: Redesigning Information Density: Interaction Portfolio Showcase
subtitle: Great digital tools should never shout like an aircraft cockpit. Use this Gallery-theme blueprint to turn your own design studies into a quiet walk-through monograph.
meta: GALLERY LAYOUT · REMIXABLE BLUEPRINT · 3 MIN READ
media: /demo/gallery-cover.webp
caption: Plate 01 — Gallery theme showcase: soft plaster tones, generous matting margins, and archival captions
:::

Flattening interaction craft into an 80MB PDF deck strips away motion, pacing, and tactile proof. With **Byline**'s Gallery theme, you can present your work as a serene online exhibition—click **Remix Structure** below to drop in your own projects and plates.

:::chapter-break
number: 01
title: Strip Away Decorative Borders, Let Hierarchy Lead
subtitle: Use an interactive scrubber to show before-and-after clarity firsthand
:::

:::compare-slider
before: /demo/gallery-before-dense.webp | Before · Crowded cockpit with competing controls
after: /demo/gallery-after-calm.webp | After · Calm canvas converged on primary focus
caption: Scrub across to see how visual attention settles once decorative chrome disappears
initial: 52
:::

:::metric-strip
- value: -70% | label: Decorative chrome borders | delta: Replaced with 1px hairlines
- value: 375px | label: Handheld-to-wide parity | delta: Zero horizontal overflow
- value: 0ms | label: Layout shift on transitions | delta: Pure GPU compositor motion
:::

:::chapter-break
number: 02
title: Three Spatial and Motion Decisions Behind the Layout
subtitle: Scroll through the typographic principles built into this blueprint
:::

:::sticky-split
layout: media-right
===
media: /demo/bento-type-scale.webp
tag: PRINCIPLE 01 · TYPE AS INTERFACE
title: When type hierarchy is right, you rarely need card boxes
Replace nested shadows and rounded panels with 1px archival hairlines and deliberate scale contrast. Once visual noise recedes, content becomes its own navigation.
===
media: /demo/bento-motion-curve.webp
tag: PRINCIPLE 02 · CRITICAL DAMPING
title: Motion only answers “where from” and “where to”
Leave playful bounce behind and rely on critically damped transitions so every scroll step and tab change carries the quiet weight of heavy monograph paper.
===
media: /demo/bento-og-card.webp
tag: PRINCIPLE 03 · CURATORIAL INVITATION
title: The exhibition begins the moment a link is shared
Every published case study automatically generates a museum-plaque 1200×630 social cover, framing taste and precision before the first click even lands.
:::

:::switch-deck
eyebrow: PERSPECTIVE DECK
title: Three Lenses on a Quiet Portfolio Blueprint
===
label: Design Subtraction
title: Replace nested card boxes with spatial calm
metric: -70%
metricLabel: Decorative chrome stripped
media: /demo/gallery-after-calm.webp
caption: Secondary chrome recedes to 1px hairlines so typography and plates lead
When the canvas stops shouting every control at once, readers naturally settle into focused linear reading.
===
label: Engineering
title: Container queries uniting 375px and wide displays
metric: 60fps
metricLabel: Zero-reflow compositor budget
media: /demo/bento-motion-curve.webp
caption: Pure transform and opacity kinetics honoring prefers-reduced-motion
CSS Container Queries maintain the same gallery matting rhythm on a 375px phone and a 27-inch monitor.
===
label: Share & Archive
title: Museum-plaque covers plus offline HTML archiving
metric: 1200×630
metricLabel: Auto-rendered dynamic OG card
media: /demo/bento-og-card.webp
caption: Every shared URL carries an archival cover and exports as a self-contained HTML file
Share a crisp live URL with clients or hiring teams—or export a single offline HTML monograph with every image embedded.
:::

:::pull-quote
quote: True restraint is never hiding utility behind obscure menus—it is allowing the interface to stay gracefully silent when it has nothing urgent to say.
author: Byline Gallery Notes
role: Curatorial Layout Reference
:::

:::bento-showcase
caption: Reference spatial plates and framing studies (click any plate for full-bleed lightbox)
- media: /demo/gallery-cover.webp | title: Spatial Passe-Partout Scale | span: wide | caption: Four-step breathing ratio inspired by museum matting proportions
- media: /demo/gallery-after-calm.webp | title: Quiet Editorial Canvas | span: normal | caption: Identical reading serenity from 375px handhelds to 27-inch displays
- media: /demo/compare-after-editorial.webp | title: Longform Monograph Grid | span: normal | caption: Tuned to an effortless 65ch measure for deep case studies
:::
`,

  ja: `---
title: 情報密度を再設計する：インタラクション作品集テンプレート見本
subtitle: 過密なUI装飾を静かな文脈焦点へ——そのまま差し替えて使えるギャラリー風ポートフォリオ雛形
theme: gallery
author: ポートフォリオ見本 · Byline
meta: GALLERY TEMPLATE · 読了目安 3分
coverImage: /demo/gallery-cover.webp
---

:::hero
eyebrow: PORTFOLIO SHOWCASE · GALLERY THEME
title: 情報密度を再設計する：インタラクション作品集テンプレート見本
subtitle: 優れた道具は操縦席のように叫び立てるべきではない。デザイナーや個人制作者が自分の事例を静謐に展示するためのギャラリー構成見本です。
meta: GALLERY LAYOUT · REMIXABLE BLUEPRINT · 3 MIN READ
media: /demo/gallery-cover.webp
caption: Plate 01 — ギャラリーテーマ見本：柔らかな石膏トーンと十分な余白、控えめなキャプションで図版を引き立てる
:::

ポートフォリオを重たいPDFに圧縮すると、繊細な手触りや遷移のリズムは静止画の中で失われがちです。**Byline** のギャラリーテーマなら、歩いて鑑賞できるオンライン展示室をそのまま公開できます。下の「この構成で作成」からご自身の作品へ差し替えてみてください。

:::chapter-break
number: 01
title: 余分な枠線を削ぎ落とし、組版だけで秩序を作る
subtitle: 前後比較スライダーで視覚的な引き算を直感的に伝える
:::

:::compare-slider
before: /demo/gallery-before-dense.webp | Before · 要素が競合する過密な旧画面
after: /demo/gallery-after-calm.webp | After · 主役に収斂した静謐なキャンバス
caption: スライダーを動かし、視覚的ノイズが消えた瞬間の焦点の収束をご覧ください
initial: 52
:::

:::metric-strip
- value: -70% | label: 装飾的な枠線とボックス | delta: 1pxの罫線と字組へ置換
- value: 375px | label: スマホから大画面まで一貫 | delta: 横スクロール・崩れゼロ
- value: 0ms | label: 遷移時のレイアウト揺れ | delta: 純粋合成レイヤー設計
:::

:::chapter-break
number: 02
title: 質感を支える3つの空間とモーション原則
subtitle: スクロールしながら、この雛形に組み込まれた編集設計を確認できます
:::

:::sticky-split
layout: media-right
===
media: /demo/bento-type-scale.webp
tag: PRINCIPLE 01 · 書体がUIになる
title: 字組の階調が正確なら、過剰なカード枠はいらない
幾重もの影付きボックスを手放し、1pxの細い罫線と確かなサイズ差へ置き換えます。装飾を引いた結果、作品と解説そのものが最も明快な道標になります。
===
media: /demo/bento-motion-curve.webp
tag: PRINCIPLE 02 · 臨界減衰の品格
title: 動きは「どこから来て、どこへ行くか」だけを語る
装飾的なバウンスを排し、厚手の画集をめくるような静かな減衰曲線だけで状態をつなぎます。
===
media: /demo/bento-og-card.webp
tag: PRINCIPLE 03 · 共有の瞬間から展示は始まる
title: URLを届けた瞬間に、空間の空気が伝わる
すべての公開事例ページに美術館のキャプション板のような1200×630カバーが自動付与され、クリック前から美意識を静かに伝えます。
:::

:::switch-deck
eyebrow: PERSPECTIVE DECK
title: 静謐なポートフォリオ構成を3つの断面で読む
===
label: 引き算の設計
title: 過剰なカード枠を余白の音響へ置き換える
metric: -70%
metricLabel: 視覚的装飾の削減
media: /demo/gallery-after-calm.webp
caption: 補助要素を1pxの境界線へ退かせ、本文と図版を主役にする
あらゆる機能を同時に主張するのをやめた瞬間、視線は迷うことなく自然な縦の流れへ収束します。
===
label: 実装設計
title: コンテナクエリで375pxと大画面を統合
metric: 60fps
metricLabel: リフローゼロの描画設計
media: /demo/bento-motion-curve.webp
caption: transformとopacityのみを駆動し、prefers-reduced-motionに準拠
CSS Container Queriesにより、片手端末でもワイド画面でも同じ美術館装丁の比率を維持します。
===
label: 共有と保存
title: 展覧会カバー付きURLと単一HTMLアーカイブ
metric: 1200×630
metricLabel: 自動生成OGカバー画像
media: /demo/bento-og-card.webp
caption: 共有リンクごとに高品位カバーを生成し、オフラインHTMLとしても書き出し可能
重たいPDF添付の代わりに、軽快な公開URLや画像込みの単一HTMLファイルをそのまま手渡せます。
:::

:::pull-quote
quote: 真のミニマリズムとは機能を奥へ隠すことではない。語る必要のない瞬間に、インターフェースが優雅な沈黙を保てることである。
author: Byline Gallery Notes
role: ギャラリー構成デザインノート
:::

:::bento-showcase
caption: 収録レイアウトと装丁リファレンス（クリックで原寸ライトボックス表示）
- media: /demo/gallery-cover.webp | title: 空間マット比率システム | span: wide | caption: 美術館の額装比率に倣った4段階の呼吸スペース設計
- media: /demo/gallery-after-calm.webp | title: 静謐な編集キャンバス | span: normal | caption: 375pxの片手画面からワイドディスプレイまで一貫した余白感
- media: /demo/compare-after-editorial.webp | title: 長文モノグラフ設計 | span: normal | caption: 深いケーススタディを疲れず読み通せる黄金行長
:::
`,

  ko: `---
title: 정보 밀도의 재설계: 인터랙션 포트폴리오 쇼케이스 템플릿
subtitle: 과밀한 UI 장식을 고요한 맥락적 초점으로 덜어낸 갤러리형 포트폴리오 뼈대 견본
theme: gallery
author: 포트폴리오 쇼케이스 · Byline
meta: GALLERY TEMPLATE · 읽기 약 3분
coverImage: /demo/gallery-cover.webp
---

:::hero
eyebrow: PORTFOLIO SHOWCASE · GALLERY THEME
title: 정보 밀도의 재설계: 인터랙션 포트폴리오 쇼케이스 템플릿
subtitle: 훌륭한 디지털 도구는 조종석처럼 소리를 지르지 않습니다. 디자이너와 1인 창작자가 자신의 작업을 차분하게 전시할 수 있도록 준비한 갤러리형 쇼케이스 뼈대입니다.
meta: GALLERY LAYOUT · REMIXABLE BLUEPRINT · 3 MIN READ
media: /demo/gallery-cover.webp
caption: Plate 01 — 갤러리 테마 견본: 부드러운 석고 톤과 넉넉한 여백, 절제된 캡션으로 도판의 밀도를 살립니다
:::

포트폴리오를 80MB짜리 PDF로 납작하게 압축하면 인터랙션의 섬세한 감각이 정적인 스크린샷 속에 갇히기 쉽습니다. **Byline**의 갤러리 테마로 천천히 거닐 수 있는 온라인 전시실을 열어 보세요. 하단의 ‘이 구조로 시작’을 누르면 내 작업으로 바로 바꿀 수 있습니다.

:::chapter-break
number: 01
title: 불필요한 테두리를 덜어내고 타이포그래피로 질서를 세우다
subtitle: 전후 비교 슬라이더로 시각적 감산의 차이를 직접 보여줍니다
:::

:::compare-slider
before: /demo/gallery-before-dense.webp | Before · 요소가 경쟁하던 기존 작업대
after: /demo/gallery-after-calm.webp | After · 핵심 초점으로 정돈된 고요한 캔버스
caption: 슬라이더를 움직여 흩어졌던 시선이 어떻게 단단한 위계로 수렴하는지 확인해 보세요
initial: 52
:::

:::metric-strip
- value: -70% | label: 장식적 테두리와 카드 박스 | delta: 1px 헤어라인과 서체 위계로 치환
- value: 375px | label: 모바일부터 와이드까지 일관 | delta: 가로 스크롤·잘림 제로
- value: 0ms | label: 상태 전환 레이아웃 흔들림 | delta: 순수 합성 레이어 전환
:::

:::chapter-break
number: 02
title: 완성도를 지탱하는 세 가지 공간과 모션 원칙
subtitle: 스크롤을 내리며 이 포트폴리오 뼈대에 담긴 설계 기준을 살펴보세요
:::

:::sticky-split
layout: media-right
===
media: /demo/bento-type-scale.webp
tag: PRINCIPLE 01 · 서체가 곧 인터페이스
title: 글자 위계가 정확하면 수많은 카드 상자가 필요 없다
겹겹이 쌓인 그림자 박스를 걷어내고 1px 구분선과 명료한 글자 크기 대비만 남깁니다. 시각적 소음이 사라지면 작품과 설명 자체가 가장 직관적인 내비게이션이 됩니다.
===
media: /demo/bento-motion-curve.webp
tag: PRINCIPLE 02 · 임계 감쇠의 품격
title: 모션은 오직 ‘어디서 와서 어디로 가는지’만 답한다
과장된 탄성을 덜어내고 두꺼운 화집을 넘기는 듯한 임계 감쇠 곡선만으로 상태 전환을 연결합니다.
===
media: /demo/bento-og-card.webp
tag: PRINCIPLE 03 · 공유가 곧 전시의 시작
title: 링크가 건네지는 순간 이미 경험은 시작된다
발행되는 모든 프로젝트 링크에 미술관 도록 표지 같은 1200×630 커버 이미지가 자동 생성되어 클릭 전부터 정돈된 미감을 전합니다.
:::

:::switch-deck
eyebrow: PERSPECTIVE DECK
title: 고요한 포트폴리오 구성을 비추는 세 가지 단면
===
label: 설계 감산
title: 겹겹이 쌓인 카드 박스를 여백의 음향으로 치환
metric: -70%
metricLabel: 시각적 장식 경계선 절감
media: /demo/gallery-after-calm.webp
caption: 보조 요소는 1px 헤어라인으로 물러나고 텍스트와 도판만 남습니다
모든 기능을 첫 화면에 우겨넣지 않을 때, 독자의 시선은 자연스럽고 깊은 선형 몰입으로 수렴합니다.
===
label: 엔지니어링
title: 컨테이너 쿼리로 375px와 와이드 화면을 통합
metric: 60fps
metricLabel: 리플로우 제로 합성 예산
media: /demo/bento-motion-curve.webp
caption: 오직 transform과 opacity만 구동하며 prefers-reduced-motion 준수
CSS Container Queries 덕분에 375px 모바일과 27인치 모니터 모두에서 동일한 갤러리 비례를 유지합니다.
===
label: 공유와 보관
title: 도록 커버 링크와 오프라인 단일 HTML 보관
metric: 1200×630
metricLabel: 자동 생성 동적 OG 커버
media: /demo/bento-og-card.webp
caption: 모든 공유 링크에 커버가 자동 생성되며 오프라인 단일 HTML로도 내보내기 가능
수십 MB짜리 PDF 대신 깔끔한 웹 링크나 이미지가 내장된 독립 HTML 파일 하나로 작품을 전달할 수 있습니다.
:::

:::pull-quote
quote: 진정한 미니멀리즘은 기능을 깊숙이 숨기는 것이 아니라, 말할 필요가 없을 때 인터페이스가 우아하게 침묵할 수 있는 능력이다.
author: Byline Gallery Notes
role: 갤러리 레이아웃 설계 노트
:::

:::bento-showcase
caption: 레이아웃과 비례 참고 도판 (클릭 시 원본 라이트박스)
- media: /demo/gallery-cover.webp | title: 공간 여백 비례 시스템 | span: wide | caption: 갤러리 매트 액자 비례에서 착안한 4단계 호흡 간격
- media: /demo/gallery-after-calm.webp | title: 고요한 편집 캔버스 | span: normal | caption: 375px 모바일과 와이드 모니터에서 동일한 독서 호흡 유지
- media: /demo/compare-after-editorial.webp | title: 장문 모노그래프 그리드 | span: normal | caption: 깊이 있는 사례 연구를 편안히 읽는 황금 행폭
:::
`,
};

export const INTERACTION_PORTFOLIO_DSL = INTERACTION_PORTFOLIO_DSL_BY_LOCALE.zh;
