import { BossStage } from './bossTypes';

export const WEB_BOSS_STAGES: BossStage[] = [
  // ============================================================================
  // BOSS 1: THE SYNTAX BEAST (syntax-forest) — HTML & CSS
  // ============================================================================
  {
    id: 'sf-html-1',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'html',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Broken Gate Banner',
    conceptTag: 'Balanced Opening & Closing Tags',
    prompt: 'The Beast chewed the closing </h1> and </section> tags. Balance every HTML element cleanly.',
    starterCode: `<section>
  <h1>Syntax Forest Sanctuary
  <p>The ancient runes glow cleanly.</p>`,
    solutionCode: `<section>
  <h1>Syntax Forest Sanctuary</h1>
  <p>The ancient runes glow cleanly.</p>
</section>`,
    hints: [
      'Every non-void HTML element requires a matching </tag> closer.',
      'Close </h1> on line 2 and </section> at the bottom.',
    ],
    lessonSummary: 'Balanced opening and closing tags keep the browser DOM tree intact.',
    testCases: [
      { id: 'sf-h1-1', label: 'Contains <h1> heading', inputDescription: 'Tag check', expectedOutput: '<h1> element present', assertion: { kind: 'hasTag', tag: 'h1' } },
      { id: 'sf-h1-2', label: 'Contains <p> inside <section>', inputDescription: 'Nesting check', expectedOutput: '<p> inside <section>', assertion: { kind: 'hasNested', parentTag: 'section', tag: 'p' } },
    ],
  },
  {
    id: 'sf-html-2',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'html',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Tangled Nesting Vines',
    conceptTag: 'LIFO Tag Nesting Order',
    prompt: 'Fix the crossed <strong> and <em> closing order and ensure <li> lives inside <ul>.',
    starterCode: `<article>
  <h2>Rune Scroll</h2>
  <p><strong><em>Ancient Blessing</strong></em></p>
  <li>First Monolith</li>
</article>`,
    solutionCode: `<article>
  <h2>Rune Scroll</h2>
  <p><strong><em>Ancient Blessing</em></strong></p>
  <ul>
    <li>First Monolith</li>
  </ul>
</article>`,
    hints: [
      'Close inner </em> before outer </strong>.',
      'Wrap <li> inside a <ul>...</ul> list.',
    ],
    lessonSummary: 'Tags must close in Last-In-First-Out order, and <li> items must belong directly to <ul> or <ol>.',
    testCases: [
      { id: 'sf-h2-1', label: 'Has <ul> list', inputDescription: 'List container', expectedOutput: '<ul> present', assertion: { kind: 'hasTag', tag: 'ul' } },
      { id: 'sf-h2-2', label: '<li> inside <ul>', inputDescription: 'Valid list nesting', expectedOutput: '<li> inside <ul>', assertion: { kind: 'hasNested', parentTag: 'ul', tag: 'li' } },
    ],
  },
  {
    id: 'sf-html-3',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'html',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Blind Portal Gallery',
    conceptTag: 'Required img[alt] & a[href] Attributes',
    prompt: 'Restore missing alt text on the portal image and a valid href destination on the sanctuary anchor link.',
    starterCode: `<figure>
  <img src="/portal.jpg" />
  <figcaption><a>Enter the Forest</a></figcaption>
</figure>`,
    solutionCode: `<figure>
  <img src="/portal.jpg" alt="Glowing emerald forest portal" />
  <figcaption><a href="#sanctuary">Enter the Forest</a></figcaption>
</figure>`,
    hints: [
      'Every content <img> needs a descriptive alt="..." attribute.',
      'Every <a> link needs an href="..." attribute.',
    ],
    lessonSummary: 'Accessible images require descriptive alt text and anchors require href targets.',
    testCases: [
      { id: 'sf-h3-1', label: 'Image has alt', inputDescription: 'img[alt]', expectedOutput: 'Non-empty alt', assertion: { kind: 'hasAttr', tag: 'img', attr: 'alt' } },
      { id: 'sf-h3-2', label: 'Link has href', inputDescription: 'a[href]', expectedOutput: 'Valid href', assertion: { kind: 'hasAttr', tag: 'a', attr: 'href' } },
    ],
  },
  {
    id: 'sf-html-4',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'html',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Heart of the Monolith',
    conceptTag: 'Complete Accessible Landmark Document',
    prompt: 'Eliminate nested interactive buttons (<button> inside <a>) and organize the sanctuary inside <main> and <header>.',
    starterCode: `<div class="page">
  <h1>Monolith Core</h1>
  <a href="#quest"><button>Start Trial</button></a>
</div>`,
    solutionCode: `<header>
  <h1>Monolith Core</h1>
</header>
<main>
  <a href="#quest">Start Trial</a>
  <button type="button">Inspect Rune</button>
</main>`,
    hints: [
      'Never nest a <button> inside an <a> link.',
      'Wrap primary content in <main> and the banner in <header>.',
    ],
    lessonSummary: 'Keep interactive controls separate and structure pages with <header> and <main>.',
    testCases: [
      { id: 'sf-h4-1', label: '<header> landmark', inputDescription: 'Header tag', expectedOutput: '<header> present', assertion: { kind: 'hasTag', tag: 'header' } },
      { id: 'sf-h4-2', label: '<main> landmark', inputDescription: 'Main tag', expectedOutput: '<main> present', assertion: { kind: 'hasTag', tag: 'main' } },
    ],
  },

  {
    id: 'sf-css-1',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'css',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Severed Banner Rule',
    conceptTag: 'Missing Colon, Semicolon & Brace',
    prompt: 'Restore the colon, semicolon, and closing brace on .monolith-card so its emerald border renders.',
    starterHtmlTemplate: `<div class="monolith-card"><h2>Syntax Rune</h2><p>Restored</p></div>`,
    starterCode: `.monolith-card {
  color #EAE4D3
  background-color: #141C15;
  padding: 16px;
  border: 1px solid #9FE870;`,
    solutionCode: `.monolith-card {
  color: #EAE4D3;
  background-color: #141C15;
  padding: 16px;
  border: 1px solid #9FE870;
}`,
    hints: [
      'Write color: #EAE4D3; with both a colon and semicolon.',
      'Close the rule block with }.',
    ],
    lessonSummary: 'Every CSS declaration needs property: value; inside balanced { } braces.',
    testCases: [
      { id: 'sf-c1-1', label: '.monolith-card color', inputDescription: 'Property check', expectedOutput: 'color: #EAE4D3', assertion: { kind: 'hasSelectorProp', selector: '.monolith-card', prop: 'color' } },
      { id: 'sf-c1-2', label: '.monolith-card padding', inputDescription: 'Spacing check', expectedOutput: 'padding set', assertion: { kind: 'hasSelectorProp', selector: '.monolith-card', prop: 'padding' } },
    ],
  },
  {
    id: 'sf-css-2',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'css',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Garbled Typography Rune',
    conceptTag: 'Valid CSS Property Names',
    prompt: 'The Beast corrupted font-size and background-color into invalid property names (text-size, bg-color). Fix both.',
    starterHtmlTemplate: `<article class="scroll-title"><h3>Codeverse Scroll</h3></article>`,
    starterCode: `.scroll-title {
  text-size: 20px;
  bg-color: #162319;
  color: #9FE870;
  padding: 14px;
}`,
    solutionCode: `.scroll-title {
  font-size: 20px;
  background-color: #162319;
  color: #9FE870;
  padding: 14px;
}`,
    hints: [
      'Use font-size instead of text-size.',
      'Use background-color instead of bg-color.',
    ],
    lessonSummary: 'Standard CSS uses font-size and background-color for text scale and surface color.',
    testCases: [
      { id: 'sf-c2-1', label: 'font-size valid', inputDescription: 'font-size', expectedOutput: '20px', assertion: { kind: 'hasSelectorProp', selector: '.scroll-title', prop: 'font-size' } },
      { id: 'sf-c2-2', label: 'background-color valid', inputDescription: 'background-color', expectedOutput: '#162319', assertion: { kind: 'hasSelectorProp', selector: '.scroll-title', prop: 'background-color' } },
    ],
  },
  {
    id: 'sf-css-3',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'css',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Nameless Rule Block',
    conceptTag: 'Valid Selectors & Contrast',
    prompt: 'Add the missing .rune-badge selector and ensure readable high-contrast color (#0B0F0D) on the #9FE870 badge.',
    starterHtmlTemplate: `<span class="rune-badge">VERIFIED</span>`,
    starterCode: `{
  background-color: #9FE870;
  color: #9FE870;
  padding: 6px 12px;
  border-radius: 6px;
}`,
    solutionCode: `.rune-badge {
  background-color: #9FE870;
  color: #0B0F0D;
  padding: 6px 12px;
  border-radius: 6px;
  font-weight: 700;
}`,
    hints: [
      'Add .rune-badge before { on line 1.',
      'Change text color from #9FE870 to dark #0B0F0D so text is readable against light green.',
    ],
    lessonSummary: 'Every rule needs a target selector and clear foreground-to-background contrast.',
    testCases: [
      { id: 'sf-c3-1', label: '.rune-badge color', inputDescription: 'High contrast', expectedOutput: '#0B0F0D', assertion: { kind: 'hasSelectorProp', selector: '.rune-badge', prop: 'color', valueIncludes: '#0b0f0d' } },
      { id: 'sf-c3-2', label: '.rune-badge background-color', inputDescription: 'Emerald fill', expectedOutput: '#9FE870', assertion: { kind: 'hasSelectorProp', selector: '.rune-badge', prop: 'background-color' } },
    ],
  },
  {
    id: 'sf-css-4',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'css',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Heart of the Monolith',
    conceptTag: 'Typography Scale & Line Height Rhythm',
    prompt: 'Purify the monolith card and heading rules with valid box-sizing, font-weight, line-height, and border styling.',
    starterHtmlTemplate: `<section class="monolith"><h1>Forest Core</h1><p>Balanced typography.</p></section>`,
    starterCode: `.monolith {
  box-sizing: border-box;
  background-color: #131B15;
  padding: 20px;
  border: 1px solid #9FE870
}
.monolith p {
  line-height 1.6;
  color: #EAE4D3;
}`,
    solutionCode: `.monolith {
  box-sizing: border-box;
  background-color: #131B15;
  padding: 20px;
  border: 1px solid #9FE870;
  border-radius: 10px;
}
.monolith p {
  line-height: 1.6;
  color: #EAE4D3;
}`,
    hints: [
      'Add ; after border: 1px solid #9FE870.',
      'Add : after line-height in .monolith p.',
    ],
    lessonSummary: 'Clean CSS syntax and comfortable line-height give dark-mode typography polish.',
    testCases: [
      { id: 'sf-c4-1', label: '.monolith border-radius', inputDescription: 'Rounded monolith', expectedOutput: '10px', assertion: { kind: 'hasSelectorProp', selector: '.monolith', prop: 'border-radius' } },
      { id: 'sf-c4-2', label: '.monolith p line-height', inputDescription: 'Readable leading', expectedOutput: '1.6', assertion: { kind: 'hasSelectorProp', selector: '.monolith p', prop: 'line-height', valueIncludes: '1.6' } },
    ],
  },

  // ============================================================================
  // BOSS 2: THE INFINITE LOOP SERPENT (loop-labyrinth) — HTML & CSS
  // ============================================================================
  {
    id: 'll-html-1',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'html',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Torch Corridor Links',
    conceptTag: 'Navigation List Structure',
    prompt: 'Enclose the repeating corridor links inside a semantic <nav> and unordered <ul> list.',
    starterCode: `<div>
  <li><a href="#north">North Torch</a></li>
  <li><a href="#east">East Torch</a></li>
</div>`,
    solutionCode: `<nav>
  <ul>
    <li><a href="#north">North Torch</a></li>
    <li><a href="#east">East Torch</a></li>
  </ul>
</nav>`,
    hints: [
      '<li> elements must sit inside <ul> or <ol>.',
      'Wrap the list in <nav> for navigation semantics.',
    ],
    lessonSummary: 'Navigation link sequences belong inside <nav><ul><li><a>...</a></li></ul></nav>.',
    testCases: [
      { id: 'll-h1-1', label: '<nav> landmark', inputDescription: 'Nav tag', expectedOutput: '<nav> present', assertion: { kind: 'hasTag', tag: 'nav' } },
      { id: 'll-h1-2', label: '<ul> inside <nav>', inputDescription: 'List inside nav', expectedOutput: '<ul> inside <nav>', assertion: { kind: 'hasNested', parentTag: 'nav', tag: 'ul' } },
    ],
  },
  {
    id: 'll-html-2',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'html',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Ordered Step Trail',
    conceptTag: 'Ordered Lists (<ol>) for Sequences',
    prompt: 'Convert the unordered clues into an ordered <ol> sequence wrapped in a <section> with an <h2> heading.',
    starterCode: `<ul>
  <li>Enter West Gate</li>
  <li>Turn North at Torch 2</li>
  <li>Claim the Golden Key</li>
</ul>`,
    solutionCode: `<section>
  <h2>Labyrinth Escape Steps</h2>
  <ol>
    <li>Enter West Gate</li>
    <li>Turn North at Torch 2</li>
    <li>Claim the Golden Key</li>
  </ol>
</section>`,
    hints: [
      'Use <ol> when item order matters.',
      'Include an <h2> inside <section> for structure.',
    ],
    lessonSummary: 'Ordered lists (<ol>) express sequential procedures clearly.',
    testCases: [
      { id: 'll-h2-1', label: '<ol> element', inputDescription: 'Ordered list', expectedOutput: '<ol> present', assertion: { kind: 'hasTag', tag: 'ol' } },
      { id: 'll-h2-2', label: '<li> inside <ol>', inputDescription: 'List nesting', expectedOutput: '<li> inside <ol>', assertion: { kind: 'hasNested', parentTag: 'ol', tag: 'li' } },
    ],
  },
  {
    id: 'll-html-3',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'html',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Repeating Card Grid Markup',
    conceptTag: 'Self-Contained <article> Cards',
    prompt: 'Upgrade generic <div> corridor cards into <article> elements inside a <section class="cards"> container, with valid headings.',
    starterCode: `<div class="cards">
  <div><span>Chamber 1</span></div>
  <div><span>Chamber 2</span></div>
</div>`,
    solutionCode: `<section class="cards">
  <article><h3>Chamber 1</h3><p>Unlocked</p></article>
  <article><h3>Chamber 2</h3><p>Active</p></article>
</section>`,
    hints: [
      'Replace outer <div> with <section class="cards">.',
      'Use <article> with <h3> headings for repeated content cards.',
    ],
    lessonSummary: 'Repeating self-contained items are best represented as <article> elements.',
    testCases: [
      { id: 'll-h3-1', label: '<article> inside <section>', inputDescription: 'Card structure', expectedOutput: '<article> inside <section>', assertion: { kind: 'hasNested', parentTag: 'section', tag: 'article' } },
      { id: 'll-h3-2', label: 'Card heading <h3>', inputDescription: 'Heading present', expectedOutput: '<h3> present', assertion: { kind: 'hasTag', tag: 'h3' } },
    ],
  },
  {
    id: 'll-html-4',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'html',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Serpent’s Ledger Table',
    conceptTag: 'Semantic Table (<thead>, <tbody>, <th>, <td>)',
    prompt: 'Structure the Labyrinth checkpoint timings using a proper <table> with <thead>, <th> headers, and <tbody> data rows.',
    starterCode: `<table>
  <tr><td>Cycle</td><td>Status</td></tr>
  <tr><td>Step 1</td><td>Cleared</td></tr>
</table>`,
    solutionCode: `<table>
  <thead>
    <tr><th>Cycle</th><th>Status</th></tr>
  </thead>
  <tbody>
    <tr><td>Step 1</td><td>Cleared</td></tr>
  </tbody>
</table>`,
    hints: [
      'Wrap the header row inside <thead> and use <th> instead of <td> for column titles.',
      'Wrap data rows inside <tbody>.',
    ],
    lessonSummary: 'Semantic tables separate <thead> (using <th> headers) from <tbody> data rows.',
    testCases: [
      { id: 'll-h4-1', label: '<thead> present', inputDescription: 'Table head', expectedOutput: '<thead>', assertion: { kind: 'hasTag', tag: 'thead' } },
      { id: 'll-h4-2', label: '<th> inside <thead>', inputDescription: 'Header cells', expectedOutput: '<th> inside <thead>', assertion: { kind: 'hasNested', parentTag: 'thead', tag: 'th' } },
    ],
  },

  {
    id: 'll-css-1',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'css',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Unaligned Torch Row',
    conceptTag: 'Flexbox Activation (display: flex)',
    prompt: 'The torches ignore justify-content because display is set to flexbox instead of flex! Fix .torch-row.',
    starterHtmlTemplate: `<div class="torch-row"><span>Torch 1</span><span>Torch 2</span><span>Torch 3</span></div>`,
    starterCode: `.torch-row {
  display: flexbox;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}`,
    solutionCode: `.torch-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}`,
    hints: [
      'Valid CSS uses display: flex, never display: flexbox.',
      'Change flexbox to flex.',
    ],
    lessonSummary: 'Flexbox alignment requires display: flex on the parent container.',
    testCases: [
      { id: 'll-c1-1', label: 'display: flex', inputDescription: 'Valid flex', expectedOutput: 'flex', assertion: { kind: 'hasSelectorProp', selector: '.torch-row', prop: 'display', valueIncludes: 'flex' } },
      { id: 'll-c1-2', label: 'justify-content', inputDescription: 'Spacing', expectedOutput: 'space-between', assertion: { kind: 'hasSelectorProp', selector: '.torch-row', prop: 'justify-content', valueIncludes: 'space-between' } },
    ],
  },
  {
    id: 'll-css-2',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'css',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Crooked Corridor Centering',
    conceptTag: 'Flexbox Main & Cross Axis Alignment',
    prompt: 'Center the Labyrinth sigil both horizontally and vertically inside .corridor-sigil using valid Flexbox properties.',
    starterHtmlTemplate: `<div class="corridor-sigil"><span>SIGIL</span></div>`,
    starterCode: `.corridor-sigil {
  display: flex;
  justify-content: middle;
  align-items: left;
  height: 120px;
  background-color: #162018;
}`,
    solutionCode: `.corridor-sigil {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 120px;
  background-color: #162018;
}`,
    hints: [
      'justify-content: middle is invalid—use center.',
      'Set align-items: center as well.',
    ],
    lessonSummary: 'Center items on both axes with display: flex, justify-content: center, and align-items: center.',
    testCases: [
      { id: 'll-c2-1', label: 'justify-content: center', inputDescription: 'Horizontal center', expectedOutput: 'center', assertion: { kind: 'hasSelectorProp', selector: '.corridor-sigil', prop: 'justify-content', valueIncludes: 'center' } },
      { id: 'll-c2-2', label: 'align-items: center', inputDescription: 'Vertical center', expectedOutput: 'center', assertion: { kind: 'hasSelectorProp', selector: '.corridor-sigil', prop: 'align-items', valueIncludes: 'center' } },
    ],
  },
  {
    id: 'll-css-3',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'css',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Overflowing Pill Trail',
    conceptTag: 'Flex Wrap & Breathing Gap',
    prompt: 'Allow repeating rune items inside .rune-strip to wrap cleanly across narrow corridors instead of overflowing, with a 10px gap.',
    starterHtmlTemplate: `<div class="rune-strip"><span>R1</span><span>R2</span><span>R3</span><span>R4</span></div>`,
    starterCode: `.rune-strip {
  display: flex;
  flex-wrap: nowrap;
}`,
    solutionCode: `.rune-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}`,
    hints: [
      'Change flex-wrap: nowrap to flex-wrap: wrap.',
      'Add gap: 10px so wrapped rows breathe cleanly.',
    ],
    lessonSummary: 'Pair flex-wrap: wrap with gap so repeating flex items never collide or overflow.',
    testCases: [
      { id: 'll-c3-1', label: 'flex-wrap: wrap', inputDescription: 'Wrapping enabled', expectedOutput: 'wrap', assertion: { kind: 'hasSelectorProp', selector: '.rune-strip', prop: 'flex-wrap', valueIncludes: 'wrap' } },
      { id: 'll-c3-2', label: 'gap set', inputDescription: 'Item spacing', expectedOutput: '10px', assertion: { kind: 'hasSelectorProp', selector: '.rune-strip', prop: 'gap' } },
    ],
  },
  {
    id: 'll-css-4',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'css',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Serpent Track Direction',
    conceptTag: 'Column Flex Direction Stack',
    prompt: 'Arrange the Labyrinth checkpoints into a clean vertical stack with display: flex, flex-direction: column, and gap: 12px.',
    starterHtmlTemplate: `<div class="labyrinth-stack"><div>Stage 1</div><div>Stage 2</div></div>`,
    starterCode: `.labyrinth-stack {
  display: block;
  flex-direction: row;
}`,
    solutionCode: `.labyrinth-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background-color: #141C16;
}`,
    hints: [
      'Enable display: flex and set flex-direction: column.',
      'Include gap: 12px for clean vertical rhythm.',
    ],
    lessonSummary: 'Vertical flex stacks combine display: flex, flex-direction: column, and gap.',
    testCases: [
      { id: 'll-c4-1', label: 'display: flex', inputDescription: 'Flex context', expectedOutput: 'flex', assertion: { kind: 'hasSelectorProp', selector: '.labyrinth-stack', prop: 'display', valueIncludes: 'flex' } },
      { id: 'll-c4-2', label: 'flex-direction: column', inputDescription: 'Vertical axis', expectedOutput: 'column', assertion: { kind: 'hasSelectorProp', selector: '.labyrinth-stack', prop: 'flex-direction', valueIncludes: 'column' } },
      { id: 'll-c4-3', label: 'gap spacing', inputDescription: '12px', expectedOutput: '12px', assertion: { kind: 'hasSelectorProp', selector: '.labyrinth-stack', prop: 'gap' } },
    ],
  },

  // ============================================================================
  // BOSS 3: THE INDEX REAPER (array-arena) — HTML & CSS
  // ============================================================================
  {
    id: 'aa-html-1',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'html',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Silent Vault Artwork',
    conceptTag: 'Required Alt Text on Media',
    prompt: 'The Reaper stripped alt attributes from the Arena vault relic <img>. Add meaningful alt text inside <figure>.',
    starterCode: `<figure>
  <img src="/vault-key.png" />
  <figcaption>Vault Relic #01</figcaption>
</figure>`,
    solutionCode: `<figure>
  <img src="/vault-key.png" alt="Golden Vault Key #01" />
  <figcaption>Vault Relic #01</figcaption>
</figure>`,
    hints: [
      'Add alt="..." inside the <img> tag.',
    ],
    lessonSummary: 'Non-empty alt descriptions keep media collections accessible to screen readers.',
    testCases: [
      { id: 'aa-h1-1', label: 'img has alt', inputDescription: 'Alt attribute', expectedOutput: 'alt present', assertion: { kind: 'hasAttr', tag: 'img', attr: 'alt' } },
      { id: 'aa-h1-2', label: 'figcaption in figure', inputDescription: 'Caption pairing', expectedOutput: '<figcaption> inside <figure>', assertion: { kind: 'hasNested', parentTag: 'figure', tag: 'figcaption' } },
    ],
  },
  {
    id: 'aa-html-2',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'html',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Broken Vault Anchors',
    conceptTag: 'Valid Anchor Links & List Containers',
    prompt: 'Fix the unclosed <a> tag, add missing href targets, and place all vault links inside a <ul> list.',
    starterCode: `<div>
  <li><a>Vault 0</li>
  <li><a>Vault 1</a></li>
</div>`,
    solutionCode: `<ul>
  <li><a href="#vault-0">Vault 0</a></li>
  <li><a href="#vault-1">Vault 1</a></li>
</ul>`,
    hints: [
      'Wrap <li> items inside <ul>...</ul>.',
      'Give every <a> an href="..." and close </a> on Vault 0.',
    ],
    lessonSummary: 'Indexed anchor collections need valid href targets and proper <ul><li> structure.',
    testCases: [
      { id: 'aa-h2-1', label: '<li> inside <ul>', inputDescription: 'List nesting', expectedOutput: '<li> inside <ul>', assertion: { kind: 'hasNested', parentTag: 'ul', tag: 'li' } },
      { id: 'aa-h2-2', label: 'a[href]', inputDescription: 'Valid anchor', expectedOutput: 'href present', assertion: { kind: 'hasAttr', tag: 'a', attr: 'href' } },
    ],
  },
  {
    id: 'aa-html-3',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'html',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Vault Data Matrix',
    conceptTag: 'Structured Data Table with Scope',
    prompt: 'Repair the Vault inventory table so column headers use <th scope="col"> inside <thead> and rows sit inside <tbody>.',
    starterCode: `<table>
  <tr><td>Index</td><td>Relic</td></tr>
  <tr><td>0</td><td>Prism Shield</td></tr>
</table>`,
    solutionCode: `<table>
  <thead>
    <tr><th scope="col">Index</th><th scope="col">Relic</th></tr>
  </thead>
  <tbody>
    <tr><td>0</td><td>Prism Shield</td></tr>
  </tbody>
</table>`,
    hints: [
      'Add <thead> and <tbody> sections.',
      'Use <th scope="col"> for column headers.',
    ],
    lessonSummary: 'Adding scope="col" on <th> headers improves screen reader table navigation.',
    testCases: [
      { id: 'aa-h3-1', label: 'th[scope="col"]', inputDescription: 'Accessible header', expectedOutput: 'scope="col"', assertion: { kind: 'hasAttr', tag: 'th', attr: 'scope', valueIncludes: 'col' } },
      { id: 'aa-h3-2', label: '<tbody> present', inputDescription: 'Table body', expectedOutput: '<tbody>', assertion: { kind: 'hasTag', tag: 'tbody' } },
    ],
  },
  {
    id: 'aa-html-4',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'html',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Vault Gallery Showcase',
    conceptTag: 'Accessible Picture & Landmark Archive',
    prompt: 'Assemble an accessible <main> gallery with a heading <h1>, descriptive <figure> containing <img> (with alt) and <figcaption>, plus a return link.',
    starterCode: `<div class="gallery">
  <h1>Array Vaults</h1>
  <img src="/vault.jpg" />
  <a>Back to Map</a>
</div>`,
    solutionCode: `<main class="gallery">
  <h1>Array Vaults</h1>
  <figure>
    <img src="/vault.jpg" alt="Suspended brass memory vaults" />
    <figcaption>Index 0..N-1 Safeguard</figcaption>
  </figure>
  <a href="#map">Back to Map</a>
</main>`,
    hints: [
      'Replace <div class="gallery"> with <main class="gallery">.',
      'Add alt="..." to <img>, wrap it in <figure> with <figcaption>, and add href="#map" to <a>.',
    ],
    lessonSummary: 'Clean figure captions, alt text, href links, and <main> landmarks anchor media galleries.',
    testCases: [
      { id: 'aa-h4-1', label: '<main> landmark', inputDescription: 'Main tag', expectedOutput: '<main>', assertion: { kind: 'hasTag', tag: 'main' } },
      { id: 'aa-h4-2', label: 'img[alt]', inputDescription: 'Alt text', expectedOutput: 'alt present', assertion: { kind: 'hasAttr', tag: 'img', attr: 'alt' } },
      { id: 'aa-h4-3', label: 'a[href]', inputDescription: 'Href link', expectedOutput: 'href present', assertion: { kind: 'hasAttr', tag: 'a', attr: 'href' } },
    ],
  },

  {
    id: 'aa-css-1',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'css',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Shattered Box Sizing',
    conceptTag: 'box-sizing: border-box',
    prompt: 'The vault panel overflows because padding adds to its width! Set box-sizing: border-box and clean padding on .vault-box.',
    starterHtmlTemplate: `<div class="vault-box">Vault 0</div>`,
    starterCode: `.vault-box {
  width: 240px;
  padding: 20px;
  border: 2px solid #D47B3E;
  box-sizing: content-box;
}`,
    solutionCode: `.vault-box {
  width: 240px;
  padding: 20px;
  border: 2px solid #D47B3E;
  box-sizing: border-box;
}`,
    hints: [
      'content-box adds padding and border outside the 240px width.',
      'Change content-box to border-box.',
    ],
    lessonSummary: 'box-sizing: border-box keeps padding and borders inside declared element widths.',
    testCases: [
      { id: 'aa-c1-1', label: 'box-sizing: border-box', inputDescription: 'Box model', expectedOutput: 'border-box', assertion: { kind: 'hasSelectorProp', selector: '.vault-box', prop: 'box-sizing', valueIncludes: 'border-box' } },
    ],
  },
  {
    id: 'aa-css-2',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'css',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Cramped Vault Margins',
    conceptTag: 'Padding vs Margin Geometry',
    prompt: 'Give .vault-card internal breathing room (padding: 18px) and outer separation (margin-bottom: 16px) with rounded corners.',
    starterHtmlTemplate: `<div class="vault-card">Slot A</div><div class="vault-card">Slot B</div>`,
    starterCode: `.vault-card {
  background-color: #161E18;
  border: 1px solid #2E3B30;
  padding: 0px;
}`,
    solutionCode: `.vault-card {
  background-color: #161E18;
  border: 1px solid #2E3B30;
  padding: 18px;
  margin-bottom: 16px;
  border-radius: 10px;
}`,
    hints: [
      'Increase padding from 0px to 18px.',
      'Add margin-bottom: 16px and border-radius: 10px.',
    ],
    lessonSummary: 'Padding creates inner cushion inside a border; margin creates outer space between siblings.',
    testCases: [
      { id: 'aa-c2-1', label: 'Inner padding', inputDescription: '18px', expectedOutput: '18px', assertion: { kind: 'hasSelectorProp', selector: '.vault-card', prop: 'padding', valueIncludes: '18px' } },
      { id: 'aa-c2-2', label: 'Outer margin-bottom', inputDescription: '16px', expectedOutput: '16px', assertion: { kind: 'hasSelectorProp', selector: '.vault-card', prop: 'margin-bottom' } },
    ],
  },
  {
    id: 'aa-css-3',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'css',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Overflowing Vault Container',
    conceptTag: 'Fluid max-width & Overflow Protection',
    prompt: 'Prevent wide vault containers from bursting off small screens by switching rigid width to max-width: 100% and overflow: hidden.',
    starterHtmlTemplate: `<div class="vault-shell"><div class="inner">Vault Content</div></div>`,
    starterCode: `.vault-shell {
  width: 900px;
  box-sizing: border-box;
  border: 1px solid #9FE870;
}`,
    solutionCode: `.vault-shell {
  width: 100%;
  max-width: 640px;
  overflow: hidden;
  box-sizing: border-box;
  padding: 16px;
  border: 1px solid #9FE870;
}`,
    hints: [
      'Combine width: 100% with max-width: 640px so the box shrinks smoothly on narrow viewports.',
      'Add overflow: hidden to clip runaway child elements safely.',
    ],
    lessonSummary: 'Pair width: 100% with max-width to make boxes fluid without overflowing.',
    testCases: [
      { id: 'aa-c3-1', label: 'max-width fluid cap', inputDescription: 'max-width set', expectedOutput: '640px', assertion: { kind: 'hasSelectorProp', selector: '.vault-shell', prop: 'max-width' } },
      { id: 'aa-c3-2', label: 'overflow guard', inputDescription: 'hidden', expectedOutput: 'hidden', assertion: { kind: 'hasSelectorProp', selector: '.vault-shell', prop: 'overflow', valueIncludes: 'hidden' } },
    ],
  },
  {
    id: 'aa-css-4',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'css',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Centered Brass Vault',
    conceptTag: 'Margin Auto Centering & Elevation Shadow',
    prompt: 'Center .brass-vault horizontally using margin: 0 auto, apply border-box sizing, and add subtle elevation box-shadow.',
    starterHtmlTemplate: `<div class="brass-vault">Vault Apex</div>`,
    starterCode: `.brass-vault {
  max-width: 420px;
  padding: 20px;
  background-color: #19211B;
  border: 1px solid #E5A93C;
}`,
    solutionCode: `.brass-vault {
  box-sizing: border-box;
  max-width: 420px;
  margin: 0 auto;
  padding: 20px;
  background-color: #19211B;
  border: 1px solid #E5A93C;
  border-radius: 12px;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.4);
}`,
    hints: [
      'Use margin: 0 auto on a constrained-width block to center it.',
      'Add box-sizing: border-box and box-shadow for clean card framing.',
    ],
    lessonSummary: 'Horizontal block centering pairs max-width with margin: 0 auto.',
    testCases: [
      { id: 'aa-c4-1', label: 'margin: 0 auto', inputDescription: 'Centered block', expectedOutput: '0 auto', assertion: { kind: 'hasSelectorProp', selector: '.brass-vault', prop: 'margin', valueIncludes: 'auto' } },
      { id: 'aa-c4-2', label: 'box-sizing: border-box', inputDescription: 'Border-box', expectedOutput: 'border-box', assertion: { kind: 'hasSelectorProp', selector: '.brass-vault', prop: 'box-sizing', valueIncludes: 'border-box' } },
      { id: 'aa-c4-3', label: 'box-shadow', inputDescription: 'Elevation', expectedOutput: 'shadow', assertion: { kind: 'hasSelectorProp', selector: '.brass-vault', prop: 'box-shadow' } },
    ],
  },

  // ============================================================================
  // BOSS 4: THE LOGIC PHANTOM (logic-dungeon) — HTML & CSS
  // ============================================================================
  {
    id: 'ld-html-1',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'html',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Unbound Form Label',
    conceptTag: 'Label for + Input id Pairing',
    prompt: 'Bind the <label> explicitly to the <input> using matching for="hero-key" and id="hero-key" attributes.',
    starterCode: `<form>
  <label>Dungeon Passcode</label>
  <input type="text" />
  <button type="submit">Unlock</button>
</form>`,
    solutionCode: `<form>
  <label for="hero-key">Dungeon Passcode</label>
  <input id="hero-key" type="text" required />
  <button type="submit">Unlock</button>
</form>`,
    hints: [
      'Add for="hero-key" to <label> and id="hero-key" to <input>.',
    ],
    lessonSummary: 'Explicit <label for="id"> pairing links text labels to form controls for screen readers and click targets.',
    testCases: [
      { id: 'ld-h1-1', label: 'label[for="hero-key"]', inputDescription: 'For attribute', expectedOutput: 'for="hero-key"', assertion: { kind: 'hasAttr', tag: 'label', attr: 'for', valueIncludes: 'hero-key' } },
      { id: 'ld-h1-2', label: 'input[id="hero-key"]', inputDescription: 'Matching id', expectedOutput: 'id="hero-key"', assertion: { kind: 'hasAttr', tag: 'input', attr: 'id', valueIncludes: 'hero-key' } },
    ],
  },
  {
    id: 'ld-html-2',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'html',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Clickable Div Trap',
    conceptTag: 'Native <button> Instead of Div Click Handlers',
    prompt: 'Replace the inaccessible <div onclick="..."> fake button with a native <button type="button"> inside the <form>.',
    starterCode: `<form>
  <label for="seal">Rune Seal</label>
  <input id="seal" type="email" />
  <div onclick="submitSeal()">Cast Rune</div>
</form>`,
    solutionCode: `<form>
  <label for="seal">Rune Seal</label>
  <input id="seal" type="email" required />
  <button type="button">Cast Rune</button>
</form>`,
    hints: [
      'Remove onclick="..." and replace the <div> with <button type="button">Cast Rune</button>.',
    ],
    lessonSummary: 'Native <button> elements provide built-in keyboard focus, Enter/Space activation, and assistive role semantics.',
    testCases: [
      { id: 'ld-h2-1', label: 'Native <button>', inputDescription: 'Button inside form', expectedOutput: '<button> inside <form>', assertion: { kind: 'hasNested', parentTag: 'form', tag: 'button' } },
      { id: 'ld-h2-2', label: 'No inline onclick', inputDescription: 'Clean markup', expectedOutput: 'No onclick=', assertion: { kind: 'forbidsText', forbidden: 'onclick=' } },
    ],
  },
  {
    id: 'ld-html-3',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'html',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Ambiguous Gate Controls',
    conceptTag: 'Fieldset & Legend Form Grouping',
    prompt: 'Group related radio difficulty choices inside <fieldset> with a descriptive <legend> inside the <form>.',
    starterCode: `<form>
  <p>Select Gate</p>
  <label for="g1">Normal</label>
  <input id="g1" type="radio" name="gate" />
</form>`,
    solutionCode: `<form>
  <fieldset>
    <legend>Select Gate</legend>
    <label for="g1">Normal</label>
    <input id="g1" type="radio" name="gate" />
  </fieldset>
</form>`,
    hints: [
      'Wrap the grouped controls in <fieldset>...</fieldset>.',
      'Replace <p>Select Gate</p> with <legend>Select Gate</legend>.',
    ],
    lessonSummary: 'Use <fieldset> and <legend> to give assistive technologies clear context for grouped inputs.',
    testCases: [
      { id: 'ld-h3-1', label: '<fieldset> present', inputDescription: 'Group container', expectedOutput: '<fieldset>', assertion: { kind: 'hasTag', tag: 'fieldset' } },
      { id: 'ld-h3-2', label: '<legend> inside <fieldset>', inputDescription: 'Legend nesting', expectedOutput: '<legend> inside <fieldset>', assertion: { kind: 'hasNested', parentTag: 'fieldset', tag: 'legend' } },
    ],
  },
  {
    id: 'ld-html-4',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'html',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Verified Dungeon Registry',
    conceptTag: 'Full Accessible Multi-Field Form',
    prompt: 'Build a complete accessible form with matched name & email labels, native input types, required attributes, and a submit <button type="submit">.',
    starterCode: `<form>
  <input type="text" placeholder="Name" />
  <input type="text" placeholder="Email" />
  <a>Send</a>
</form>`,
    solutionCode: `<form>
  <label for="adv-name">Adventurer Name</label>
  <input id="adv-name" type="text" required />
  <label for="adv-email">Adventurer Email</label>
  <input id="adv-email" type="email" required />
  <button type="submit">Enter Gate</button>
</form>`,
    hints: [
      'Add <label for="..."> paired with each input id.',
      'Use type="email" for the email field and <button type="submit"> instead of <a>.',
    ],
    lessonSummary: 'Proper input types, required validation, paired labels, and submit buttons prevent user submission errors.',
    testCases: [
      { id: 'ld-h4-1', label: 'Email input type', inputDescription: 'type="email"', expectedOutput: 'email input', assertion: { kind: 'hasAttr', tag: 'input', attr: 'type', valueIncludes: 'email' } },
      { id: 'ld-h4-2', label: 'Label pairing', inputDescription: 'label[for="adv-email"]', expectedOutput: 'for="adv-email"', assertion: { kind: 'hasAttr', tag: 'label', attr: 'for', valueIncludes: 'adv-email' } },
      { id: 'ld-h4-3', label: 'Submit button', inputDescription: 'button[type="submit"]', expectedOutput: 'type="submit"', assertion: { kind: 'hasAttr', tag: 'button', attr: 'type', valueIncludes: 'submit' } },
    ],
  },

  {
    id: 'ld-css-1',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'css',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Broken Breakpoint Rule',
    conceptTag: '@media Breakpoint Syntax',
    prompt: 'Add a valid @media (max-width: 768px) rule so .dungeon-grid collapses to a single 1fr column on mobile.',
    starterHtmlTemplate: `<div class="dungeon-grid"><div>Gate A</div><div>Gate B</div></div>`,
    starterCode: `.dungeon-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}`,
    solutionCode: `.dungeon-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

@media (max-width: 768px) {
  .dungeon-grid {
    grid-template-columns: 1fr;
  }
}`,
    hints: [
      'Write @media (max-width: 768px) { ... } below the desktop rule.',
      'Inside it, set .dungeon-grid { grid-template-columns: 1fr; }.',
    ],
    lessonSummary: 'Media queries adapt multi-column layouts cleanly to smaller viewports.',
    testCases: [
      { id: 'ld-c1-1', label: '@media rule present', inputDescription: 'Responsive query', expectedOutput: '@media', assertion: { kind: 'hasAtRule', atRule: '@media' } },
      { id: 'ld-c1-2', label: '1fr mobile column', inputDescription: 'Mobile track', expectedOutput: '1fr', assertion: { kind: 'hasSelectorProp', selector: '.dungeon-grid', prop: 'grid-template-columns', valueIncludes: '1fr' } },
    ],
  },
  {
    id: 'ld-css-2',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'css',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Phantom Cascade Override',
    conceptTag: 'Specificity & Final Cascade Rule',
    prompt: 'The Phantom broke .gate-btn.primary by overwriting its colors with dull gray! Restore .gate-btn.primary to emerald (#9FE870) background and dark (#0B0F0D) text.',
    starterHtmlTemplate: `<button class="gate-btn primary">Enter</button>`,
    starterCode: `.gate-btn {
  padding: 10px 18px;
  border-radius: 8px;
  background-color: #202821;
  color: #EAE4D3;
}
.gate-btn.primary {
  background-color: #202821;
  color: #8E9B8C;
}`,
    solutionCode: `.gate-btn {
  padding: 10px 18px;
  border-radius: 8px;
  background-color: #202821;
  color: #EAE4D3;
}
.gate-btn.primary {
  background-color: #9FE870;
  color: #0B0F0D;
}`,
    hints: [
      'Set background-color: #9FE870 on .gate-btn.primary.',
      'Set high-contrast dark text color: #0B0F0D on .gate-btn.primary.',
    ],
    lessonSummary: 'Define base component classes before variant modifiers so cascade order stays predictable.',
    testCases: [
      { id: 'ld-c2-1', label: '.gate-btn.primary background', inputDescription: '#9FE870', expectedOutput: '#9FE870', assertion: { kind: 'hasSelectorProp', selector: '.gate-btn.primary', prop: 'background-color', valueIncludes: '#9fe870' } },
      { id: 'ld-c2-2', label: '.gate-btn.primary color', inputDescription: '#0B0F0D', expectedOutput: '#0B0F0D', assertion: { kind: 'hasSelectorProp', selector: '.gate-btn.primary', prop: 'color', valueIncludes: '#0b0f0d' } },
    ],
  },
  {
    id: 'ld-css-3',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'css',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Invisible Interactive Affordance',
    conceptTag: 'Hover Transition & Cursor Affordance',
    prompt: 'Give .oracle-card smooth transition choreography, cursor: pointer, and a crisp :hover border & transform highlight.',
    starterHtmlTemplate: `<div class="oracle-card">Oracle Gate</div>`,
    starterCode: `.oracle-card {
  padding: 16px;
  background-color: #141C16;
  border: 1px solid #2C382E;
}`,
    solutionCode: `.oracle-card {
  padding: 16px;
  background-color: #141C16;
  border: 1px solid #2C382E;
  cursor: pointer;
  transition: transform 0.2s ease;
}
.oracle-card:hover {
  border-color: #9FE870;
  transform: translateY(-2px);
}`,
    hints: [
      'Add cursor: pointer and transition: transform 0.2s ease to .oracle-card.',
      'Add an .oracle-card:hover rule updating border-color or transform.',
    ],
    lessonSummary: 'Clear cursor and transition feedback communicate interactivity without sudden snaps.',
    testCases: [
      { id: 'ld-c3-1', label: 'transition declared', inputDescription: 'Smooth state', expectedOutput: 'transition', assertion: { kind: 'hasSelectorProp', selector: '.oracle-card', prop: 'transition' } },
      { id: 'ld-c3-2', label: ':hover rule transform', inputDescription: 'Hover lift', expectedOutput: 'translateY', assertion: { kind: 'hasSelectorProp', selector: '.oracle-card:hover', prop: 'transform' } },
    ],
  },
  {
    id: 'ld-css-4',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'css',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Responsive Oracle Showcase',
    conceptTag: 'Mobile-First Breakpoint + Typography Fluidity',
    prompt: 'Build .oracle-panel with fluid width, readable max-width, flex layout, and a @media (max-width: 640px) rule stacking items vertically.',
    starterHtmlTemplate: `<div class="oracle-panel"><div>Left</div><div>Right</div></div>`,
    starterCode: `.oracle-panel {
  display: flex;
  gap: 16px;
  padding: 18px;
}`,
    solutionCode: `.oracle-panel {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  max-width: 100%;
  padding: 18px;
  background-color: #131A15;
}

@media (max-width: 640px) {
  .oracle-panel {
    flex-direction: column;
  }
}`,
    hints: [
      'Add max-width: 100% on .oracle-panel.',
      'Inside @media (max-width: 640px), switch flex-direction to column.',
    ],
    lessonSummary: 'Combining max-width: 100% with flex-direction: column media queries prevents mobile overflow.',
    testCases: [
      { id: 'ld-c4-1', label: '@media query', inputDescription: 'Responsive rule', expectedOutput: '@media', assertion: { kind: 'hasAtRule', atRule: '@media' } },
      { id: 'ld-c4-2', label: 'flex-direction: column on mobile', inputDescription: 'Stack', expectedOutput: 'column', assertion: { kind: 'hasSelectorProp', selector: '.oracle-panel', prop: 'flex-direction', valueIncludes: 'column' } },
      { id: 'ld-c4-3', label: 'max-width: 100%', inputDescription: 'Fluid clamp', expectedOutput: '100%', assertion: { kind: 'hasSelectorProp', selector: '.oracle-panel', prop: 'max-width', valueIncludes: '100%' } },
    ],
  },

  // ============================================================================
  // BOSS 5: THE PARAMETER TITAN (function-fortress) — HTML & CSS
  // ============================================================================
  {
    id: 'ff-html-1',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'html',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Citadel Landmark Skeleton',
    conceptTag: 'Header, Main, Footer Landmarks',
    prompt: 'Replace generic <div> wrappers with semantic <header>, <main>, and <footer> landmarks.',
    starterCode: `<div>
  <div><h1>Function Fortress</h1></div>
  <div><p>Clockwork conduits active.</p></div>
  <div><p>Codeverse Seal</p></div>
</div>`,
    solutionCode: `<header>
  <h1>Function Fortress</h1>
</header>
<main>
  <p>Clockwork conduits active.</p>
</main>
<footer>
  <p>Codeverse Seal</p>
</footer>`,
    hints: [
      'Use <header> for top banner, <main> for core content, and <footer> for closing metadata.',
    ],
    lessonSummary: 'Semantic landmark tags divide pages cleanly for browsers and assistive tools.',
    testCases: [
      { id: 'ff-h1-1', label: '<header> present', inputDescription: 'Banner', expectedOutput: '<header>', assertion: { kind: 'hasTag', tag: 'header' } },
      { id: 'ff-h1-2', label: '<main> present', inputDescription: 'Primary content', expectedOutput: '<main>', assertion: { kind: 'hasTag', tag: 'main' } },
      { id: 'ff-h1-3', label: '<footer> present', inputDescription: 'Footer', expectedOutput: '<footer>', assertion: { kind: 'hasTag', tag: 'footer' } },
    ],
  },
  {
    id: 'ff-html-2',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'html',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Nested Navigation Conduit',
    conceptTag: 'Semantic Header Navigation',
    prompt: 'Place an accessible <nav aria-label="Fortress Sections"> containing a <ul> of valid <a href> links inside <header>.',
    starterCode: `<header>
  <span>Citadel</span>
  <div><a>Gears</a><a>Forge</a></div>
</header>`,
    solutionCode: `<header>
  <h1>Citadel</h1>
  <nav aria-label="Fortress Sections">
    <ul>
      <li><a href="#gears">Gears</a></li>
      <li><a href="#forge">Forge</a></li>
    </ul>
  </nav>
</header>`,
    hints: [
      'Wrap the navigation links in <nav aria-label="..."><ul><li><a href="...">...</a></li></ul></nav>.',
    ],
    lessonSummary: 'Labeling <nav> with aria-label differentiates primary navigation regions clearly.',
    testCases: [
      { id: 'ff-h2-1', label: '<nav> inside <header>', inputDescription: 'Nav placement', expectedOutput: '<nav> inside <header>', assertion: { kind: 'hasNested', parentTag: 'header', tag: 'nav' } },
      { id: 'ff-h2-2', label: 'nav[aria-label]', inputDescription: 'Accessible nav label', expectedOutput: 'aria-label', assertion: { kind: 'hasAttr', tag: 'nav', attr: 'aria-label' } },
    ],
  },
  {
    id: 'ff-html-3',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'html',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Article & Aside Architecture',
    conceptTag: 'Primary Article + Complementary Aside',
    prompt: 'Inside <main>, organize the fortress report into an <article> (with <h2>) paired with a complementary <aside> note panel.',
    starterCode: `<main>
  <div><h2>Forge Specs</h2><p>All gears aligned.</p></div>
  <div><p>Tip: Check return paths.</p></div>
</main>`,
    solutionCode: `<main>
  <article>
    <h2>Forge Specs</h2>
    <p>All gears aligned.</p>
  </article>
  <aside>
    <p>Tip: Check return paths.</p>
  </aside>
</main>`,
    hints: [
      'Use <article> for standalone technical specs and <aside> for side notes inside <main>.',
    ],
    lessonSummary: '<article> represents self-contained content; <aside> marks tangential notes or callouts.',
    testCases: [
      { id: 'ff-h3-1', label: '<article> inside <main>', inputDescription: 'Article', expectedOutput: '<article> inside <main>', assertion: { kind: 'hasNested', parentTag: 'main', tag: 'article' } },
      { id: 'ff-h3-2', label: '<aside> inside <main>', inputDescription: 'Aside', expectedOutput: '<aside> inside <main>', assertion: { kind: 'hasNested', parentTag: 'main', tag: 'aside' } },
    ],
  },
  {
    id: 'ff-html-4',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'html',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Titan’s Blueprint Page',
    conceptTag: 'Full Semantic Page Composition',
    prompt: 'Assemble a full semantic page with <header> (containing <nav>), <main> (containing <section> and <article>), and <footer>.',
    starterCode: `<div>
  <h1>Titan Core</h1>
  <p>Blueprints pending...</p>
</div>`,
    solutionCode: `<header>
  <h1>Titan Core</h1>
  <nav aria-label="Primary">
    <a href="#blueprints">Blueprints</a>
  </nav>
</header>
<main>
  <section>
    <h2>Conduit Overview</h2>
    <article>
      <h3>Primary Turbine</h3>
      <p>Operating at optimal ratio.</p>
    </article>
  </section>
</main>
<footer>
  <p>Function Fortress Restored</p>
</footer>`,
    hints: [
      'Include <header>, <nav>, <main>, <section>, <article>, and <footer>.',
    ],
    lessonSummary: 'Rich semantic landmarks make every page region machine-readable and cleanly navigable.',
    testCases: [
      { id: 'ff-h4-1', label: '<nav> inside <header>', inputDescription: 'Header nav', expectedOutput: '<nav> inside <header>', assertion: { kind: 'hasNested', parentTag: 'header', tag: 'nav' } },
      { id: 'ff-h4-2', label: '<article> inside <section>', inputDescription: 'Section article', expectedOutput: '<article> inside <section>', assertion: { kind: 'hasNested', parentTag: 'section', tag: 'article' } },
      { id: 'ff-h4-3', label: '<footer> landmark', inputDescription: 'Footer', expectedOutput: '<footer>', assertion: { kind: 'hasTag', tag: 'footer' } },
    ],
  },

  {
    id: 'ff-css-1',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'css',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Grid Track Repair',
    conceptTag: 'CSS Grid (display: grid + fr tracks)',
    prompt: 'Enable display: grid and define two equal columns (grid-template-columns: 1fr 1fr) with a 16px gap on .forge-grid.',
    starterHtmlTemplate: `<div class="forge-grid"><div>Conduit 1</div><div>Conduit 2</div></div>`,
    starterCode: `.forge-grid {
  display: block;
  gap: 16px;
}`,
    solutionCode: `.forge-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}`,
    hints: [
      'Set display: grid on .forge-grid.',
      'Add grid-template-columns: 1fr 1fr.',
    ],
    lessonSummary: 'Two-dimensional CSS grids pair display: grid with fr track definitions.',
    testCases: [
      { id: 'ff-c1-1', label: 'display: grid', inputDescription: 'Grid mode', expectedOutput: 'grid', assertion: { kind: 'hasSelectorProp', selector: '.forge-grid', prop: 'display', valueIncludes: 'grid' } },
      { id: 'ff-c1-2', label: '1fr 1fr tracks', inputDescription: 'Columns', expectedOutput: '1fr 1fr', assertion: { kind: 'hasSelectorProp', selector: '.forge-grid', prop: 'grid-template-columns', valueIncludes: '1fr' } },
    ],
  },
  {
    id: 'ff-css-2',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'css',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Drifting Corner Badge',
    conceptTag: 'position: relative + absolute Anchoring',
    prompt: 'Anchor .seal-badge to the top-right corner inside .conduit-card by making .conduit-card position: relative and .seal-badge position: absolute.',
    starterHtmlTemplate: `<div class="conduit-card"><span class="seal-badge">OK</span><p>Turbine</p></div>`,
    starterCode: `.conduit-card {
  padding: 20px;
  background-color: #151D17;
}
.seal-badge {
  top: 10px;
  right: 10px;
  background-color: #9FE870;
  color: #0B0F0D;
}`,
    solutionCode: `.conduit-card {
  position: relative;
  padding: 20px;
  background-color: #151D17;
}
.seal-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 4px 8px;
  background-color: #9FE870;
  color: #0B0F0D;
}`,
    hints: [
      'Give the parent .conduit-card position: relative so absolute offsets stay inside the card.',
      'Give .seal-badge position: absolute.',
    ],
    lessonSummary: 'position: absolute positions relative to the nearest positioned (relative) ancestor.',
    testCases: [
      { id: 'ff-c2-1', label: 'Parent position: relative', inputDescription: 'Anchor frame', expectedOutput: 'relative', assertion: { kind: 'hasSelectorProp', selector: '.conduit-card', prop: 'position', valueIncludes: 'relative' } },
      { id: 'ff-c2-2', label: 'Badge position: absolute', inputDescription: 'Corner pin', expectedOutput: 'absolute', assertion: { kind: 'hasSelectorProp', selector: '.seal-badge', prop: 'position', valueIncludes: 'absolute' } },
    ],
  },
  {
    id: 'ff-css-3',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'css',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Spanning Titan Banner',
    conceptTag: 'Grid Column Spanning & Auto Columns',
    prompt: 'Create a 3-column .citadel-grid and make .hero-banner span across all 3 columns using grid-column: 1 / -1.',
    starterHtmlTemplate: `<div class="citadel-grid"><div class="hero-banner">Citadel Core</div><div>A</div><div>B</div><div>C</div></div>`,
    starterCode: `.citadel-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
}
.hero-banner {
  background-color: #1A241C;
  padding: 14px;
}`,
    solutionCode: `.citadel-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
}
.hero-banner {
  grid-column: 1 / -1;
  background-color: #1A241C;
  padding: 14px;
}`,
    hints: [
      'grid-column: 1 / -1 spans from the first grid line to the final grid line.',
    ],
    lessonSummary: 'Use grid-column: 1 / -1 to make banners span full grid width regardless of column count.',
    testCases: [
      { id: 'ff-c3-1', label: '3-column grid', inputDescription: 'grid-template-columns', expectedOutput: '1fr 1fr 1fr', assertion: { kind: 'hasSelectorProp', selector: '.citadel-grid', prop: 'grid-template-columns', valueIncludes: '1fr' } },
      { id: 'ff-c3-2', label: 'Full-span banner', inputDescription: 'grid-column: 1 / -1', expectedOutput: '1 / -1', assertion: { kind: 'hasSelectorProp', selector: '.hero-banner', prop: 'grid-column', valueIncludes: '1 / -1' } },
    ],
  },
  {
    id: 'ff-css-4',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'css',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Layered Citadel Sticky Bar',
    conceptTag: 'Sticky Header + z-index Layering + Grid',
    prompt: 'Anchor .citadel-bar at top: 0 with position: sticky and z-index: 20, above a 2-column .blueprint-grid.',
    starterHtmlTemplate: `<header class="citadel-bar">Sticky Forge</header><div class="blueprint-grid"><div>Plan A</div><div>Plan B</div></div>`,
    starterCode: `.citadel-bar {
  background-color: #101612;
  padding: 12px;
}
.blueprint-grid {
  display: block;
}`,
    solutionCode: `.citadel-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  background-color: #101612;
  padding: 12px;
  border: 1px solid #9FE870;
}
.blueprint-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}`,
    hints: [
      'Sticky positioning needs both position: sticky and top: 0, plus z-index to float above grid cards.',
      'Enable display: grid and grid-template-columns on .blueprint-grid.',
    ],
    lessonSummary: 'Sticky bars require top offset and explicit z-index to remain above scrolled grid content.',
    testCases: [
      { id: 'ff-c4-1', label: 'position: sticky', inputDescription: 'Sticky bar', expectedOutput: 'sticky', assertion: { kind: 'hasSelectorProp', selector: '.citadel-bar', prop: 'position', valueIncludes: 'sticky' } },
      { id: 'ff-c4-2', label: 'z-index set', inputDescription: 'Stack order', expectedOutput: '20', assertion: { kind: 'hasSelectorProp', selector: '.citadel-bar', prop: 'z-index' } },
      { id: 'ff-c4-3', label: '.blueprint-grid display: grid', inputDescription: 'Grid layout', expectedOutput: 'grid', assertion: { kind: 'hasSelectorProp', selector: '.blueprint-grid', prop: 'display', valueIncludes: 'grid' } },
    ],
  },

  // ============================================================================
  // BOSS 6: THE STACK OVERLORD (recursion-realm) — HTML & CSS
  // ============================================================================
  {
    id: 'rr-html-1',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'html',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Accessible Icon Button',
    conceptTag: 'ARIA Label for Icon-Only Buttons',
    prompt: 'The Overlord stripped text from an icon button. Add aria-label="Close Mirror Spire" and explicit type="button".',
    starterCode: `<header>
  <button><span>✕</span></button>
</header>`,
    solutionCode: `<header>
  <button type="button" aria-label="Close Mirror Spire">
    <span aria-hidden="true">✕</span>
  </button>
</header>`,
    hints: [
      'Icon-only buttons need an aria-label="..." so screen readers know their action.',
      'Hide decorative symbols with aria-hidden="true".',
    ],
    lessonSummary: 'Provide aria-label on icon buttons and mark decorative glyphs aria-hidden="true".',
    testCases: [
      { id: 'rr-h1-1', label: 'button[aria-label]', inputDescription: 'Accessible name', expectedOutput: 'aria-label', assertion: { kind: 'hasAttr', tag: 'button', attr: 'aria-label' } },
      { id: 'rr-h1-2', label: 'button[type="button"]', inputDescription: 'Explicit type', expectedOutput: 'type="button"', assertion: { kind: 'hasAttr', tag: 'button', attr: 'type', valueIncludes: 'button' } },
    ],
  },
  {
    id: 'rr-html-2',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'html',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Broken Heading Hierarchy',
    conceptTag: 'Sequential Heading Levels (h1 -> h2 -> h3)',
    prompt: 'Restore clean document outline order inside <main>: start with <h1>, followed by <section><h2> and <h3>.',
    starterCode: `<main>
  <h3>Mirror Spire</h3>
  <h4>Recursive Echo</h4>
</main>`,
    solutionCode: `<main>
  <h1>Mirror Spire</h1>
  <section>
    <h2>Recursive Echo</h2>
    <h3>Base Case Chamber</h3>
  </section>
</main>`,
    hints: [
      'A page <main> should begin with <h1>, then step down sequentially to <h2> and <h3> without skipping levels.',
    ],
    lessonSummary: 'Heading levels should descend sequentially (h1 -> h2 -> h3) without skipping ranks.',
    testCases: [
      { id: 'rr-h2-1', label: '<h1> present', inputDescription: 'Primary heading', expectedOutput: '<h1>', assertion: { kind: 'hasTag', tag: 'h1' } },
      { id: 'rr-h2-2', label: '<h2> inside <section>', inputDescription: 'Subheading', expectedOutput: '<h2> inside <section>', assertion: { kind: 'hasNested', parentTag: 'section', tag: 'h2' } },
    ],
  },
  {
    id: 'rr-html-3',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'html',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Live Status Announcement',
    conceptTag: 'ARIA Live Regions & Skip Navigation',
    prompt: 'Add a skip link <a href="#spire-main"> and an accessible status region <div role="status" aria-live="polite"> inside <main>.',
    starterCode: `<header>
  <a>Skip to content</a>
</header>
<main id="spire-main">
  <h1>Overlord Arena</h1>
  <div>Stack Synchronized</div>
</main>`,
    solutionCode: `<header>
  <a href="#spire-main">Skip to content</a>
</header>
<main id="spire-main">
  <h1>Overlord Arena</h1>
  <div role="status" aria-live="polite">Stack Synchronized</div>
</main>`,
    hints: [
      'Give the skip link href="#spire-main".',
      'Add role="status" and aria-live="polite" to the status announcement element.',
    ],
    lessonSummary: 'Skip links accelerate keyboard navigation and aria-live="polite" announces dynamic updates accessibly.',
    testCases: [
      { id: 'rr-h3-1', label: 'Skip link href', inputDescription: '#spire-main', expectedOutput: 'href="#spire-main"', assertion: { kind: 'hasAttr', tag: 'a', attr: 'href', valueIncludes: '#spire-main' } },
      { id: 'rr-h3-2', label: 'aria-live="polite"', inputDescription: 'Live region', expectedOutput: 'polite', assertion: { kind: 'hasAttr', tag: 'div', attr: 'aria-live', valueIncludes: 'polite' } },
    ],
  },
  {
    id: 'rr-html-4',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'html',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Crown of Accessible Craft',
    conceptTag: 'Complete Accessible Landmark + Media + Form',
    prompt: 'Purify the Mirror Spire’s final gate: combine <header>/<nav>, <main> with <img alt>, a labeled input form, and <footer> with zero inline onclick handlers.',
    starterCode: `<div>
  <img src="/spire.jpg" />
  <input type="text" />
  <div onclick="finish()">Finish</div>
</div>`,
    solutionCode: `<header>
  <h1>Codeverse Restored</h1>
  <nav aria-label="Realm Exit">
    <a href="#base">Return to Sanctuary</a>
  </nav>
</header>
<main>
  <figure>
    <img src="/spire.jpg" alt="Illuminated Recursion Spire restored in golden light" />
    <figcaption>Final Seal Unlocked</figcaption>
  </figure>
  <form>
    <label for="oath">Debugger Oath</label>
    <input id="oath" type="text" required />
    <button type="submit">Seal Codeverse</button>
  </form>
</main>
<footer>
  <p>Peace across all six kingdoms.</p>
</footer>`,
    hints: [
      'Include semantic landmarks (<header>, <nav>, <main>, <footer>), alt on <img>, <label for> paired with <input id>, and a real <button>.',
    ],
    lessonSummary: 'Accessible HTML weaves semantic landmarks, descriptive media, paired forms, and native interactive controls together.',
    testCases: [
      { id: 'rr-h4-1', label: 'img[alt] accessible', inputDescription: 'Image alt', expectedOutput: 'alt present', assertion: { kind: 'hasAttr', tag: 'img', attr: 'alt' } },
      { id: 'rr-h4-2', label: 'label[for="oath"]', inputDescription: 'Form label', expectedOutput: 'for="oath"', assertion: { kind: 'hasAttr', tag: 'label', attr: 'for', valueIncludes: 'oath' } },
      { id: 'rr-h4-3', label: 'No onclick handlers', inputDescription: 'Native buttons', expectedOutput: 'No onclick=', assertion: { kind: 'forbidsText', forbidden: 'onclick=' } },
    ],
  },

  {
    id: 'rr-css-1',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'css',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Frozen Hover Lift',
    conceptTag: 'GPU Transform & Transition',
    prompt: 'Add smooth transition choreography and a subtle translateY(-3px) hover transform to .spire-tile.',
    starterHtmlTemplate: `<div class="spire-tile">Mirror Tile</div>`,
    starterCode: `.spire-tile {
  padding: 16px;
  background-color: #151E17;
  border: 1px solid #2E3D30;
}`,
    solutionCode: `.spire-tile {
  padding: 16px;
  background-color: #151E17;
  border: 1px solid #2E3D30;
  transition: transform 0.25s ease;
  cursor: pointer;
}
.spire-tile:hover {
  transform: translateY(-3px);
  border-color: #9FE870;
}`,
    hints: [
      'Declare transition on .spire-tile and transform: translateY(-3px) on .spire-tile:hover.',
    ],
    lessonSummary: 'Animating transform keeps GPU-composited transitions silky smooth.',
    testCases: [
      { id: 'rr-c1-1', label: 'transition declared', inputDescription: 'Smooth timing', expectedOutput: 'transition', assertion: { kind: 'hasSelectorProp', selector: '.spire-tile', prop: 'transition' } },
      { id: 'rr-c1-2', label: 'hover transform', inputDescription: 'translateY', expectedOutput: 'translateY', assertion: { kind: 'hasSelectorProp', selector: '.spire-tile:hover', prop: 'transform' } },
    ],
  },
  {
    id: 'rr-css-2',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'css',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Pulsing Spire Rune',
    conceptTag: '@keyframes Loop Animation',
    prompt: 'Define a @keyframes pulseRune animation and bind it via animation: pulseRune 2.5s ease-in-out infinite on .spire-rune.',
    starterHtmlTemplate: `<div class="spire-rune">RUNE</div>`,
    starterCode: `.spire-rune {
  padding: 14px;
  background-color: #18261B;
  border: 1px solid #9FE870;
}`,
    solutionCode: `@keyframes pulseRune {
  0% {
    opacity: 0.7;
    transform: scale(0.98);
  }
  50% {
    opacity: 1;
    transform: scale(1.02);
  }
  100% {
    opacity: 0.7;
    transform: scale(0.98);
  }
}

.spire-rune {
  padding: 14px;
  background-color: #18261B;
  border: 1px solid #9FE870;
  animation: pulseRune 2.5s ease-in-out infinite;
}`,
    hints: [
      'Create @keyframes pulseRune animating opacity and transform.',
      'Apply animation: pulseRune 2.5s ease-in-out infinite; to .spire-rune.',
    ],
    lessonSummary: '@keyframes orchestrate repeating opacity and transform pulses cleanly.',
    testCases: [
      { id: 'rr-c2-1', label: '@keyframes defined', inputDescription: 'Keyframe block', expectedOutput: '@keyframes', assertion: { kind: 'hasAtRule', atRule: '@keyframes' } },
      { id: 'rr-c2-2', label: 'animation property', inputDescription: 'Bound to rune', expectedOutput: 'pulseRune', assertion: { kind: 'hasSelectorProp', selector: '.spire-rune', prop: 'animation', valueIncludes: 'pulserune' } },
    ],
  },
  {
    id: 'rr-css-3',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'css',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Accessible Motion Guard',
    conceptTag: '@media (prefers-reduced-motion: reduce)',
    prompt: 'Respect vestibular accessibility by adding @media (prefers-reduced-motion: reduce) to disable animation on .orbit-orb.',
    starterHtmlTemplate: `<div class="orbit-orb">Orb</div>`,
    starterCode: `@keyframes orbit {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.orbit-orb {
  padding: 14px;
  animation: orbit 4s linear infinite;
}`,
    solutionCode: `@keyframes orbit {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.orbit-orb {
  padding: 14px;
  animation: orbit 4s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .orbit-orb {
    animation: none;
  }
}`,
    hints: [
      'Wrap `.orbit-orb { animation: none; }` inside `@media (prefers-reduced-motion: reduce)`.',
    ],
    lessonSummary: 'Always honor prefers-reduced-motion so sensitive visitors see calm static interfaces.',
    testCases: [
      { id: 'rr-c3-1', label: '@media reduced-motion', inputDescription: 'Media query', expectedOutput: '@media', assertion: { kind: 'hasAtRule', atRule: '@media' } },
      { id: 'rr-c3-2', label: 'animation: none fallback', inputDescription: 'Disabled motion', expectedOutput: 'none', assertion: { kind: 'hasSelectorProp', selector: '.orbit-orb', prop: 'animation', valueIncludes: 'none' } },
    ],
  },
  {
    id: 'rr-css-4',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'css',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Crown of Kinetic Harmony',
    conceptTag: 'Complete Responsive + Animated Component',
    prompt: 'Unify .crown-stage with display: flex, smooth transition, @keyframes crownGlow, and a @media (max-width: 640px) responsive stack.',
    starterHtmlTemplate: `<div class="crown-stage"><div>Orb</div><div>Crown</div></div>`,
    starterCode: `.crown-stage {
  padding: 20px;
  background-color: #141D16;
}`,
    solutionCode: `@keyframes crownGlow {
  0% { opacity: 0.85; }
  50% { opacity: 1; }
  100% { opacity: 0.85; }
}

.crown-stage {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background-color: #141D16;
  border: 1px solid #9FE870;
  border-radius: 12px;
  transition: transform 0.25s ease;
  animation: crownGlow 3s ease-in-out infinite;
}

@media (max-width: 640px) {
  .crown-stage {
    flex-direction: column;
  }
}`,
    hints: [
      'Add @keyframes crownGlow, display: flex + transition on .crown-stage, and @media (max-width: 640px) stacking.',
    ],
    lessonSummary: 'Master-level CSS unifies responsive grids, accessible contrast, and smooth GPU-composited motion.',
    testCases: [
      { id: 'rr-c4-1', label: '@keyframes crownGlow', inputDescription: 'Animation', expectedOutput: '@keyframes', assertion: { kind: 'hasAtRule', atRule: '@keyframes' } },
      { id: 'rr-c4-2', label: '@media responsive rule', inputDescription: 'Breakpoint', expectedOutput: '@media', assertion: { kind: 'hasAtRule', atRule: '@media' } },
      { id: 'rr-c4-3', label: 'display: flex', inputDescription: 'Flex container', expectedOutput: 'flex', assertion: { kind: 'hasSelectorProp', selector: '.crown-stage', prop: 'display', valueIncludes: 'flex' } },
    ],
  },
];
