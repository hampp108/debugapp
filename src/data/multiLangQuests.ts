import { KingdomId, MonsterId, QUESTS as JAVA_BASE_QUESTS } from './gameWorld';
import { LanguageId, TestCase } from '../engine/types';

export interface MultiLangQuest {
  id: string;
  language: LanguageId;
  kingdomId: KingdomId;
  topic: string;
  codeName: string;
  title: string;
  monsterId: MonsterId;
  difficulty: 'Novice' | 'Apprentice' | 'Adept' | 'Master';
  xpReward: number;
  expectedBugType: 'syntax' | 'runtime' | 'logical' | 'markup' | 'style';
  isBoss?: boolean;
  storyIntro: string;
  objective: string;
  hints: string[];
  starterCode: string;
  solutionCode: string;
  /** Used by CSS challenges to render a live preview against an HTML skeleton */
  starterHtmlTemplate?: string;
  lessonSummary: string;
  testCases: TestCase[];
}

export interface LanguageBestiaryExample {
  language: LanguageId;
  buggyCode: string;
  correctedCode: string;
  explanation: string;
}

export interface MultiLangMonster {
  id: MonsterId;
  name: string;
  title: string;
  errorCategory: string;
  difficulty: 'Common' | 'Uncommon' | 'Rare' | 'Boss';
  applicableLanguages: LanguageId[];
  kingdomId: KingdomId;
  lore: string;
  weakness: string;
  examplesByLanguage: LanguageBestiaryExample[];
  relatedQuestIds: string[];
}

const JAVA_QUESTS: MultiLangQuest[] = JAVA_BASE_QUESTS.map((q) => ({
  id: q.id,
  language: 'java',
  kingdomId: q.kingdomId,
  topic:
    q.kingdomId === 'syntax-forest'
      ? 'Variables & Syntax'
      : q.kingdomId === 'loop-labyrinth'
      ? 'Loops & Bounds'
      : q.kingdomId === 'array-arena'
      ? 'Arrays & Exceptions'
      : q.kingdomId === 'logic-dungeon'
      ? 'Conditions & Operators'
      : q.kingdomId === 'function-fortress'
      ? 'Methods & Precision'
      : 'Recursion & Stack',
  codeName: q.codeName,
  title: q.title,
  monsterId: q.monsterId,
  difficulty: q.difficulty,
  xpReward: q.xpReward,
  expectedBugType: q.expectedBugType,
  isBoss: q.id === 'quest-rr-1' || q.id === 'quest-rr-2',
  storyIntro: q.storyIntro,
  objective: q.objective,
  hints: q.hints,
  starterCode: q.starterCode,
  solutionCode: q.solutionCode,
  lessonSummary: q.lessonSummary,
  testCases: q.testCases,
}));

const JAVASCRIPT_QUESTS: MultiLangQuest[] = [
  {
    id: 'js-sf-1',
    language: 'javascript',
    kingdomId: 'syntax-forest',
    topic: 'Variables & ReferenceError',
    codeName: 'JS Trial 01',
    title: 'The Unbound Identifier',
    monsterId: 'syntax-goblin',
    difficulty: 'Novice',
    xpReward: 120,
    expectedBugType: 'runtime',
    storyIntro:
      'In the forest observatory, a Syntax Goblin erased the variable declaration before heroTitle was printed, causing a ReferenceError.',
    objective: 'Declare const heroTitle = "Debugger"; and fix the syntax so greetHero() prints "Welcome, Debugger".',
    hints: [
      'Using an undeclared variable in strict mode throws a ReferenceError.',
      'Declare const heroTitle = "Debugger"; before returning.',
    ],
    starterCode: `function greetHero() {
  return "Welcome, " + heroTitle;
}
console.log(greetHero());`,
    solutionCode: `function greetHero() {
  const heroTitle = "Debugger";
  return "Welcome, " + heroTitle;
}
console.log(greetHero());`,
    lessonSummary:
      'Always declare JavaScript variables with const or let before reading them to prevent ReferenceError.',
    testCases: [
      {
        id: 'js-sf1-t1',
        label: 'Greeting Output',
        inputDescription: 'greetHero()',
        expectedOutput: 'Welcome, Debugger',
      },
    ],
  },
  {
    id: 'js-ll-1',
    language: 'javascript',
    kingdomId: 'loop-labyrinth',
    topic: 'Loops & Infinite Guards',
    codeName: 'JS Trial 02',
    title: 'Lanterns of the Corridor',
    monsterId: 'infinite-loop-monster',
    difficulty: 'Apprentice',
    xpReward: 150,
    expectedBugType: 'logical',
    storyIntro:
      'A JavaScript loop counts lantern beacons from 1 to n, yet skips n because the condition stops one step early.',
    objective: 'Fix sumBeacons(n) so it sums 1 through n inclusive.',
    hints: [
      'Notice the loop condition i < n stops before reaching n.',
      'Change i < n to i <= n.',
    ],
    starterCode: `function sumBeacons(n) {
  let total = 0;
  for (let i = 1; i < n; i++) {
    total += i;
  }
  return total;
}`,
    solutionCode: `function sumBeacons(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total += i;
  }
  return total;
}`,
    lessonSummary:
      'Verify loop boundary operators (< vs <=) against small inputs like n = 1 and n = 4.',
    testCases: [
      {
        id: 'js-ll1-t1',
        label: 'sumBeacons(4)',
        inputDescription: 'n = 4 (1+2+3+4)',
        harnessCall: 'console.log(sumBeacons(4));',
        expectedOutput: '10',
      },
      {
        id: 'js-ll1-t2',
        label: 'sumBeacons(1)',
        inputDescription: 'n = 1',
        harnessCall: 'console.log(sumBeacons(1));',
        expectedOutput: '1',
      },
    ],
  },
  {
    id: 'js-aa-1',
    language: 'javascript',
    kingdomId: 'array-arena',
    topic: 'Arrays & .map()',
    codeName: 'JS Trial 03',
    title: 'Hollow Array Mapping',
    monsterId: 'null-pointer-beast',
    difficulty: 'Adept',
    xpReward: 180,
    expectedBugType: 'logical',
    storyIntro:
      'An array transformation uses .map() without returning a value inside the block, turning every rune into undefined.',
    objective: 'Return num * 2 inside doubleRunes(arr) so [2, 5, 8] becomes [4,10,16].',
    hints: [
      'When using curly braces { } in an arrow function, you must explicitly write return.',
      'Write: return num * 2;',
    ],
    starterCode: `function doubleRunes(arr) {
  return arr.map((num) => {
    num * 2;
  });
}`,
    solutionCode: `function doubleRunes(arr) {
  return arr.map((num) => {
    return num * 2;
  });
}`,
    lessonSummary:
      'In JavaScript, arrow functions with { ... } block bodies return undefined unless an explicit return statement is present.',
    testCases: [
      {
        id: 'js-aa1-t1',
        label: 'doubleRunes([2, 5, 8])',
        inputDescription: 'arr = [2, 5, 8]',
        harnessCall: 'console.log(doubleRunes([2, 5, 8]));',
        expectedOutput: '[4,10,16]',
      },
      {
        id: 'js-aa1-t2',
        label: 'doubleRunes([1, 3])',
        inputDescription: 'arr = [1, 3]',
        harnessCall: 'console.log(doubleRunes([1, 3]));',
        expectedOutput: '[2,6]',
      },
    ],
  },
  {
    id: 'js-ld-1',
    language: 'javascript',
    kingdomId: 'logic-dungeon',
    topic: 'Conditions & Strict Equality',
    codeName: 'JS Trial 04',
    title: 'Mirage of Loose Equality',
    monsterId: 'logic-glitch',
    difficulty: 'Adept',
    xpReward: 200,
    expectedBugType: 'logical',
    storyIntro:
      'In Logic Dungeon, loose equality (==) coerces boolean true to 1 and string "1" to 1, tricking the gatekeeper.',
    objective: 'Use strict equality (===) and && so verifyAccess(pin, isActive) only opens for numeric 42 and active true.',
    hints: [
      '== performs type coercion ("42" == 42 is true!).',
      'Use === to compare both value and type.',
    ],
    starterCode: `function verifyAccess(pin, isActive) {
  if (pin == 42 && isActive == true) {
    return "OPEN";
  }
  return "LOCKED";
}`,
    solutionCode: `function verifyAccess(pin, isActive) {
  if (pin === 42 && isActive === true) {
    return "OPEN";
  }
  return "LOCKED";
}`,
    lessonSummary:
      'Prefer strict equality (===) in JavaScript so strings like "42" or numbers like 1 are never coerced unexpectedly.',
    testCases: [
      {
        id: 'js-ld1-t1',
        label: 'Numeric PIN 42 + active',
        inputDescription: 'pin = 42, isActive = true',
        harnessCall: 'console.log(verifyAccess(42, true));',
        expectedOutput: 'OPEN',
      },
      {
        id: 'js-ld1-t2',
        label: 'String PIN "42" rejected',
        inputDescription: 'pin = "42", isActive = true',
        harnessCall: 'console.log(verifyAccess("42", true));',
        expectedOutput: 'LOCKED',
      },
      {
        id: 'js-ld1-t3',
        label: 'Number 1 isActive rejected',
        inputDescription: 'pin = 42, isActive = 1',
        harnessCall: 'console.log(verifyAccess(42, 1));',
        expectedOutput: 'LOCKED',
      },
    ],
  },
  {
    id: 'js-ff-1',
    language: 'javascript',
    kingdomId: 'function-fortress',
    topic: 'Objects & Properties',
    codeName: 'JS Trial 05',
    title: 'The Shattered Relic Object',
    monsterId: 'null-pointer-beast',
    difficulty: 'Adept',
    xpReward: 220,
    expectedBugType: 'runtime',
    storyIntro:
      'A citadel forge reads hero.stats.power even when stats is undefined, crashing with a TypeError.',
    objective: 'Guard getHeroPower(hero) with optional chaining or null checks so missing stats safely return 0.',
    hints: [
      'Accessing .power on undefined throws TypeError.',
      'Use hero?.stats?.power ?? 0 or check if (hero && hero.stats).',
    ],
    starterCode: `function getHeroPower(hero) {
  return hero.stats.power;
}`,
    solutionCode: `function getHeroPower(hero) {
  return hero?.stats?.power ?? 0;
}`,
    lessonSummary:
      'Use optional chaining (?.) and nullish coalescing (??) to guard nested object property access in JavaScript.',
    testCases: [
      {
        id: 'js-ff1-t1',
        label: 'Complete Hero Object',
        inputDescription: '{ stats: { power: 85 } }',
        harnessCall: 'console.log(getHeroPower({ stats: { power: 85 } }));',
        expectedOutput: '85',
      },
      {
        id: 'js-ff1-t2',
        label: 'Missing Stats Object',
        inputDescription: '{}',
        harnessCall: 'console.log(getHeroPower({}));',
        expectedOutput: '0',
      },
    ],
  },
  {
    id: 'js-rr-1',
    language: 'javascript',
    kingdomId: 'recursion-realm',
    topic: 'Recursion & Call Stack',
    codeName: 'JS Boss Trial',
    title: 'Hydra of the JS Stack',
    monsterId: 'recursion-hydra',
    difficulty: 'Master',
    xpReward: 280,
    expectedBugType: 'runtime',
    isBoss: true,
    storyIntro:
      'At the pinnacle of the JS Realm, powerSum(n) recurses forever without a base case, overflowing the V8 call stack.',
    objective: 'Add a base case (if (n <= 0) return 0;) so powerSum(n) computes 1 + 2 + ... + n cleanly.',
    hints: [
      'Recursive functions must stop when n reaches 0 or 1.',
      'Insert if (n <= 0) return 0; at the top of powerSum.',
    ],
    starterCode: `function powerSum(n) {
  return n + powerSum(n - 1);
}`,
    solutionCode: `function powerSum(n) {
  if (n <= 0) {
    return 0;
  }
  return n + powerSum(n - 1);
}`,
    lessonSummary:
      'Every recursive JavaScript function needs a base case to prevent RangeError: Maximum call stack size exceeded.',
    testCases: [
      {
        id: 'js-rr1-t1',
        label: 'powerSum(5)',
        inputDescription: 'n = 5 (expected 15)',
        harnessCall: 'console.log(powerSum(5));',
        expectedOutput: '15',
      },
      {
        id: 'js-rr1-t2',
        label: 'powerSum(0)',
        inputDescription: 'n = 0 (base case)',
        harnessCall: 'console.log(powerSum(0));',
        expectedOutput: '0',
      },
    ],
  },
];

const PYTHON_QUESTS: MultiLangQuest[] = [
  {
    id: 'py-sf-1',
    language: 'python',
    kingdomId: 'syntax-forest',
    topic: 'Indentation & Syntax',
    codeName: 'Python Trial 01',
    title: "The Serpent's Indentation",
    monsterId: 'syntax-goblin',
    difficulty: 'Novice',
    xpReward: 120,
    expectedBugType: 'syntax',
    storyIntro:
      'In the emerald temple of Python, a missing colon and broken indentation break the guardian chant before it begins.',
    objective: 'Fix the def colon and 4-space indentation so summon_light() prints "Serpent Awakened".',
    hints: [
      'Function headers in Python must end with a colon (:).',
      'Indent all lines inside def by 4 spaces.',
    ],
    starterCode: `def summon_light()
print("Serpent Awakened")

summon_light()`,
    solutionCode: `def summon_light():
    print("Serpent Awakened")

summon_light()`,
    lessonSummary:
      'Python defines code blocks using a trailing colon (:) and consistent indentation rather than curly braces.',
    testCases: [
      {
        id: 'py-sf1-t1',
        label: 'Temple Chant',
        inputDescription: 'summon_light()',
        expectedOutput: 'Serpent Awakened',
      },
    ],
  },
  {
    id: 'py-ll-1',
    language: 'python',
    kingdomId: 'loop-labyrinth',
    topic: 'Loops & range()',
    codeName: 'Python Trial 02',
    title: 'Maze of range()',
    monsterId: 'infinite-loop-monster',
    difficulty: 'Apprentice',
    xpReward: 150,
    expectedBugType: 'logical',
    storyIntro:
      'Python’s range(1, n) stops before n, leaving the final stone pillar unlit.',
    objective: 'Update range(1, n) to range(1, n + 1) inside sum_pillars(n).',
    hints: [
      'In Python, range(start, stop) excludes the stop value.',
      'Use range(1, n + 1) to include n.',
    ],
    starterCode: `def sum_pillars(n):
    total = 0
    for i in range(1, n):
        total += i
    return total`,
    solutionCode: `def sum_pillars(n):
    total = 0
    for i in range(1, n + 1):
        total += i
    return total`,
    lessonSummary:
      'Python range(a, b) generates numbers from a up to b - 1. Pass b + 1 when you want an inclusive upper bound.',
    testCases: [
      {
        id: 'py-ll1-t1',
        label: 'sum_pillars(5)',
        inputDescription: 'n = 5 (1+2+3+4+5)',
        harnessCall: 'print(sum_pillars(5))',
        expectedOutput: '15',
      },
      {
        id: 'py-ll1-t2',
        label: 'sum_pillars(1)',
        inputDescription: 'n = 1',
        harnessCall: 'print(sum_pillars(1))',
        expectedOutput: '1',
      },
    ],
  },
  {
    id: 'py-aa-1',
    language: 'python',
    kingdomId: 'array-arena',
    topic: 'Lists & Dictionaries',
    codeName: 'Python Trial 03',
    title: 'Vault of Missing Keys',
    monsterId: 'array-index-phantom',
    difficulty: 'Adept',
    xpReward: 190,
    expectedBugType: 'runtime',
    storyIntro:
      'Accessing a missing dictionary key with vault[rune] raises a KeyError and collapses the Python vault.',
    objective: 'Use vault.get(rune, 0) inside read_rune(vault, rune) so missing keys safely return 0.',
    hints: [
      'Direct indexing vault[rune] raises KeyError when rune is absent.',
      'Replace vault[rune] with vault.get(rune, 0).',
    ],
    starterCode: `def read_rune(vault, rune):
    return vault[rune]`,
    solutionCode: `def read_rune(vault, rune):
    return vault.get(rune, 0)`,
    lessonSummary:
      'Use dict.get(key, default) in Python to look up optional keys without raising a KeyError.',
    testCases: [
      {
        id: 'py-aa1-t1',
        label: 'Existing Rune Key',
        inputDescription: '{"ember": 40}, "ember"',
        harnessCall: 'print(read_rune({"ember": 40}, "ember"))',
        expectedOutput: '40',
      },
      {
        id: 'py-aa1-t2',
        label: 'Missing Rune Key',
        inputDescription: '{"ember": 40}, "frost"',
        harnessCall: 'print(read_rune({"ember": 40}, "frost"))',
        expectedOutput: '0',
      },
    ],
  },
  {
    id: 'py-ld-1',
    language: 'python',
    kingdomId: 'logic-dungeon',
    topic: 'Exceptions & ZeroDivision',
    codeName: 'Python Trial 04',
    title: 'Chasm of Zero Division',
    monsterId: 'logic-glitch',
    difficulty: 'Adept',
    xpReward: 200,
    expectedBugType: 'runtime',
    storyIntro:
      'When denominator b is 0, Python raises ZeroDivisionError and halts the dungeon mechanism.',
    objective: 'Guard safe_divide(a, b) so dividing by 0 returns 0 instead of crashing.',
    hints: [
      'Check if b == 0: return 0 before dividing.',
      'Use integer or float division a // b or a / b cleanly (here return a // b).',
    ],
    starterCode: `def safe_divide(a, b):
    return a // b`,
    solutionCode: `def safe_divide(a, b):
    if b == 0:
        return 0
    return a // b`,
    lessonSummary:
      'Always check if a divisor is 0 (or catch ZeroDivisionError) before dividing in Python.',
    testCases: [
      {
        id: 'py-ld1-t1',
        label: 'safe_divide(20, 4)',
        inputDescription: '20 // 4',
        harnessCall: 'print(safe_divide(20, 4))',
        expectedOutput: '5',
      },
      {
        id: 'py-ld1-t2',
        label: 'Zero Guard safe_divide(20, 0)',
        inputDescription: '20 // 0 -> 0',
        harnessCall: 'print(safe_divide(20, 0))',
        expectedOutput: '0',
      },
    ],
  },
  {
    id: 'py-ff-1',
    language: 'python',
    kingdomId: 'function-fortress',
    topic: 'Functions & NameError',
    codeName: 'Python Trial 05',
    title: 'The Misnamed Variable',
    monsterId: 'null-pointer-beast',
    difficulty: 'Adept',
    xpReward: 210,
    expectedBugType: 'runtime',
    storyIntro:
      'A typo in forge_blade references forged_powr instead of forged_power, summoning a NameError.',
    objective: 'Fix the NameError typo and return the total value.',
    hints: [
      'Check the spelling of forged_power on the return line.',
    ],
    starterCode: `def forge_blade(base, bonus):
    forged_power = base * 2 + bonus
    return forged_powr`,
    solutionCode: `def forge_blade(base, bonus):
    forged_power = base * 2 + bonus
    return forged_power`,
    lessonSummary:
      'Python raises NameError whenever a variable name is misspelled or referenced before assignment.',
    testCases: [
      {
        id: 'py-ff1-t1',
        label: 'forge_blade(10, 5)',
        inputDescription: '10 * 2 + 5',
        harnessCall: 'print(forge_blade(10, 5))',
        expectedOutput: '25',
      },
      {
        id: 'py-ff1-t2',
        label: 'forge_blade(4, 1)',
        inputDescription: '4 * 2 + 1',
        harnessCall: 'print(forge_blade(4, 1))',
        expectedOutput: '9',
      },
    ],
  },
  {
    id: 'py-rr-1',
    language: 'python',
    kingdomId: 'recursion-realm',
    topic: 'Recursion & Base Case',
    codeName: 'Python Boss Trial',
    title: 'Serpent of Infinite Recursion',
    monsterId: 'recursion-hydra',
    difficulty: 'Master',
    xpReward: 290,
    expectedBugType: 'runtime',
    isBoss: true,
    storyIntro:
      'The Recursion Hydra coils around the Python Spire as factorial(n) plunges past the 1000-frame limit into RecursionError.',
    objective: 'Add a base case if n <= 1: return 1 so factorial(n) unwinds safely.',
    hints: [
      'Return 1 when n <= 1 before multiplying by factorial(n - 1).',
    ],
    starterCode: `def factorial(n):
    return n * factorial(n - 1)`,
    solutionCode: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)`,
    lessonSummary:
      'Python protects the interpreter with RecursionError when recursion lacks a reachable base case.',
    testCases: [
      {
        id: 'py-rr1-t1',
        label: 'factorial(5)',
        inputDescription: 'n = 5',
        harnessCall: 'print(factorial(5))',
        expectedOutput: '120',
      },
      {
        id: 'py-rr1-t2',
        label: 'factorial(1)',
        inputDescription: 'n = 1',
        harnessCall: 'print(factorial(1))',
        expectedOutput: '1',
      },
    ],
  },
];

const HTML_QUESTS: MultiLangQuest[] = [
  {
    id: 'html-sf-1',
    language: 'html',
    kingdomId: 'syntax-forest',
    topic: 'Semantic Landmarks & Tags',
    codeName: 'HTML Trial 01',
    title: 'The Unclosed Sanctuary',
    monsterId: 'syntax-goblin',
    difficulty: 'Novice',
    xpReward: 130,
    expectedBugType: 'markup',
    storyIntro:
      'In the Architecture Kingdom, a missing </header> closing tag and broken <h1> heading collapse the temple blueprint.',
    objective: 'Close every HTML tag properly and wrap the primary page content inside <header> and <main>.',
    hints: [
      'Notice <header> is opened on line 1 but never closed with </header>.',
      'Ensure <main>...</main> wraps the main paragraph.',
    ],
    starterCode: `<header>
  <h1>Codeverse Sanctuary</h1>
<main>
  <p>The six realms await restoration.</p>
</main>`,
    solutionCode: `<header>
  <h1>Codeverse Sanctuary</h1>
</header>
<main>
  <p>The six realms await restoration.</p>
</main>`,
    lessonSummary:
      'Every non-void HTML element must have a matching closing tag, and semantic landmarks (<header>, <main>) organize page structure.',
    testCases: [
      {
        id: 'html-sf1-t1',
        label: 'Semantic <header> Present',
        inputDescription: 'Landmark check',
        expectedOutput: 'Contains <header> landmark',
        assertion: { kind: 'hasTag', tag: 'header', description: 'Must include <header>' },
      },
      {
        id: 'html-sf1-t2',
        label: 'Semantic <main> Present',
        inputDescription: 'Landmark check',
        expectedOutput: 'Contains <main> landmark',
        assertion: { kind: 'hasTag', tag: 'main', description: 'Must include <main>' },
      },
      {
        id: 'html-sf1-t3',
        label: 'Primary <h1> Heading',
        inputDescription: 'Heading inside <header>',
        expectedOutput: '<h1> inside <header>',
        assertion: { kind: 'hasNested', parentTag: 'header', tag: 'h1', description: '<h1> nested in <header>' },
      },
    ],
  },
  {
    id: 'html-aa-1',
    language: 'html',
    kingdomId: 'array-arena',
    topic: 'Lists & Structured Tables',
    codeName: 'HTML Trial 02',
    title: 'Vault Inventory Ledger',
    monsterId: 'array-index-phantom',
    difficulty: 'Apprentice',
    xpReward: 160,
    expectedBugType: 'markup',
    storyIntro:
      'List items <li> sit directly inside a <div> instead of a <ul>, and the relic table lacks a <thead> header row.',
    objective: 'Place <li> items inside a <ul> list and include a <table> with <thead> and <th> headers.',
    hints: [
      '<li> elements must always be direct children of <ul> or <ol>.',
      'Wrap table header cells <th> inside <thead><tr>...</tr></thead>.',
    ],
    starterCode: `<section>
  <h2>Vault Inventory</h2>
  <div>
    <li>Emerald Key</li>
    <li>Brass Astrolabe</li>
  </div>
  <table>
    <tr><td>Relic</td><td>XP</td></tr>
  </table>
</section>`,
    solutionCode: `<section>
  <h2>Vault Inventory</h2>
  <ul>
    <li>Emerald Key</li>
    <li>Brass Astrolabe</li>
  </ul>
  <table>
    <thead>
      <tr><th>Relic</th><th>XP</th></tr>
    </thead>
    <tbody>
      <tr><td>Astrolabe</td><td>150</td></tr>
    </tbody>
  </table>
</section>`,
    lessonSummary:
      'Use <ul>/<ol> for <li> items and <thead> with <th> elements so screen readers and browsers interpret tables accurately.',
    testCases: [
      {
        id: 'html-aa1-t1',
        label: 'Valid <ul> List',
        inputDescription: '<li> inside <ul>',
        expectedOutput: '<ul> wrapping <li>',
        assertion: { kind: 'hasNested', parentTag: 'ul', tag: 'li', description: '<li> inside <ul>' },
      },
      {
        id: 'html-aa1-t2',
        label: 'Table Header <thead>',
        inputDescription: 'Semantic table header',
        expectedOutput: 'Contains <thead>',
        assertion: { kind: 'hasTag', tag: 'thead', description: 'Contains <thead>' },
      },
      {
        id: 'html-aa1-t3',
        label: 'Column Headers <th>',
        inputDescription: 'Header cells',
        expectedOutput: 'Contains <th>',
        assertion: { kind: 'hasTag', tag: 'th', description: 'Contains <th>' },
      },
    ],
  },
  {
    id: 'html-ld-1',
    language: 'html',
    kingdomId: 'logic-dungeon',
    topic: 'Accessible Forms',
    codeName: 'HTML Trial 03',
    title: 'Portal Entry Form',
    monsterId: 'logic-glitch',
    difficulty: 'Adept',
    xpReward: 190,
    expectedBugType: 'markup',
    storyIntro:
      'An entry form lacks a <label for="heroEmail"> connection and omits type="email" and required validation.',
    objective: 'Connect <label for="heroEmail"> to <input id="heroEmail" type="email" required /> inside <form>.',
    hints: [
      'A <label> links to an <input> when label[for] matches input[id].',
      'Use type="email" and the required attribute on the email input.',
    ],
    starterCode: `<form>
  <label>Adventurer Email</label>
  <input id="heroEmail" type="text" placeholder="hero@codeverse.org" />
  <button type="submit">Enter Portal</button>
</form>`,
    solutionCode: `<form>
  <label for="heroEmail">Adventurer Email</label>
  <input id="heroEmail" type="email" required placeholder="hero@codeverse.org" />
  <button type="submit">Enter Portal</button>
</form>`,
    lessonSummary:
      'Accessible HTML forms pair <label for="..."> with matching input id, semantic input types (email), and native required attributes.',
    testCases: [
      {
        id: 'html-ld1-t1',
        label: 'Label Linked via for="heroEmail"',
        inputDescription: 'Accessibility check',
        expectedOutput: '<label for="heroEmail">',
        assertion: { kind: 'hasAttr', tag: 'label', attr: 'for', valueIncludes: 'heroEmail', description: 'label has for="heroEmail"' },
      },
      {
        id: 'html-ld1-t2',
        label: 'Email Input Type',
        inputDescription: 'Input validation',
        expectedOutput: '<input type="email">',
        assertion: { kind: 'hasAttr', tag: 'input', attr: 'type', valueIncludes: 'email', description: 'input has type="email"' },
      },
      {
        id: 'html-ld1-t3',
        label: 'Required Attribute Present',
        inputDescription: 'Form validation',
        expectedOutput: 'required attribute set',
        assertion: { kind: 'hasAttr', tag: 'input', attr: 'required', description: 'input is required' },
      },
    ],
  },
  {
    id: 'html-ff-1',
    language: 'html',
    kingdomId: 'function-fortress',
    topic: 'Accessibility & Media',
    codeName: 'HTML Boss Trial',
    title: 'Blueprint of Accessibility',
    monsterId: 'null-pointer-beast',
    difficulty: 'Master',
    xpReward: 240,
    expectedBugType: 'markup',
    isBoss: true,
    storyIntro:
      'The Citadel Gallery uses an <img> without alt text, nests an <a> link inside a <button>, and lacks a <nav> landmark.',
    objective: 'Add alt text to <img>, separate <nav> links from <button>, and eliminate invalid button-inside-link nesting.',
    hints: [
      'Never place an <a> inside a <button> or vice versa.',
      'Give <img> a descriptive alt="..." attribute and wrap navigation links in <nav>.',
    ],
    starterCode: `<header>
  <div class="nav">
    <button><a href="#realms">Explore Realms</a></button>
  </div>
</header>
<main>
  <img src="/src/assets/images/portal_html_kingdom_1796922342950.jpg" width="260" />
</main>`,
    solutionCode: `<header>
  <nav>
    <a href="#realms">Explore Realms</a>
    <button type="button">Begin Quest</button>
  </nav>
</header>
<main>
  <img src="/src/assets/images/portal_html_kingdom_1796922342950.jpg" alt="Architecture Kingdom limestone arches" width="260" />
</main>`,
    lessonSummary:
      'Semantic HTML replaces generic <div> wrappers with <nav>, forbids nesting interactive elements, and requires alt text on images.',
    testCases: [
      {
        id: 'html-ff1-t1',
        label: 'Semantic <nav> Landmark',
        inputDescription: 'Navigation structure',
        expectedOutput: 'Contains <nav>',
        assertion: { kind: 'hasTag', tag: 'nav', description: 'Contains <nav>' },
      },
      {
        id: 'html-ff1-t2',
        label: 'Image alt Attribute',
        inputDescription: 'Image accessibility',
        expectedOutput: '<img> includes alt text',
        assertion: { kind: 'hasAttr', tag: 'img', attr: 'alt', description: 'img has alt' },
      },
    ],
  },
];

const CSS_QUESTS: MultiLangQuest[] = [
  {
    id: 'css-sf-1',
    language: 'css',
    kingdomId: 'syntax-forest',
    topic: 'CSS Syntax & Properties',
    codeName: 'CSS Trial 01',
    title: 'The Misspelled Prism',
    monsterId: 'syntax-goblin',
    difficulty: 'Novice',
    xpReward: 130,
    expectedBugType: 'style',
    storyIntro:
      'In the Styling Dimension, a misspelled CSS property ("backgroud-color") and invalid display value ("flex-box") leave the card unstyled.',
    objective: 'Fix background-color and set display: flex on .prism-card.',
    hints: [
      'Check the spelling of background-color (missing n).',
      'The valid display value is flex, not flex-box.',
    ],
    starterHtmlTemplate: `<div class="prism-card">
  <span>Syntax Prism</span>
  <strong>Active</strong>
</div>`,
    starterCode: `.prism-card {
  display: flex-box;
  justify-content: space-between;
  backgroud-color: #1B281E;
  padding: 16px;
  border-radius: 10px;
}`,
    solutionCode: `.prism-card {
  display: flex;
  justify-content: space-between;
  background-color: #1B281E;
  padding: 16px;
  border-radius: 10px;
}`,
    lessonSummary:
      'CSS silently ignores misspelled property names or invalid values. Always verify exact spelling (background-color, display: flex).',
    testCases: [
      {
        id: 'css-sf1-t1',
        label: 'Valid display: flex',
        inputDescription: '.prism-card display',
        expectedOutput: '.prism-card { display: flex; }',
        assertion: { kind: 'hasSelectorProp', selector: '.prism-card', prop: 'display', valueIncludes: 'flex', description: 'display: flex' },
      },
      {
        id: 'css-sf1-t2',
        label: 'Valid background-color',
        inputDescription: '.prism-card background-color',
        expectedOutput: '.prism-card { background-color: ... }',
        assertion: { kind: 'hasSelectorProp', selector: '.prism-card', prop: 'background-color', description: 'background-color set' },
      },
    ],
  },
  {
    id: 'css-aa-1',
    language: 'css',
    kingdomId: 'array-arena',
    topic: 'Box Model & Positioning',
    codeName: 'CSS Trial 02',
    title: 'Pedestal Box Model',
    monsterId: 'array-index-phantom',
    difficulty: 'Apprentice',
    xpReward: 160,
    expectedBugType: 'style',
    storyIntro:
      'The .seal-badge escapes outside .vault-card because the parent lacks position: relative and box-sizing: border-box.',
    objective: 'Add box-sizing: border-box and position: relative to .vault-card so .seal-badge anchors neatly inside.',
    hints: [
      'position: absolute on a child positions relative to the nearest ancestor with position: relative.',
      'Set box-sizing: border-box on .vault-card.',
    ],
    starterHtmlTemplate: `<div class="vault-card">
  <span class="seal-badge">LVL 3</span>
  <h3>Vault Pedestal</h3>
  <p>Box model alignment keeps padding inside width.</p>
</div>`,
    starterCode: `.vault-card {
  width: 280px;
  padding: 20px;
  border: 1px solid #38493A;
  background-color: #172119;
}

.seal-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  color: #9FE870;
}`,
    solutionCode: `.vault-card {
  width: 280px;
  padding: 20px;
  box-sizing: border-box;
  position: relative;
  border: 1px solid #38493A;
  background-color: #172119;
}

.seal-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  color: #9FE870;
}`,
    lessonSummary:
      'box-sizing: border-box includes padding and border inside width, while position: relative contains absolutely positioned children.',
    testCases: [
      {
        id: 'css-aa1-t1',
        label: 'Parent position: relative',
        inputDescription: '.vault-card positioning',
        expectedOutput: '.vault-card { position: relative; }',
        assertion: { kind: 'hasSelectorProp', selector: '.vault-card', prop: 'position', valueIncludes: 'relative', description: 'position: relative' },
      },
      {
        id: 'css-aa1-t2',
        label: 'Border-Box Sizing',
        inputDescription: '.vault-card box-sizing',
        expectedOutput: '.vault-card { box-sizing: border-box; }',
        assertion: { kind: 'hasSelectorProp', selector: '.vault-card', prop: 'box-sizing', valueIncludes: 'border-box', description: 'box-sizing: border-box' },
      },
    ],
  },
  {
    id: 'css-ll-1',
    language: 'css',
    kingdomId: 'loop-labyrinth',
    topic: 'Flexbox Layout',
    codeName: 'CSS Trial 03',
    title: 'Corridor of Flexbox',
    monsterId: 'infinite-loop-monster',
    difficulty: 'Apprentice',
    xpReward: 170,
    expectedBugType: 'style',
    storyIntro:
      'The sanctuary navigation bar stacks awkwardly and ignores gap because display: flex and align-items: center are missing.',
    objective: 'Turn .nav-bar into a centered horizontal Flexbox row with justify-content: space-between and align-items: center.',
    hints: [
      'Flex properties like justify-content and align-items only take effect when display: flex is set.',
    ],
    starterHtmlTemplate: `<nav class="nav-bar">
  <span class="brand">Codeverse</span>
  <div class="links">
    <span>Map</span>
    <span>Arena</span>
  </div>
</nav>`,
    starterCode: `.nav-bar {
  display: block;
  justify-content: space-between;
  padding: 14px 18px;
  background-color: #161F18;
  border: 1px solid #2E3D31;
}

.links {
  display: flex;
  gap: 14px;
}`,
    solutionCode: `.nav-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 18px;
  background-color: #161F18;
  border: 1px solid #2E3D31;
}

.links {
  display: flex;
  gap: 14px;
}`,
    lessonSummary:
      'Flexbox alignment properties (justify-content, align-items, gap) require display: flex on the parent container.',
    testCases: [
      {
        id: 'css-ll1-t1',
        label: 'Flex Container Enabled',
        inputDescription: '.nav-bar display',
        expectedOutput: '.nav-bar { display: flex; }',
        assertion: { kind: 'hasSelectorProp', selector: '.nav-bar', prop: 'display', valueIncludes: 'flex', description: 'display: flex' },
      },
      {
        id: 'css-ll1-t2',
        label: 'Vertical Center Alignment',
        inputDescription: '.nav-bar align-items',
        expectedOutput: '.nav-bar { align-items: center; }',
        assertion: { kind: 'hasSelectorProp', selector: '.nav-bar', prop: 'align-items', valueIncludes: 'center', description: 'align-items: center' },
      },
    ],
  },
  {
    id: 'css-ff-1',
    language: 'css',
    kingdomId: 'function-fortress',
    topic: 'CSS Grid & Responsive Media',
    codeName: 'CSS Trial 04',
    title: 'Citadel Grid Matrix',
    monsterId: 'logic-glitch',
    difficulty: 'Master',
    xpReward: 220,
    expectedBugType: 'style',
    storyIntro:
      'The three-column relic matrix stacks into a single strip because display: grid and grid-template-columns are incomplete, and there is no @media rule for small screens.',
    objective: 'Set display: grid, grid-template-columns: repeat(3, 1fr), gap: 12px on .relic-grid, and add a @media query.',
    hints: [
      'Use display: grid; and grid-template-columns: repeat(3, 1fr); on .relic-grid.',
      'Add @media (max-width: 640px) { .relic-grid { grid-template-columns: 1fr; } }.',
    ],
    starterHtmlTemplate: `<div class="relic-grid">
  <div class="tile">Syntax</div>
  <div class="tile">Loops</div>
  <div class="tile">Arrays</div>
</div>`,
    starterCode: `.relic-grid {
  display: block;
  gap: 12px;
}

.tile {
  padding: 16px;
  background-color: #19241C;
  border: 1px solid #354739;
  text-align: center;
}`,
    solutionCode: `.relic-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.tile {
  padding: 16px;
  background-color: #19241C;
  border: 1px solid #354739;
  text-align: center;
}

@media (max-width: 640px) {
  .relic-grid {
    grid-template-columns: 1fr;
  }
}`,
    lessonSummary:
      'CSS Grid defines multi-column tracks with grid-template-columns and adapts gracefully to narrow screens via @media queries.',
    testCases: [
      {
        id: 'css-ff1-t1',
        label: 'Grid Layout Enabled',
        inputDescription: '.relic-grid display',
        expectedOutput: '.relic-grid { display: grid; }',
        assertion: { kind: 'hasSelectorProp', selector: '.relic-grid', prop: 'display', valueIncludes: 'grid', description: 'display: grid' },
      },
      {
        id: 'css-ff1-t2',
        label: 'Three Equal Columns',
        inputDescription: 'grid-template-columns',
        expectedOutput: 'grid-template-columns: repeat(3, 1fr)',
        assertion: { kind: 'hasSelectorProp', selector: '.relic-grid', prop: 'grid-template-columns', valueIncludes: 'repeat(3', description: '3 columns' },
      },
      {
        id: 'css-ff1-t3',
        label: 'Responsive @media Rule',
        inputDescription: 'Mobile breakpoint',
        expectedOutput: '@media rule present',
        assertion: { kind: 'hasAtRule', atRule: '@media', description: '@media rule present' },
      },
    ],
  },
  {
    id: 'css-ld-1',
    language: 'css',
    kingdomId: 'logic-dungeon',
    topic: 'Animations & Transitions',
    codeName: 'CSS Boss Trial',
    title: 'Luminous Portal Motion',
    monsterId: 'recursion-hydra',
    difficulty: 'Master',
    xpReward: 250,
    expectedBugType: 'style',
    isBoss: true,
    storyIntro:
      'The portal sigil sits frozen in stone. Craft a smooth @keyframes glow animation and transition on .portal-orb.',
    objective: 'Define @keyframes pulseAura and attach animation + transition properties to .portal-orb.',
    hints: [
      'Define @keyframes pulseAura { 0% { opacity: 0.7; } 50% { opacity: 1; } 100% { opacity: 0.7; } }.',
      'Add animation: pulseAura 3s infinite; and transition: transform 0.3s ease; to .portal-orb.',
    ],
    starterHtmlTemplate: `<div class="portal-stage">
  <div class="portal-orb">PORTAL</div>
</div>`,
    starterCode: `.portal-stage {
  display: flex;
  justify-content: center;
  padding: 28px;
}

.portal-orb {
  width: 110px;
  height: 110px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #1B2C1F;
  border: 2px solid #9FE870;
  color: #9FE870;
}`,
    solutionCode: `@keyframes pulseAura {
  0% { transform: scale(1); opacity: 0.75; }
  50% { transform: scale(1.06); opacity: 1; }
  100% { transform: scale(1); opacity: 0.75; }
}

.portal-stage {
  display: flex;
  justify-content: center;
  padding: 28px;
}

.portal-orb {
  width: 110px;
  height: 110px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #1B2C1F;
  border: 2px solid #9FE870;
  color: #9FE870;
  transition: transform 0.3s ease;
  animation: pulseAura 3s ease-in-out infinite;
}`,
    lessonSummary:
      'CSS @keyframes animate transform and opacity smoothly on the GPU compositor without triggering expensive layout recalculations.',
    testCases: [
      {
        id: 'css-ld1-t1',
        label: '@keyframes Defined',
        inputDescription: 'Animation keyframes',
        expectedOutput: '@keyframes rule present',
        assertion: { kind: 'hasAtRule', atRule: '@keyframes', description: '@keyframes present' },
      },
      {
        id: 'css-ld1-t2',
        label: 'Animation Applied',
        inputDescription: '.portal-orb animation',
        expectedOutput: 'animation property set',
        assertion: { kind: 'hasSelectorProp', selector: '.portal-orb', prop: 'animation', description: 'animation applied' },
      },
      {
        id: 'css-ld1-t3',
        label: 'Smooth Transition',
        inputDescription: '.portal-orb transition',
        expectedOutput: 'transition property set',
        assertion: { kind: 'hasSelectorProp', selector: '.portal-orb', prop: 'transition', description: 'transition applied' },
      },
    ],
  },
];

export const ALL_QUESTS: MultiLangQuest[] = [
  ...JAVA_QUESTS,
  ...JAVASCRIPT_QUESTS,
  ...PYTHON_QUESTS,
  ...HTML_QUESTS,
  ...CSS_QUESTS,
];

export const MULTI_LANG_MONSTERS: MultiLangMonster[] = [
  {
    id: 'syntax-goblin',
    name: 'Syntax Goblin',
    title: 'Scavenger of Structure & Tokens',
    errorCategory: 'Syntax & Markup Structure Error',
    difficulty: 'Common',
    applicableLanguages: ['java', 'javascript', 'python', 'html', 'css'],
    kingdomId: 'syntax-forest',
    lore: 'Feeds on missing semicolons, forgotten colons, broken indentation, unclosed HTML tags, and misspelled CSS property names.',
    weakness: 'Read the line number carefully, match every opening delimiter, and verify exact keyword/property spelling.',
    relatedQuestIds: ['quest-sf-1', 'js-sf-1', 'py-sf-1', 'html-sf-1', 'css-sf-1'],
    examplesByLanguage: [
      {
        language: 'java',
        buggyCode: 'String chant = "Restore"\nSystem.out.println(chant);',
        correctedCode: 'String chant = "Restore";\nSystem.out.println(chant);',
        explanation: 'Java requires a trailing semicolon (;) on every statement.',
      },
      {
        language: 'javascript',
        buggyCode: 'function greet() {\n  return "Hi " + heroName;\n}',
        correctedCode: 'function greet() {\n  const heroName = "Lyra";\n  return "Hi " + heroName;\n}',
        explanation: 'Referencing undeclared variables in strict mode raises ReferenceError.',
      },
      {
        language: 'python',
        buggyCode: 'def summon()\nprint("Ready")',
        correctedCode: 'def summon():\n    print("Ready")',
        explanation: 'Python requires a trailing colon (:) and 4-space indentation.',
      },
      {
        language: 'html',
        buggyCode: '<header>\n  <h1>Sanctuary</h1>\n<main><p>Open</p></main>',
        correctedCode: '<header>\n  <h1>Sanctuary</h1>\n</header>\n<main><p>Open</p></main>',
        explanation: 'Unclosed <header> breaks landmark nesting.',
      },
      {
        language: 'css',
        buggyCode: '.card { backgroud-color: #162018; display: flex-box; }',
        correctedCode: '.card { background-color: #162018; display: flex; }',
        explanation: 'Misspelled properties and invalid values are silently dropped by CSS.',
      },
    ],
  },
  {
    id: 'infinite-loop-monster',
    name: 'Infinite Loop Monster',
    title: 'Warden of Endless Corridors',
    errorCategory: 'Iteration & Layout Flow Error',
    difficulty: 'Uncommon',
    applicableLanguages: ['java', 'javascript', 'python', 'css'],
    kingdomId: 'loop-labyrinth',
    lore: 'Traps loops in endless repetition or off-by-one boundaries — and in CSS, disrupts horizontal Flexbox axis alignment.',
    weakness: 'Update loop counters on every iteration, double-check < vs <= or range(1, n + 1), and enable display: flex before aligning items.',
    relatedQuestIds: ['quest-ll-1', 'quest-ll-2', 'js-ll-1', 'py-ll-1', 'css-ll-1'],
    examplesByLanguage: [
      {
        language: 'java',
        buggyCode: 'int step = 1;\nwhile (step <= 4) { System.out.println(step); }',
        correctedCode: 'int step = 1;\nwhile (step <= 4) { System.out.println(step); step++; }',
        explanation: 'Without step++, step <= 4 stays true forever.',
      },
      {
        language: 'javascript',
        buggyCode: 'for (let i = 1; i < n; i++) total += i;',
        correctedCode: 'for (let i = 1; i <= n; i++) total += i;',
        explanation: 'Use <= when the final number n must be included.',
      },
      {
        language: 'python',
        buggyCode: 'for i in range(1, n):\n    total += i',
        correctedCode: 'for i in range(1, n + 1):\n    total += i',
        explanation: 'Python range(1, n) stops at n - 1.',
      },
      {
        language: 'css',
        buggyCode: '.nav-bar { display: block; justify-content: space-between; }',
        correctedCode: '.nav-bar { display: flex; justify-content: space-between; align-items: center; }',
        explanation: 'Flexbox alignment requires display: flex on the parent.',
      },
    ],
  },
  {
    id: 'array-index-phantom',
    name: 'Array Index Phantom',
    title: 'Specter of Bounds & Containers',
    errorCategory: 'Index, Key & Container Error',
    difficulty: 'Rare',
    applicableLanguages: ['java', 'python', 'html', 'css'],
    kingdomId: 'array-arena',
    lore: 'Strikes outside valid array/list bounds, triggers missing dictionary KeyErrors, scatters <li> outside <ul>, and breaks Box Model sizing.',
    weakness: 'Stay within 0..length-1, use .get() in Python dicts, nest <li> inside <ul>, and apply box-sizing: border-box.',
    relatedQuestIds: ['quest-aa-1', 'py-aa-1', 'html-aa-1', 'css-aa-1'],
    examplesByLanguage: [
      {
        language: 'java',
        buggyCode: 'for (int i = 0; i <= arr.length; i++) sum += arr[i];',
        correctedCode: 'for (int i = 0; i < arr.length; i++) sum += arr[i];',
        explanation: 'arr[arr.length] throws ArrayIndexOutOfBoundsException.',
      },
      {
        language: 'python',
        buggyCode: 'return vault[rune]',
        correctedCode: 'return vault.get(rune, 0)',
        explanation: 'Direct lookup raises KeyError if the key is missing.',
      },
      {
        language: 'html',
        buggyCode: '<div><li>Key</li></div>',
        correctedCode: '<ul><li>Key</li></ul>',
        explanation: 'List items must live directly inside <ul> or <ol>.',
      },
      {
        language: 'css',
        buggyCode: '.card { width: 280px; padding: 20px; }',
        correctedCode: '.card { width: 280px; padding: 20px; box-sizing: border-box; position: relative; }',
        explanation: 'border-box keeps padding inside the declared width.',
      },
    ],
  },
  {
    id: 'null-pointer-beast',
    name: 'Null Pointer Beast',
    title: 'Devourer of Undefined References',
    errorCategory: 'Null / Undefined & Missing Attribute Error',
    difficulty: 'Rare',
    applicableLanguages: ['java', 'javascript', 'python', 'html'],
    kingdomId: 'array-arena',
    lore: 'Manifests when dereferencing null/undefined objects, calling misspelled identifiers, or omitting critical accessibility attributes.',
    weakness: 'Guard nullable/undefined objects before reading properties, check variable names, and require alt/for attributes in HTML.',
    relatedQuestIds: ['quest-aa-2', 'js-aa-1', 'js-ff-1', 'py-ff-1', 'html-ff-1'],
    examplesByLanguage: [
      {
        language: 'java',
        buggyCode: 'return banner.length();',
        correctedCode: 'if (banner == null) return 0;\nreturn banner.length();',
        explanation: 'Calling .length() on null throws NullPointerException.',
      },
      {
        language: 'javascript',
        buggyCode: 'return hero.stats.power;',
        correctedCode: 'return hero?.stats?.power ?? 0;',
        explanation: 'Optional chaining guards against TypeError on undefined.',
      },
      {
        language: 'python',
        buggyCode: 'forged_power = base * 2\nreturn forged_powr',
        correctedCode: 'forged_power = base * 2\nreturn forged_power',
        explanation: 'Misspelled variables raise NameError.',
      },
      {
        language: 'html',
        buggyCode: '<img src="castle.jpg" />',
        correctedCode: '<img src="castle.jpg" alt="Stone castle" />',
        explanation: 'Missing alt text leaves assistive tools blind to images.',
      },
    ],
  },
  {
    id: 'logic-glitch',
    name: 'Logic Glitch',
    title: 'Deceiver of Conditions & Grids',
    errorCategory: 'Logical, Coercion & Layout Grid Error',
    difficulty: 'Rare',
    applicableLanguages: ['java', 'javascript', 'python', 'html', 'css'],
    kingdomId: 'logic-dungeon',
    lore: 'Compiles or renders without crashing yet silently corrupts truth conditions, loose comparisons, division by zero, form bindings, or Grid tracks.',
    weakness: 'Verify test cases against expected outputs, prefer === in JS, guard zero divisors, link form labels, and define explicit Grid tracks.',
    relatedQuestIds: ['quest-ld-1', 'quest-ld-2', 'js-ld-1', 'py-ld-1', 'html-ld-1', 'css-ff-1'],
    examplesByLanguage: [
      {
        language: 'java',
        buggyCode: 'if (level >= 5 || hasKey) return "OPEN";',
        correctedCode: 'if (level >= 5 && hasKey) return "OPEN";',
        explanation: 'Use && when both requirements must hold.',
      },
      {
        language: 'javascript',
        buggyCode: 'if (pin == 42) return "OPEN";',
        correctedCode: 'if (pin === 42) return "OPEN";',
        explanation: 'Use === so "42" does not coerce to 42.',
      },
      {
        language: 'python',
        buggyCode: 'return a // b',
        correctedCode: 'if b == 0: return 0\nreturn a // b',
        explanation: 'Guard against ZeroDivisionError when b == 0.',
      },
      {
        language: 'html',
        buggyCode: '<label>Email</label><input id="e" type="text" />',
        correctedCode: '<label for="e">Email</label><input id="e" type="email" required />',
        explanation: 'Bind label[for] to input[id] and use semantic input types.',
      },
      {
        language: 'css',
        buggyCode: '.grid { display: block; }',
        correctedCode: '.grid { display: grid; grid-template-columns: repeat(3, 1fr); }',
        explanation: 'Activate CSS Grid and define column tracks.',
      },
    ],
  },
  {
    id: 'recursion-hydra',
    name: 'Recursion Hydra',
    title: 'Sovereign of Infinite Depth & Motion',
    errorCategory: 'Stack Overflow & Keyframe Boss',
    difficulty: 'Boss',
    applicableLanguages: ['java', 'javascript', 'python', 'css'],
    kingdomId: 'recursion-realm',
    lore: 'A multi-headed sovereign that shatters call stacks lacking base cases across Java, JS, and Python — and freezes portal motion when @keyframes are missing in CSS.',
    weakness: 'Always write an explicit terminating base case before self-calls, or define @keyframes with GPU-friendly transform and opacity.',
    relatedQuestIds: ['quest-rr-1', 'quest-rr-2', 'js-rr-1', 'py-rr-1', 'css-ld-1'],
    examplesByLanguage: [
      {
        language: 'java',
        buggyCode: 'int factorial(int n) { return n * factorial(n - 1); }',
        correctedCode: 'int factorial(int n) {\n  if (n <= 1) return 1;\n  return n * factorial(n - 1);\n}',
        explanation: 'Stops infinite descent before StackOverflowError.',
      },
      {
        language: 'javascript',
        buggyCode: 'function powerSum(n) { return n + powerSum(n - 1); }',
        correctedCode: 'function powerSum(n) {\n  if (n <= 0) return 0;\n  return n + powerSum(n - 1);\n}',
        explanation: 'Prevents RangeError: Maximum call stack size exceeded.',
      },
      {
        language: 'python',
        buggyCode: 'def factorial(n):\n    return n * factorial(n - 1)',
        correctedCode: 'def factorial(n):\n    if n <= 1: return 1\n    return n * factorial(n - 1)',
        explanation: 'Avoids RecursionError in Python.',
      },
      {
        language: 'css',
        buggyCode: '.portal-orb { opacity: 0.7; }',
        correctedCode: '@keyframes pulse { 50% { opacity: 1; } }\n.portal-orb { animation: pulse 3s infinite; }',
        explanation: 'Animates the portal orb smoothly with @keyframes.',
      },
    ],
  },
];
