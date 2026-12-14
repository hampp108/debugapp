import { KingdomId } from './gameWorld';
import { LIBRARY_LESSONS } from './libraryCurriculum';
import { LanguageId } from '../engine/types';
import { computeEarnedSkillPoints } from '../firebase';

export type SkillState = 'locked' | 'available' | 'unlocked' | 'mastered';

export interface SkillNode {
  id: string;
  language: LanguageId;
  name: string;
  tier: 1 | 2 | 3 | 4;
  x: number; // SVG map coordinate out of 1000
  y: number; // SVG map coordinate out of 580
  parentIds: string[];
  spCost: 1 | 2;
  minLangXp: number;
  requiredLessonIds: string[];
  requiredQuestIds: string[];
  requiredBossId?: KingdomId;
  kingdomId: KingdomId;
  description: string;
  lore: string;
  learningObjectives: string[];
  rewardAbility: string;
  rewardBadge: string;
}

export interface LanguageBranchReward {
  language: LanguageId;
  branchName: string;
  masteryTitle: string;
  masteryBadge: string;
  bonusXp: number;
  auraColor: string;
  description: string;
}

export const LANGUAGE_BRANCH_REWARDS: Record<LanguageId, LanguageBranchReward> = {
  java: {
    language: 'java',
    branchName: 'Fortress of Objects Path',
    masteryTitle: 'Grand Architect of Types',
    masteryBadge: 'Aegis of the JVM',
    bonusXp: 150,
    auraColor: '#E5A93C',
    description:
      'Mastering all 8 Java skills forges type-safe mastery across methods, OOP blueprints, exception guards, and collections.',
  },
  javascript: {
    language: 'javascript',
    branchName: 'Realm of Interactivity Path',
    masteryTitle: 'Weaver of Async Signals',
    masteryBadge: 'Pulse of the Event Loop',
    bonusXp: 150,
    auraColor: '#9FE870',
    description:
      'Mastering all 7 JavaScript skills awakens full command of closures, arrays, DOM manipulation, events, and Promises.',
  },
  python: {
    language: 'python',
    branchName: "Serpent's Domain Path",
    masteryTitle: 'Sage of the Clean Stack',
    masteryBadge: 'Crown of Pythonic Clarity',
    bonusXp: 150,
    auraColor: '#76D39B',
    description:
      'Mastering all 8 Python skills attunes your craft across indentation, collections, OOP, file workflows, and recursion.',
  },
  html: {
    language: 'html',
    branchName: 'Architecture Kingdom Path',
    masteryTitle: 'Warden of Semantic Vaults',
    masteryBadge: 'Seal of Accessible Craft',
    bonusXp: 150,
    auraColor: '#D47B3E',
    description:
      'Mastering all 6 HTML skills fortifies document structure, semantic landmarks, accessible media, and ARIA-ready forms.',
  },
  css: {
    language: 'css',
    branchName: 'Styling Dimension Path',
    masteryTitle: 'Sculptor of Living Grids',
    masteryBadge: 'Prism of Responsive Motion',
    bonusXp: 150,
    auraColor: '#A8E063',
    description:
      'Mastering all 8 CSS skills harmonizes cascade specificity, box geometry, Flexbox, Grid, breakpoints, and keyframe motion.',
  },
};

export const SKILL_NODES: SkillNode[] = [
  // ================= JAVA (8 Skills) =================
  {
    id: 'java-vars-types',
    language: 'java',
    name: 'Variables and Data Types',
    tier: 1,
    x: 120,
    y: 290,
    parentIds: [],
    spCost: 1,
    minLangXp: 0,
    requiredLessonIds: ['java-vars-types'],
    requiredQuestIds: [],
    kingdomId: 'syntax-forest',
    description:
      'Declare strongly typed containers (int, double, boolean, String) and banish semicolon and literal mismatches.',
    lore: 'The root rune of Syntax Forest—every JVM spell begins with cleanly bound memory vessels.',
    learningObjectives: [
      'Distinguish int, double, boolean, char, and String declarations',
      'Spot missing semicolons and quoted numeric literal bugs',
      'Avoid implicit integer truncation during division',
    ],
    rewardAbility: 'Type Shield · Highlights static type mismatches faster',
    rewardBadge: 'Initiate of Strong Types',
  },
  {
    id: 'java-conditions',
    language: 'java',
    name: 'Conditions',
    tier: 2,
    x: 270,
    y: 180,
    parentIds: ['java-vars-types'],
    spCost: 1,
    minLangXp: 60,
    requiredLessonIds: ['java-operators-cond'],
    requiredQuestIds: ['quest-sf-1'],
    kingdomId: 'logic-dungeon',
    description:
      'Control branching paths with boolean logic, && / || operators, and non-shadowed if-else ladders.',
    lore: 'Forges your compass through forked obsidian chambers where a single inverted operator seals the gate.',
    learningObjectives: [
      'Combine conditions accurately with &&, ||, and !',
      'Compare Strings with .equals() instead of ==',
      'Order threshold checks from strictest to broadest',
    ],
    rewardAbility: 'Truth Lens · Reveals unreachable conditional branches',
    rewardBadge: 'Keeper of Boolean Gates',
  },
  {
    id: 'java-loops',
    language: 'java',
    name: 'Loops',
    tier: 2,
    x: 270,
    y: 400,
    parentIds: ['java-vars-types'],
    spCost: 1,
    minLangXp: 60,
    requiredLessonIds: ['java-loops-bounds'],
    requiredQuestIds: ['quest-ll-1'],
    kingdomId: 'loop-labyrinth',
    description:
      'Master for and while iteration, state progress updates, and inclusive vs exclusive boundary checks.',
    lore: 'Breaks the hypnosis of the Infinite Loop Serpent inside torchlit stone corridors.',
    learningObjectives: [
      'Guarantee every while loop mutates its termination variable',
      'Trace off-by-one boundaries (< vs <=) on small inputs',
      'Use break and continue cleanly without skipping updates',
    ],
    rewardAbility: 'Cycle Breaker · Traces loop termination steps',
    rewardBadge: 'Pathfinder of Cycles',
  },
  {
    id: 'java-arrays',
    language: 'java',
    name: 'Arrays',
    tier: 3,
    x: 470,
    y: 400,
    parentIds: ['java-loops'],
    spCost: 1,
    minLangXp: 150,
    requiredLessonIds: ['java-arrays-strings'],
    requiredQuestIds: ['quest-aa-1'],
    kingdomId: 'array-arena',
    description:
      'Traverse 0-indexed memory vaults safely from 0 to arr.length - 1 without triggering bounds crashes.',
    lore: 'Anchors your footing across floating brass vaults suspended above the Index Reaper chasm.',
    learningObjectives: [
      'Iterate strictly with i < arr.length to stay inside 0..N-1',
      'Safely compute sums, maxima, and reverse scans',
      'Check String lengths and character bounds cleanly',
    ],
    rewardAbility: 'Bounds Ward · Guards index 0 through length - 1',
    rewardBadge: 'Vault Sentinel',
  },
  {
    id: 'java-methods',
    language: 'java',
    name: 'Methods',
    tier: 3,
    x: 470,
    y: 180,
    parentIds: ['java-conditions'],
    spCost: 1,
    minLangXp: 150,
    requiredLessonIds: ['java-methods-oop'],
    requiredQuestIds: ['quest-ff-1'],
    kingdomId: 'function-fortress',
    description:
      'Architect reusable static methods with typed parameter contracts and guaranteed return paths.',
    lore: 'Unlocks the clockwork conduits of Function Fortress so inputs convert cleanly into return values.',
    learningObjectives: [
      'Match parameter counts, order, and declared return types',
      'Guarantee every execution branch returns a valid value',
      'Separate pure computation helpers from System.out printing',
    ],
    rewardAbility: 'Conduit Flow · Verifies return contract completeness',
    rewardBadge: 'Citadel Conduit Smith',
  },
  {
    id: 'java-oop',
    language: 'java',
    name: 'OOP',
    tier: 4,
    x: 675,
    y: 120,
    parentIds: ['java-methods'],
    spCost: 2,
    minLangXp: 280,
    requiredLessonIds: ['java-methods-oop'],
    requiredQuestIds: ['quest-ff-2'],
    kingdomId: 'function-fortress',
    description:
      'Design modular classes, encapsulation boundaries, static vs instance behavior, and clean state contracts.',
    lore: 'The high bastion of Java—shape living blueprints where data and behavior unite in harmony.',
    learningObjectives: [
      'Encapsulate state behind clear class and method boundaries',
      'Prevent integer division and precision loss in calculations',
      'Compose helper methods into maintainable object systems',
    ],
    rewardAbility: 'Blueprint Sigil · Enhances class architecture clarity',
    rewardBadge: 'Object Warden',
  },
  {
    id: 'java-exceptions',
    language: 'java',
    name: 'Exception Handling',
    tier: 4,
    x: 675,
    y: 290,
    parentIds: ['java-methods', 'java-arrays'],
    spCost: 2,
    minLangXp: 320,
    requiredLessonIds: ['java-recursion-exceptions'],
    requiredQuestIds: ['quest-aa-2'],
    kingdomId: 'array-arena',
    description:
      'Defend code against NullPointerException, division by zero, and invalid inputs before crashes occur.',
    lore: 'Tempers defensive guards that deflect hollow null spears before they strike runtime.',
    learningObjectives: [
      'Guard nullable String and array references with == null checks',
      'Validate divisors and array indices prior to access',
      'Diagnose stack traces by reading the exception type and line',
    ],
    rewardAbility: 'Null Ward · Pre-validates nullable references',
    rewardBadge: 'Guardian Against Crashes',
  },
  {
    id: 'java-collections',
    language: 'java',
    name: 'Collections',
    tier: 4,
    x: 870,
    y: 290,
    parentIds: ['java-oop', 'java-exceptions'],
    spCost: 2,
    minLangXp: 420,
    requiredLessonIds: ['java-arrays-strings', 'java-recursion-exceptions'],
    requiredQuestIds: ['quest-rr-1'],
    requiredBossId: 'syntax-forest',
    kingdomId: 'recursion-realm',
    description:
      'Synthesize dynamic sequences, key-value lookups, and recursive traversal across structured data collections.',
    lore: 'The apex relic of the Java Citadel—command vast datasets without losing a single reference.',
    learningObjectives: [
      'Aggregate, filter, and search ordered collections safely',
      'Prevent off-by-one and empty-collection edge failures',
      'Combine iteration and recursion to process nested structures',
    ],
    rewardAbility: 'Archive Mastery · Full-spectrum JVM debugging aura',
    rewardBadge: 'Grand JVM Sovereign',
  },

  // ================= JAVASCRIPT (7 Skills) =================
  {
    id: 'js-variables',
    language: 'javascript',
    name: 'Variables',
    tier: 1,
    x: 120,
    y: 290,
    parentIds: [],
    spCost: 1,
    minLangXp: 0,
    requiredLessonIds: ['js-vars-coercion'],
    requiredQuestIds: [],
    kingdomId: 'syntax-forest',
    description:
      'Master let, const, block scope, and explicit type conversions to avoid silent string concatenation traps.',
    lore: 'Stabilizes the shifting currents of the Realm of Interactivity before coercion storms hit.',
    learningObjectives: [
      'Prefer const by default and let when reassignment is required',
      'Use Number() / parseInt() so numeric inputs add instead of concatenate',
      'Understand undefined vs null vs NaN behavior',
    ],
    rewardAbility: 'Coercion Sight · Exposes implicit string/number swaps',
    rewardBadge: 'Binding Spark',
  },
  {
    id: 'js-conditions-loops',
    language: 'javascript',
    name: 'Conditions and Loops',
    tier: 2,
    x: 300,
    y: 185,
    parentIds: ['js-variables'],
    spCost: 1,
    minLangXp: 60,
    requiredLessonIds: ['js-equality-logic', 'js-loops-iter'],
    requiredQuestIds: ['js-sf-1'],
    kingdomId: 'loop-labyrinth',
    description:
      'Use strict === equality, guard against var loop hoisting leaks, and eliminate infinite loop conditions.',
    lore: 'Illuminates truthy illusions and anchors loop counters in modern block-scoped iterations.',
    learningObjectives: [
      'Prefer === and !== over loose == and != comparisons',
      'Understand truthy vs falsy edge cases (0, "", null)',
      'Trace loop counters and exit guards accurately',
    ],
    rewardAbility: 'Strict Pulse · Flags loose equality illusions',
    rewardBadge: 'Strict Sentinel',
  },
  {
    id: 'js-functions',
    language: 'javascript',
    name: 'Functions',
    tier: 2,
    x: 300,
    y: 395,
    parentIds: ['js-variables'],
    spCost: 1,
    minLangXp: 60,
    requiredLessonIds: ['js-functions-closures'],
    requiredQuestIds: ['js-ll-1'],
    kingdomId: 'function-fortress',
    description:
      'Write pure arrow and function declarations with explicit return statements and predictable closures.',
    lore: 'Channels lexical scope through clockwork conduits without leaking undefined values.',
    learningObjectives: [
      'Always include explicit return inside block-bodied arrow functions',
      'Leverage lexical closures and pure parameter transformations',
      'Avoid accidental mutation of shared outer state',
    ],
    rewardAbility: 'Closure Anchor · Tracks lexical scope bindings',
    rewardBadge: 'Chronicle Weaver',
  },
  {
    id: 'js-arrays-objects',
    language: 'javascript',
    name: 'Arrays and Objects',
    tier: 3,
    x: 520,
    y: 185,
    parentIds: ['js-conditions-loops'],
    spCost: 1,
    minLangXp: 150,
    requiredLessonIds: ['js-arrays-objects'],
    requiredQuestIds: ['js-aa-1'],
    kingdomId: 'array-arena',
    description:
      'Transform arrays with map/filter/reduce, guard missing object keys, and stay within 0..length-1.',
    lore: 'Tames wild JSON glyphs and keeps every array scan within safe boundary glyphs.',
    learningObjectives: [
      'Use optional chaining (?.) and nullish checks on nested objects',
      'Avoid mutating arrays unexpectedly during iteration',
      'Iterate safely without reading past array.length - 1',
    ],
    rewardAbility: 'Object Compass · Safeguards deep property reads',
    rewardBadge: 'Collection Tamer',
  },
  {
    id: 'js-dom',
    language: 'javascript',
    name: 'DOM Manipulation',
    tier: 3,
    x: 520,
    y: 395,
    parentIds: ['js-functions'],
    spCost: 1,
    minLangXp: 150,
    requiredLessonIds: ['js-dom-events'],
    requiredQuestIds: ['js-ld-1'],
    kingdomId: 'logic-dungeon',
    description:
      'Query elements reliably, guard null selectors, and update textContent safely without XSS risks.',
    lore: 'Connects live script runes to the living document tree of the browser realm.',
    learningObjectives: [
      'Verify querySelector results before reading properties',
      'Prefer textContent over raw HTML injection for user text',
      'Keep UI state and DOM attributes synchronized cleanly',
    ],
    rewardAbility: 'Tree Sight · Traces selector & node bindings',
    rewardBadge: 'DOM Conjurer',
  },
  {
    id: 'js-events',
    language: 'javascript',
    name: 'Events',
    tier: 4,
    x: 715,
    y: 395,
    parentIds: ['js-dom'],
    spCost: 2,
    minLangXp: 240,
    requiredLessonIds: ['js-dom-events'],
    requiredQuestIds: ['js-ff-1'],
    kingdomId: 'function-fortress',
    description:
      'Handle bubbling, preventDefault, delegation, and clean event listener lifecycles without memory leaks.',
    lore: 'Commands the lightning signals arcing across interactive interfaces.',
    learningObjectives: [
      'Prevent unintended form reloads using event.preventDefault()',
      'Pass callback references instead of invoking handlers immediately',
      'Use event delegation cleanly on parent containers',
    ],
    rewardAbility: 'Signal Guard · Prevents premature listener calls',
    rewardBadge: 'Maestro of Signals',
  },
  {
    id: 'js-promises',
    language: 'javascript',
    name: 'Promises and Async/Await',
    tier: 4,
    x: 870,
    y: 290,
    parentIds: ['js-arrays-objects', 'js-events'],
    spCost: 2,
    minLangXp: 340,
    requiredLessonIds: ['js-functions-closures', 'js-dom-events'],
    requiredQuestIds: ['js-rr-1'],
    requiredBossId: 'syntax-forest',
    kingdomId: 'recursion-realm',
    description:
      'Coordinate asynchronous execution order, handle rejected promises, and avoid unawaited race conditions.',
    lore: 'The pinnacle art of JS—bending time cleanly so async tasks resolve in harmony.',
    learningObjectives: [
      'Await Promises before reading resolved values',
      'Wrap async operations in try/catch error boundaries',
      'Chain and parallelize independent Promises with Promise.all',
    ],
    rewardAbility: 'Temporal Sync · Exposes missing await chains',
    rewardBadge: 'Sovereign of Async',
  },

  // ================= PYTHON (8 Skills) =================
  {
    id: 'py-vars-types',
    language: 'python',
    name: 'Variables and Data Types',
    tier: 1,
    x: 120,
    y: 290,
    parentIds: [],
    spCost: 1,
    minLangXp: 0,
    requiredLessonIds: ['py-vars-indent'],
    requiredQuestIds: [],
    kingdomId: 'syntax-forest',
    description:
      'Craft clean 4-space indented Python blocks, convert str/int inputs cleanly, and master f-strings.',
    lore: 'In the Serpent’s Domain, whitespace itself carries power—a single misaligned tab shatters the spell.',
    learningObjectives: [
      'Maintain consistent 4-space indentation under colons (:)',
      'Convert input strings with int() or float() before math',
      'Understand / (float division) vs // (floor division)',
    ],
    rewardAbility: 'Indent Compass · Spots whitespace drift instantly',
    rewardBadge: 'Serpent Initiate',
  },
  {
    id: 'py-conditions',
    language: 'python',
    name: 'Conditions',
    tier: 2,
    x: 270,
    y: 180,
    parentIds: ['py-vars-types'],
    spCost: 1,
    minLangXp: 60,
    requiredLessonIds: ['py-cond-truthiness'],
    requiredQuestIds: ['py-sf-1'],
    kingdomId: 'logic-dungeon',
    description:
      'Write readable if/elif/else gates using and, or, not, and Pythonic truthiness checks.',
    lore: 'Dispels shadows around Python’s `and` / `or` logic and `is None` identity runes.',
    learningObjectives: [
      'Use is None / is not None instead of == None',
      'Order elif thresholds cleanly from highest to lowest',
      'Avoid truthiness bugs where 0 or "" behaves unexpectedly',
    ],
    rewardAbility: 'Truthiness Lantern · Clarifies None vs 0 checks',
    rewardBadge: 'Oracle of Truth',
  },
  {
    id: 'py-loops',
    language: 'python',
    name: 'Loops',
    tier: 2,
    x: 270,
    y: 400,
    parentIds: ['py-vars-types'],
    spCost: 1,
    minLangXp: 60,
    requiredLessonIds: ['py-loops-range'],
    requiredQuestIds: ['py-ll-1'],
    kingdomId: 'loop-labyrinth',
    description:
      'Command range(start, stop), enumerate(), and while loop state counters without infinite loops.',
    lore: 'Remember the sacred Python rule: range(a, b) stops just shy of b!',
    learningObjectives: [
      'Pass range(1, n + 1) when n must be included',
      'Increment while counters inside the loop body',
      'Use enumerate() instead of manual index juggling',
    ],
    rewardAbility: 'Range Calibrator · Highlights stop-exclusive bounds',
    rewardBadge: 'Serpent Strider',
  },
  {
    id: 'py-lists-dicts',
    language: 'python',
    name: 'Lists and Dictionaries',
    tier: 3,
    x: 470,
    y: 400,
    parentIds: ['py-loops'],
    spCost: 1,
    minLangXp: 150,
    requiredLessonIds: ['py-lists-dicts'],
    requiredQuestIds: ['py-aa-1'],
    kingdomId: 'array-arena',
    description:
      'Eliminate IndexError, KeyError, and aliasing surprises using safe bounds and dict.get().',
    lore: 'Guards the Serpent’s treasure vaults where missing dict keys unleash sudden KeyErrors.',
    learningObjectives: [
      'Use dict.get(key, default) to prevent KeyError crashes',
      'Keep list indices within 0..len(items) - 1',
      'Copy lists before mutating instead of sharing references',
    ],
    rewardAbility: 'Vault Key · Guards dict & list lookups',
    rewardBadge: 'Keeper of Collections',
  },
  {
    id: 'py-functions',
    language: 'python',
    name: 'Functions',
    tier: 3,
    x: 470,
    y: 180,
    parentIds: ['py-conditions'],
    spCost: 1,
    minLangXp: 150,
    requiredLessonIds: ['py-functions-modules'],
    requiredQuestIds: ['py-ld-1'],
    kingdomId: 'function-fortress',
    description:
      'Define clean def helpers, prevent mutable default argument traps, and always return values explicitly.',
    lore: 'Seals the mutable-default curse that traps novice Pythonistas in shared list ghosts.',
    learningObjectives: [
      'Never use [] or {} as a mutable default parameter',
      'Return values explicitly instead of returning implicit None',
      'Distinguish local variables from outer module scope',
    ],
    rewardAbility: 'Pure Signature · Detects mutable default pitfalls',
    rewardBadge: 'Definer of Scrolls',
  },
  {
    id: 'py-oop',
    language: 'python',
    name: 'OOP',
    tier: 4,
    x: 675,
    y: 120,
    parentIds: ['py-functions'],
    spCost: 2,
    minLangXp: 280,
    requiredLessonIds: ['py-functions-modules'],
    requiredQuestIds: ['py-ff-1'],
    kingdomId: 'function-fortress',
    description:
      'Construct classes with __init__, explicit self bindings, and clean instance attribute encapsulation.',
    lore: 'Binds living class constructs where every method honors self and clean state initialization.',
    learningObjectives: [
      'Pass self as the first parameter on instance methods',
      'Initialize per-instance attributes inside __init__',
      'Keep class attributes separate from instance data',
    ],
    rewardAbility: 'Self Sigil · Ensures clean object state bindings',
    rewardBadge: 'Architect of Classes',
  },
  {
    id: 'py-file-handling',
    language: 'python',
    name: 'File Handling',
    tier: 4,
    x: 675,
    y: 290,
    parentIds: ['py-functions', 'py-lists-dicts'],
    spCost: 2,
    minLangXp: 300,
    requiredLessonIds: ['py-exceptions-recursion'],
    requiredQuestIds: ['py-aa-1'],
    kingdomId: 'array-arena',
    description:
      'Use context managers (with open) and try/except error handling to parse structured data safely.',
    lore: 'Prevents resource leaks and malformed line crashes when reading ancient archive scrolls.',
    learningObjectives: [
      'Close resources automatically with context managers',
      'Strip trailing newlines and handle empty lines safely',
      'Catch specific exceptions like ValueError and KeyError',
    ],
    rewardAbility: 'Scroll Seal · Protects I/O and exception boundaries',
    rewardBadge: 'Archivist of Streams',
  },
  {
    id: 'py-recursion',
    language: 'python',
    name: 'Recursion',
    tier: 4,
    x: 870,
    y: 290,
    parentIds: ['py-oop', 'py-file-handling'],
    spCost: 2,
    minLangXp: 380,
    requiredLessonIds: ['py-exceptions-recursion'],
    requiredQuestIds: ['py-rr-1'],
    requiredBossId: 'syntax-forest',
    kingdomId: 'recursion-realm',
    description:
      'Tame RecursionError by crafting unreachable-proof base cases and shrinking recursive parameters.',
    lore: 'Ascend the Serpent’s Mirror Spire where every call unwinds smoothly back to truth.',
    learningObjectives: [
      'Establish an explicit base case before recursing',
      'Shrink n or sequence slice on every recursive call',
      'Recognize stack depth limits and RecursionError triggers',
    ],
    rewardAbility: 'Mirror Balance · Traces recursive stack unwinding',
    rewardBadge: 'Sovereign of the Serpent',
  },

  // ================= HTML (6 Skills) =================
  {
    id: 'html-doc-structure',
    language: 'html',
    name: 'Document Structure',
    tier: 1,
    x: 130,
    y: 290,
    parentIds: [],
    spCost: 1,
    minLangXp: 0,
    requiredLessonIds: ['html-structure-tags'],
    requiredQuestIds: [],
    kingdomId: 'syntax-forest',
    description:
      'Balance opening and closing tags cleanly and follow valid HTML5 document nesting rules.',
    lore: 'Lays the bedrock stones of the Architecture Kingdom so every monument stands upright.',
    learningObjectives: [
      'Close every non-void tag in Last-In-First-Out nesting order',
      'Recognize void tags such as <img>, <input>, <br>, and <meta>',
      'Structure clean heading hierarchies (<h1> -> <h2> -> <h3>)',
    ],
    rewardAbility: 'Keystone Eye · Highlights mismatched closing tags',
    rewardBadge: 'Foundation Mason',
  },
  {
    id: 'html-elements-attrs',
    language: 'html',
    name: 'Elements and Attributes',
    tier: 2,
    x: 320,
    y: 290,
    parentIds: ['html-doc-structure'],
    spCost: 1,
    minLangXp: 60,
    requiredLessonIds: ['html-links-media'],
    requiredQuestIds: ['html-sf-1'],
    kingdomId: 'syntax-forest',
    description:
      'Enrich elements with valid quoted attributes (id, class, type, role) and eliminate nested control traps.',
    lore: 'Carves precise metadata runes into raw stone tags across the citadel walls.',
    learningObjectives: [
      'Quote attribute values cleanly without unclosed delimiters',
      'Use proper interactive elements (<button> vs clickable <div>)',
      'Avoid nesting <button> inside <a> or vice versa',
    ],
    rewardAbility: 'Attribute Etcher · Validates required tag properties',
    rewardBadge: 'Rune Inscriber',
  },
  {
    id: 'html-links-images',
    language: 'html',
    name: 'Links and Images',
    tier: 3,
    x: 515,
    y: 180,
    parentIds: ['html-elements-attrs'],
    spCost: 1,
    minLangXp: 130,
    requiredLessonIds: ['html-links-media'],
    requiredQuestIds: ['html-aa-1'],
    kingdomId: 'array-arena',
    description:
      'Craft accessible <a> anchors with real href targets and <img> assets with meaningful alt descriptions.',
    lore: 'Restores portals and illuminated frescoes across the Codeverse galleries.',
    learningObjectives: [
      'Provide non-empty alt descriptions on every content <img>',
      'Ensure every <a> link carries a valid href attribute',
      'Use descriptive link text instead of generic "click here"',
    ],
    rewardAbility: 'Portal Sight · Catches missing href and alt text',
    rewardBadge: 'Gallery Cartographer',
  },
  {
    id: 'html-tables-forms',
    language: 'html',
    name: 'Tables and Forms',
    tier: 3,
    x: 515,
    y: 400,
    parentIds: ['html-elements-attrs'],
    spCost: 1,
    minLangXp: 130,
    requiredLessonIds: ['html-lists-tables', 'html-forms-labels'],
    requiredQuestIds: ['html-ld-1'],
    kingdomId: 'logic-dungeon',
    description:
      'Build clean <ul>/<ol> lists, structured data <table> headers, and paired <label for> form inputs.',
    lore: 'Organizes royal ledgers and input gates so every adventurer’s submission reaches its mark.',
    learningObjectives: [
      'Wrap <li> strictly inside <ul> or <ol>',
      'Pair every <label for="x"> with a matching <input id="x">',
      'Use <thead>, <th>, and <td> semantically for tabular data',
    ],
    rewardAbility: 'Ledger Seal · Verifies label/input bindings',
    rewardBadge: 'Master of Ledgers',
  },
  {
    id: 'html-semantic',
    language: 'html',
    name: 'Semantic HTML',
    tier: 4,
    x: 710,
    y: 290,
    parentIds: ['html-links-images', 'html-tables-forms'],
    spCost: 2,
    minLangXp: 230,
    requiredLessonIds: ['html-semantic-landmarks'],
    requiredQuestIds: ['html-ff-1'],
    kingdomId: 'function-fortress',
    description:
      'Replace anonymous <div> soup with meaningful <header>, <nav>, <main>, <article>, <section>, and <footer>.',
    lore: 'Transforms cold stone boxes into living architectural landmarks.',
    learningObjectives: [
      'Place primary page content inside a single <main> landmark',
      'Use <nav> for primary navigation links',
      'Reserve <article> for self-contained distributable content',
    ],
    rewardAbility: 'Landmark Blueprint · Highlights structural hierarchy',
    rewardBadge: 'Cathedral Architect',
  },
  {
    id: 'html-a11y',
    language: 'html',
    name: 'Accessibility',
    tier: 4,
    x: 880,
    y: 290,
    parentIds: ['html-semantic'],
    spCost: 2,
    minLangXp: 310,
    requiredLessonIds: ['html-a11y-architecture'],
    requiredQuestIds: ['html-ff-1'],
    requiredBossId: 'syntax-forest',
    kingdomId: 'recursion-realm',
    description:
      'Champion inclusive web architecture with keyboard-focusable controls, landmarks, labels, and ARIA discipline.',
    lore: 'The crowning seal of HTML—ensuring every traveler in the Codeverse can navigate freely.',
    learningObjectives: [
      'Ensure forms, buttons, and links work cleanly via keyboard',
      'Provide accessible labels, alt text, and logical heading order',
      'Use native HTML semantics before adding ARIA overrides',
    ],
    rewardAbility: 'Beacon of Access · Audits inclusive markup patterns',
    rewardBadge: 'Champion of Inclusive Design',
  },

  // ================= CSS (8 Skills) =================
  {
    id: 'css-selectors',
    language: 'css',
    name: 'Selectors',
    tier: 1,
    x: 120,
    y: 290,
    parentIds: [],
    spCost: 1,
    minLangXp: 0,
    requiredLessonIds: ['css-selectors-cascade'],
    requiredQuestIds: [],
    kingdomId: 'syntax-forest',
    description:
      'Target elements cleanly with class, ID, descendant, and pseudo-class selectors without broken syntax.',
    lore: 'Tunes the first crystal lenses of the Styling Dimension so styles bind to the right nodes.',
    learningObjectives: [
      'Balance every CSS rule { ... } block and terminate declarations with ;',
      'Understand specificity hierarchy (element < class < ID)',
      'Spot typos in property names and missing colons',
    ],
    rewardAbility: 'Cascade Lens · Reveals selector specificity weight',
    rewardBadge: 'Apprentice of Cascade',
  },
  {
    id: 'css-colors-type',
    language: 'css',
    name: 'Colors and Typography',
    tier: 2,
    x: 270,
    y: 180,
    parentIds: ['css-selectors'],
    spCost: 1,
    minLangXp: 60,
    requiredLessonIds: ['css-colors-typography'],
    requiredQuestIds: ['css-sf-1'],
    kingdomId: 'syntax-forest',
    description:
      'Craft readable typographic scales, contrast-safe palettes, line heights, and clean letter spacing.',
    lore: 'Paints glowing runes onto dark slate banners with crisp legibility.',
    learningObjectives: [
      'Balance font-size, font-weight, and comfortable line-height',
      'Ensure high foreground/background contrast ratios',
      'Apply font stacks and text-align cleanly',
    ],
    rewardAbility: 'Chroma Prism · Enhances visual contrast craft',
    rewardBadge: 'Scribe of Contrast',
  },
  {
    id: 'css-box-model',
    language: 'css',
    name: 'Box Model',
    tier: 2,
    x: 270,
    y: 400,
    parentIds: ['css-selectors'],
    spCost: 1,
    minLangXp: 60,
    requiredLessonIds: ['css-box-model'],
    requiredQuestIds: ['css-aa-1'],
    kingdomId: 'array-arena',
    description:
      'Control content width, padding, borders, margins, and border-box sizing so cards never overflow.',
    lore: 'Fortifies every panel’s inner breathing room against cramped edges and broken containers.',
    learningObjectives: [
      'Apply box-sizing: border-box to keep padding inside declared width',
      'Distinguish inner padding from outer margin spacing',
      'Style clean border and border-radius geometry',
    ],
    rewardAbility: 'Box Caliper · Guards spacing & border-box math',
    rewardBadge: 'Spacer of Vaults',
  },
  {
    id: 'css-positioning',
    language: 'css',
    name: 'Positioning',
    tier: 3,
    x: 470,
    y: 180,
    parentIds: ['css-colors-type'],
    spCost: 1,
    minLangXp: 140,
    requiredLessonIds: ['css-grid-positioning'],
    requiredQuestIds: ['css-ff-1'],
    kingdomId: 'function-fortress',
    description:
      'Anchor badges, sticky headers, and overlays accurately with relative, absolute, sticky, and z-index.',
    lore: 'Keeps floating HUD sigils tethered cleanly to their parent containers.',
    learningObjectives: [
      'Pair position: absolute on children with position: relative on parent',
      'Control stacking layers cleanly with z-index',
      'Avoid clipping overlays unintentionally with overflow: hidden',
    ],
    rewardAbility: 'Anchor Pin · Stabilizes layered positioning contexts',
    rewardBadge: 'Navigator of Layers',
  },
  {
    id: 'css-flexbox',
    language: 'css',
    name: 'Flexbox',
    tier: 3,
    x: 470,
    y: 400,
    parentIds: ['css-box-model'],
    spCost: 1,
    minLangXp: 140,
    requiredLessonIds: ['css-flexbox-align'],
    requiredQuestIds: ['css-ll-1'],
    kingdomId: 'loop-labyrinth',
    description:
      'Align navigation rows and centered artifacts using display: flex, justify-content, align-items, and gap.',
    lore: 'Turns crooked corridor banners into balanced, breathing horizontal alignments.',
    learningObjectives: [
      'Enable display: flex before applying justify-content or align-items',
      'Use gap instead of fragile margin hacks between flex children',
      'Control wrapping with flex-wrap: wrap on narrow screens',
    ],
    rewardAbility: 'Axis Beam · Visualizes main vs cross axis alignment',
    rewardBadge: 'Warden of Alignment',
  },
  {
    id: 'css-grid',
    language: 'css',
    name: 'Grid',
    tier: 4,
    x: 675,
    y: 180,
    parentIds: ['css-positioning', 'css-flexbox'],
    spCost: 2,
    minLangXp: 230,
    requiredLessonIds: ['css-grid-positioning'],
    requiredQuestIds: ['css-ff-1'],
    kingdomId: 'function-fortress',
    description:
      'Architect responsive two-dimensional layouts using display: grid, fr tracks, and multi-column gaps.',
    lore: 'Forges architectural symmetry across entire dashboards and spell grids.',
    learningObjectives: [
      'Define proportional tracks with grid-template-columns',
      'Separate cells consistently with gap',
      'Avoid malformed grid values or missing display: grid declarations',
    ],
    rewardAbility: 'Track Lattice · Precision two-dimensional grid control',
    rewardBadge: 'Grid Sovereign',
  },
  {
    id: 'css-responsive',
    language: 'css',
    name: 'Responsive Design',
    tier: 4,
    x: 675,
    y: 400,
    parentIds: ['css-flexbox'],
    spCost: 2,
    minLangXp: 230,
    requiredLessonIds: ['css-responsive-motion'],
    requiredQuestIds: ['css-ld-1'],
    kingdomId: 'logic-dungeon',
    description:
      'Adapt layouts gracefully across mobile and desktop viewports using @media breakpoints and fluid widths.',
    lore: 'Ensures no interface shatters whether viewed on a pocket crystal or citadel monolith.',
    learningObjectives: [
      'Write valid @media queries to adapt columns on narrow viewports',
      'Use max-width: 100% and relative units instead of rigid pixel overflows',
      'Ensure readable spacing and touch targets at every breakpoint',
    ],
    rewardAbility: 'Viewport Morph · Guards fluid breakpoint rules',
    rewardBadge: 'Master of Viewports',
  },
  {
    id: 'css-animations',
    language: 'css',
    name: 'Animations',
    tier: 4,
    x: 870,
    y: 290,
    parentIds: ['css-grid', 'css-responsive'],
    spCost: 2,
    minLangXp: 320,
    requiredLessonIds: ['css-responsive-motion'],
    requiredQuestIds: ['css-ld-1'],
    requiredBossId: 'syntax-forest',
    kingdomId: 'recursion-realm',
    description:
      'Craft smooth GPU-friendly transitions, transform hover states, and @keyframes motion choreography.',
    lore: 'The final enchantment of CSS—breathing living movement into the Codeverse.',
    learningObjectives: [
      'Animate transform and opacity smoothly with transition',
      'Define clean @keyframes loops for ambient glow and motion',
      'Avoid janky layout-thrashing animations on width/left',
    ],
    rewardAbility: 'Kinetic Aura · Unlocks living shader choreography',
    rewardBadge: 'Maestro of Motion',
  },
];

export const SKILL_TREE_NODES = SKILL_NODES;

export function getSkillsByLanguage(language: LanguageId): SkillNode[] {
  return SKILL_NODES.filter((s) => s.language === language);
}

export function computeSpentSkillPoints(unlockedSkills: string[]): number {
  const unlockedSet = new Set(unlockedSkills);
  return SKILL_NODES.reduce((sum, node) => {
    return unlockedSet.has(node.id) ? sum + node.spCost : sum;
  }, 0);
}

export interface SkillRequirementCheck {
  label: string;
  met: boolean;
  actionType?: 'lesson' | 'quest' | 'boss';
  targetId?: string;
}

export interface EvaluatedSkillNode {
  node: SkillNode;
  state: SkillState;
  completionPct: number;
  canUnlockNow: boolean;
  isMasteryReady: boolean;
  parentMet: boolean;
  xpMet: boolean;
  spMet: boolean;
  prereqActivityMet: boolean;
  allRequiredLessonsDone: boolean;
  allRequiredQuestsDone: boolean;
  bossRequirementMet: boolean;
  requirements: SkillRequirementCheck[];
}

export function evaluateSkillNodeState(
  node: SkillNode,
  profile: {
    unlockedSkills: string[];
    masteredSkills: string[];
    completedLessons: string[];
    completedQuests: string[];
    completedPracticeIds: string[];
    defeatedBosses: string[];
    xp: number;
    languageXp: Record<LanguageId, number>;
  },
): EvaluatedSkillNode {
  const unlockedSet = new Set(profile.unlockedSkills || []);
  const masteredSet = new Set(profile.masteredSkills || []);
  const lessonSet = new Set(profile.completedLessons || []);
  const questSet = new Set(profile.completedQuests || []);
  const practiceSet = new Set(profile.completedPracticeIds || []);
  const bossSet = new Set(profile.defeatedBosses || []);

  const spSummary = computeEarnedSkillPoints(profile);
  const spentSp = computeSpentSkillPoints(profile.unlockedSkills || []);
  const availableSp = Math.max(0, spSummary.totalEarned - spentSp);

  const isUnlocked = unlockedSet.has(node.id);
  const parentMet = node.parentIds.every(
    (pid) => unlockedSet.has(pid) || masteredSet.has(pid),
  );
  const langXp = profile.languageXp?.[node.language] ?? 0;
  const xpMet = langXp >= node.minLangXp;
  const spMet = availableSp >= node.spCost;

  const allRequiredLessonsDone = node.requiredLessonIds.every((id) =>
    lessonSet.has(id),
  );
  const allRequiredQuestsDone = node.requiredQuestIds.every((id) =>
    questSet.has(id),
  );
  const bossRequirementMet =
    !node.requiredBossId ||
    bossSet.has(`boss-${node.requiredBossId}:${node.language}`) ||
    bossSet.has(`boss-${node.requiredBossId}`);

  // To unlock a node: parent nodes unlocked + minLangXp met + all required lessons for this node completed
  const prereqActivityMet = allRequiredLessonsDone;

  // Practice drill check for Mastery status
  const relatedPractice = LIBRARY_LESSONS.filter((l) =>
    node.requiredLessonIds.includes(l.id),
  ).flatMap((l) => l.practiceExercises);
  const solvedPracticeCount = relatedPractice.filter((ex) =>
    practiceSet.has(ex.id),
  ).length;
  const practiceMet = relatedPractice.length === 0 || solvedPracticeCount >= 1;

  const isMasteryReady =
    isUnlocked &&
    allRequiredLessonsDone &&
    allRequiredQuestsDone &&
    bossRequirementMet &&
    practiceMet;

  const isMastered = masteredSet.has(node.id) || isMasteryReady;

  const canUnlockNow =
    !isUnlocked && parentMet && xpMet && prereqActivityMet && spMet;

  let state: SkillState = 'locked';
  if (isMastered && isUnlocked) state = 'mastered';
  else if (isUnlocked) state = 'unlocked';
  else if (parentMet && xpMet && prereqActivityMet) state = 'available';

  // Completion % across concrete learning milestones
  const totalMilestones =
    node.requiredLessonIds.length +
    node.requiredQuestIds.length +
    (node.requiredBossId ? 1 : 0) +
    1; // +1 for unlocking/practice
  const doneMilestones =
    node.requiredLessonIds.filter((id) => lessonSet.has(id)).length +
    node.requiredQuestIds.filter((id) => questSet.has(id)).length +
    (node.requiredBossId && bossRequirementMet ? 1 : 0) +
    (isUnlocked ? 1 : 0);
  const completionPct = Math.min(
    100,
    Math.round((doneMilestones / Math.max(1, totalMilestones)) * 100),
  );

  const requirements: SkillRequirementCheck[] = [
    ...node.parentIds.map((pid) => {
      const parentNode = SKILL_NODES.find((s) => s.id === pid);
      return {
        label: `Unlock prerequisite skill: ${parentNode?.name || pid}`,
        met: unlockedSet.has(pid) || masteredSet.has(pid),
      };
    }),
    ...(node.minLangXp > 0
      ? [
          {
            label: `Earn ${node.minLangXp} ${node.language.toUpperCase()} XP (current: ${langXp})`,
            met: xpMet,
          },
        ]
      : []),
    ...node.requiredLessonIds.map((lid) => {
      const lessonTitle = LIBRARY_LESSONS.find((l) => l.id === lid)?.title || lid;
      return {
        label: `Complete lesson: ${lessonTitle}`,
        met: lessonSet.has(lid),
        actionType: 'lesson' as const,
        targetId: lid,
      };
    }),
    ...node.requiredQuestIds.map((qid) => ({
      label: `Win Arena Quest (${qid})`,
      met: questSet.has(qid),
      actionType: 'quest' as const,
      targetId: qid,
    })),
    ...(node.requiredBossId
      ? [
          {
            label: `Defeat ${node.requiredBossId.replace('-', ' ')} Kingdom Boss`,
            met: bossRequirementMet,
            actionType: 'boss' as const,
            targetId: node.requiredBossId,
          },
        ]
      : []),
  ];

  return {
    node,
    state,
    completionPct,
    canUnlockNow,
    isMasteryReady,
    parentMet,
    xpMet,
    spMet,
    prereqActivityMet,
    allRequiredLessonsDone,
    allRequiredQuestsDone,
    bossRequirementMet,
    requirements,
  };
}

export function isLanguageBranchMastered(
  language: LanguageId,
  unlockedSkills: string[],
  masteredSkills: string[],
): boolean {
  const branchNodes = getSkillsByLanguage(language);
  return (
    branchNodes.length > 0 &&
    branchNodes.every(
      (n) => unlockedSkills.includes(n.id) && masteredSkills.includes(n.id),
    )
  );
}
