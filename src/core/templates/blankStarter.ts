import type { Locale } from '@/core/i18n';

export const BLANK_STARTER_DSL_BY_LOCALE: Record<Locale, string> = {
  zh: `---
title: 未命名互动故事
subtitle: 在左侧输入文字或键入 / 插入互动积木，右侧即刻以 60fps 呈现杂志级排版
theme: editorial
author: Byline Creator
meta: DRAFT · 2026
---

:::hero
eyebrow: NEW STORY · DRAFT
title: 在这里写下你的主标题
subtitle: 一句足够锋利的副标题，决定读者在 3 秒内是否愿意继续向下滚动。
meta: 2026.12 · 2 MIN READ
:::

从第一段真实的故事开始写起。你可以直接输入自然段落，支持 **加粗强调** 与 \`行内代码\`，也可以在新行输入 \`/\` 呼出斜杠菜单，一键插入吸顶图文分栏、滚动跃升数据带或前后对比拉杆。

:::chapter-break
number: 01
title: 第一个核心转折
subtitle: 用清晰的章节节拍引导读者呼吸
:::

:::pull-quote
quote: 好的表达不需要复杂的网页开发，只需要清晰的叙事节拍与克制的视觉舞台。
author: 你的署名
role: 作者 / 创作者
:::
`,

  en: `---
title: Untitled Interactive Story
subtitle: Write prose or type / on the left to insert interactive blocks—watch your magazine unfold at 60fps on the right
theme: editorial
author: Byline Creator
meta: DRAFT · 2026
---

:::hero
eyebrow: NEW STORY · DRAFT
title: Write a Headline Worth Stopping For
subtitle: One sharp subtitle decides whether a reader scrolls further within the first three seconds.
meta: DEC 2026 · 2 MIN READ
:::

Begin with your opening paragraph. Standard **bold emphasis** and \`inline code\` work naturally—or start a new line and type \`/\` to insert a StickySplit narrative, MetricStrip counters, or a draggable CompareSlider.

:::chapter-break
number: 01
title: The First Inflection Point
subtitle: Pace each section with deliberate archival rhythm
:::

:::pull-quote
quote: Great storytelling never needs bloated code—only clear narrative beats and a restrained stage.
author: Your Byline
role: Author / Maker
:::
`,

  ja: `---
title: 無題のインタラクティブストーリー
subtitle: 左側で文章を書くか / でブロックを挿入すると、右側で60fpsの誌面プレビューが即座に立ち上がります
theme: editorial
author: Byline Creator
meta: DRAFT · 2026
---

:::hero
eyebrow: NEW STORY · DRAFT
title: 3秒で視線を止める主見出しをここに
subtitle: 読者がスクロールを続けるかどうかを決める、鋭く簡潔なリード文を一文添えましょう。
meta: 2026.12 · 2 MIN READ
:::

最初の段落から自由に書き始めてください。**強調** や \`インラインコード\` に対応しており、新しい行で \`/\` を入力すると固定図版や数値カウント、前後比較スライダーをワンクリックで挿入できます。

:::chapter-break
number: 01
title: 最初の転換点
subtitle: 明確な章立てで読者の呼吸を整える
:::

:::pull-quote
quote: 心に残る表現に必要なのは複雑なWeb開発ではなく、確かな語りの間合いと静かな舞台である。
author: あなたの署名
role: 著者・クリエイター
:::
`,

  ko: `---
title: 제목 없는 인터랙티브 스토리
subtitle: 왼쪽에서 글을 쓰거나 / 를 입력해 블록을 추가하면 오른쪽에 60fps 매거진 레이아웃이 즉시 펼쳐집니다
theme: editorial
author: Byline Creator
meta: DRAFT · 2026
---

:::hero
eyebrow: NEW STORY · DRAFT
title: 첫 3초의 시선을 붙잡는 제목을 써 보세요
subtitle: 독자가 다음 스크롤을 내릴지 결정짓는 또렷한 한 문장의 부제를 적어 주세요.
meta: 2026.12 · 2 MIN READ
:::

첫 문단부터 편안하게 시작하세요. **굵은 강조**와 \`인라인 코드\`를 그대로 쓸 수 있으며, 새 줄에서 \`/\` 를 입력하면 고정 분할, 핵심 지표, 전후 비교 슬라이더를 즉시 삽입할 수 있습니다.

:::chapter-break
number: 01
title: 첫 번째 결정적 전환
subtitle: 절제된 챕터 구분으로 독서의 리듬을 이끕니다
:::

:::pull-quote
quote: 좋은 이야기에 복잡한 웹 개발은 필요하지 않다. 명료한 서사의 박자와 절제된 무대면 충분하다.
author: 당신의 바이라인
role: 저자 / 크리에이터
:::
`,
};

export const BLANK_STARTER_DSL = BLANK_STARTER_DSL_BY_LOCALE.zh;
