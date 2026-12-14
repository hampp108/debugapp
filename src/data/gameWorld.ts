import { TestCase } from '../engine/javaRunner';

export type KingdomId =
  | 'syntax-forest'
  | 'loop-labyrinth'
  | 'array-arena'
  | 'logic-dungeon'
  | 'function-fortress'
  | 'recursion-realm';

export type MonsterId =
  | 'syntax-goblin'
  | 'infinite-loop-monster'
  | 'array-index-phantom'
  | 'null-pointer-beast'
  | 'logic-glitch'
  | 'recursion-hydra';

export interface Kingdom {
  id: KingdomId;
  order: number;
  name: string;
  subtitle: string;
  topic: string;
  difficulty: 'Novice' | 'Apprentice' | 'Adept' | 'Strategist' | 'Architect' | 'Master';
  atmosphere: string;
  lore: string;
  accentColor: string;
  glowColor: string;
  imageUrl?: string;
  mapPosition: { x: number; y: number };
}

export interface Quest {
  id: string;
  kingdomId: KingdomId;
  codeName: string;
  title: string;
  monsterId: MonsterId;
  difficulty: 'Novice' | 'Apprentice' | 'Adept' | 'Master';
  xpReward: number;
  expectedBugType: 'syntax' | 'runtime' | 'logical';
  storyIntro: string;
  objective: string;
  hints: string[];
  starterCode: string;
  solutionCode: string;
  lessonSummary: string;
  testCases: TestCase[];
}

export interface Monster {
  id: MonsterId;
  name: string;
  title: string;
  errorCategory: 'Syntax Error' | 'Runtime Error' | 'Logical Error';
  difficulty: 'Common' | 'Uncommon' | 'Rare' | 'Boss';
  kingdomId: KingdomId;
  imageUrl?: string;
  lore: string;
  exampleCode: string;
  weakness: string;
  relatedQuestIds: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  xpBonus: number;
  kingdomId?: KingdomId;
}

export interface DemoHero {
  uid: string;
  displayName: string;
  title: string;
  level: number;
  xp: number;
  monstersDefeated: number;
  isDemo: true;
}

export const ART_ASSETS = {
  mainBackdrop: '/src/assets/images/portal_java_fortress_1796922341031.jpg',
  sunlitKingdomIntro: '/src/assets/images/sunlit_emerald_kingdom_intro_1797189803981.jpg',
  floatingKingdom: '/src/assets/images/floating_kingdom_codeverse_1796928915919.jpg',
  heroPortal: '/src/assets/images/hero_codeverse_portal_1796921341708.jpg',
  worldMap: '/src/assets/images/fantasy_continent_codeverse_map_1797181257428.jpg',
  worldMapHorizon: '/src/assets/images/world_map_codeverse_1796921341897.jpg',
  syntaxForest: '/src/assets/images/kingdom_syntax_forest_1796921341604.jpg',
  loopLabyrinth: '/src/assets/images/kingdom_loop_labyrinth_1796921343212.jpg',
  arrayArena: '/src/assets/images/kingdom_array_arena_1796925244184.jpg',
  logicDungeon: '/src/assets/images/kingdom_logic_dungeon_1796925244084.jpg',
  functionFortress: '/src/assets/images/kingdom_function_fortress_1796925243902.jpg',
  recursionRealm: '/src/assets/images/kingdom_recursion_realm_1796925245186.jpg',
  librarySanctuary: '/src/assets/images/library_academy_sanctuary_1796925245579.jpg',
  libraryGrandHall: '/src/assets/images/library_grand_sanctuary_1797189804302.jpg',
  arenaBoss: '/src/assets/images/monster_arena_boss_1796925246186.jpg',
  battleArenaColosseum: '/src/assets/images/battle_arena_colosseum_1797189803100.jpg',
  playgroundArcaneForge: '/src/assets/images/playground_arcane_forge_1797189804127.jpg',
  skillTreeGrove: '/src/assets/images/skill_tree_sacred_grove_1797189803832.jpg',
  hydraMonster: '/src/assets/images/monster_bestiary_hydra_1796921342940.jpg',
  debuggerAvatar: '/src/assets/images/adventurer_debugger_avatar_1796921343436.jpg',
};

export const KINGDOMS: Kingdom[] = [
  {
    id: 'syntax-forest',
    order: 1,
    name: 'Syntax Forest',
    subtitle: 'Kingdom 01',
    topic: 'Syntax & Compilation Errors',
    difficulty: 'Novice',
    atmosphere: 'Emerald Mist · Carved Monoliths',
    lore: 'Ancient stone monoliths once hummed with valid code incantations. Now shattered semicolons, mismatched types, and broken markup fracture the forest canopy.',
    accentColor: '#9FE870',
    glowColor: 'rgba(159, 232, 112, 0.35)',
    imageUrl: ART_ASSETS.syntaxForest,
    mapPosition: { x: 25.5, y: 28 },
  },
  {
    id: 'loop-labyrinth',
    order: 2,
    name: 'Loop Labyrinth',
    subtitle: 'Kingdom 02',
    topic: 'Loops & Infinite-Loop Errors',
    difficulty: 'Apprentice',
    atmosphere: 'Torchlit Stone · Endless Corridors',
    lore: 'Concentric archways twist endlessly around explorers whose loop counters fail to advance, terminate one step early, or misalign Flex tracks.',
    accentColor: '#E5A93C',
    glowColor: 'rgba(229, 169, 60, 0.35)',
    imageUrl: ART_ASSETS.loopLabyrinth,
    mapPosition: { x: 66.5, y: 24.5 },
  },
  {
    id: 'array-arena',
    order: 3,
    name: 'Array Arena',
    subtitle: 'Kingdom 03',
    topic: 'Arrays, Lists & Indexing',
    difficulty: 'Adept',
    atmosphere: 'Floating Monoliths · Brass Vaults',
    lore: 'Indexed stone vaults hover above a bottomless abyss. One index past length - 1 plunges careless adventurers into chaos.',
    accentColor: '#D47B3E',
    glowColor: 'rgba(212, 123, 62, 0.35)',
    imageUrl: ART_ASSETS.arrayArena,
    mapPosition: { x: 87, y: 47.5 },
  },
  {
    id: 'logic-dungeon',
    order: 4,
    name: 'Logic Dungeon',
    subtitle: 'Kingdom 04',
    topic: 'Conditions & Logical Errors',
    difficulty: 'Strategist',
    atmosphere: 'Obsidian Caverns · Forked Gates',
    lore: 'Twin stone doors react to boolean runes. Inverted operators and shadowed branches lead travelers to the wrong chamber even when the code runs.',
    accentColor: '#8FB369',
    glowColor: 'rgba(143, 179, 105, 0.35)',
    imageUrl: ART_ASSETS.logicDungeon,
    mapPosition: { x: 60.5, y: 69.5 },
  },
  {
    id: 'function-fortress',
    order: 5,
    name: 'Function Fortress',
    subtitle: 'Kingdom 05',
    topic: 'Functions, Methods & Grid Craft',
    difficulty: 'Architect',
    atmosphere: 'Clockwork Citadel · Brass Forges',
    lore: 'Monumental brass conduits accept parameters and forge return values. Missing returns, truncated math, and unstyled grids stall the citadel gears.',
    accentColor: '#E5A93C',
    glowColor: 'rgba(229, 169, 60, 0.35)',
    imageUrl: ART_ASSETS.functionFortress,
    mapPosition: { x: 53.5, y: 43.5 },
  },
  {
    id: 'recursion-realm',
    order: 6,
    name: 'Recursion Realm',
    subtitle: 'Kingdom 06',
    topic: 'Recursion & Stack Errors',
    difficulty: 'Master',
    atmosphere: 'Infinite Staircase · Mirror Spire',
    lore: 'A surreal spire of self-similar stairs and floating mirrors. Without a true base case, every call descends until the stack shatters.',
    accentColor: '#9FE870',
    glowColor: 'rgba(159, 232, 112, 0.35)',
    imageUrl: ART_ASSETS.recursionRealm,
    mapPosition: { x: 24.5, y: 78 },
  },
];

export const QUESTS: Quest[] = [
  {
    id: 'quest-sf-1',
    kingdomId: 'syntax-forest',
    codeName: 'Mission 01',
    title: 'The Broken Spell',
    monsterId: 'syntax-goblin',
    difficulty: 'Novice',
    xpReward: 120,
    expectedBugType: 'syntax',
    storyIntro:
      'Near the mossy entrance of Syntax Forest, a Syntax Goblin chewed the trailing punctuation off an ancient awakening scroll. Restore the statement so the monolith speaks.',
    objective: 'Fix the compilation syntax error so the program prints "Restore the Codeverse".',
    hints: [
      'Every Java statement inside a method must terminate with a semicolon (;).',
      'Inspect line 3 where the String variable chant is declared.',
    ],
    starterCode: `public class Main {
  public static void main(String[] args) {
    String chant = "Restore the Codeverse"
    System.out.println(chant);
  }
}`,
    solutionCode: `public class Main {
  public static void main(String[] args) {
    String chant = "Restore the Codeverse";
    System.out.println(chant);
  }
}`,
    lessonSummary:
      'Java requires a semicolon (;) at the end of every declaration and expression statement so the compiler knows where one instruction ends and the next begins.',
    testCases: [
      {
        id: 'sf1-t1',
        label: 'Awakening Chant Output',
        inputDescription: 'Main.main()',
        expectedOutput: 'Restore the Codeverse',
      },
    ],
  },
  {
    id: 'quest-sf-2',
    kingdomId: 'syntax-forest',
    codeName: 'Mission 02',
    title: 'Monolith of Mismatched Types',
    monsterId: 'syntax-goblin',
    difficulty: 'Novice',
    xpReward: 150,
    expectedBugType: 'syntax',
    storyIntro:
      'Deep among the monoliths, a rune counter expects an integer number of runes, yet a Goblin inscribed text inside an int vessel.',
    objective: 'Correct the variable type mismatch so runes holds the integer 7 and prints "Power: 21".',
    hints: [
      'An int variable can only store whole numbers, not quoted String text.',
      'Replace "seven" with the numeric literal 7.',
    ],
    starterCode: `public class Main {
  public static void main(String[] args) {
    int runes = "seven";
    int power = runes * 3;
    System.out.println("Power: " + power);
  }
}`,
    solutionCode: `public class Main {
  public static void main(String[] args) {
    int runes = 7;
    int power = runes * 3;
    System.out.println("Power: " + power);
  }
}`,
    lessonSummary:
      'Java is statically typed: an int variable cannot hold a String literal. Always match literal values to the declared variable type.',
    testCases: [
      {
        id: 'sf2-t1',
        label: 'Runic Power Calculation',
        inputDescription: 'runes = 7, multiplier = 3',
        expectedOutput: 'Power: 21',
      },
    ],
  },
  {
    id: 'quest-ll-1',
    kingdomId: 'loop-labyrinth',
    codeName: 'Mission 01',
    title: 'Corridor of Eternity',
    monsterId: 'infinite-loop-monster',
    difficulty: 'Apprentice',
    xpReward: 160,
    expectedBugType: 'runtime',
    storyIntro:
      'Torches flicker along an unending stone passage. The Infinite Loop Monster froze the traveler’s stride counter so step <= 4 never becomes false.',
    objective: 'Advance the loop counter inside the while loop so Steps 1 through 4 print and the loop terminates.',
    hints: [
      'A while loop checks step <= 4 on every turn. If step never changes, the loop runs forever.',
      'Add step++; after System.out.println("Step " + step); inside the loop body.',
    ],
    starterCode: `public class Main {
  public static void main(String[] args) {
    int step = 1;
    while (step <= 4) {
      System.out.println("Step " + step);
    }
  }
}`,
    solutionCode: `public class Main {
  public static void main(String[] args) {
    int step = 1;
    while (step <= 4) {
      System.out.println("Step " + step);
      step++;
    }
  }
}`,
    lessonSummary:
      'Every while loop must update the state variable tested in its condition so the condition eventually becomes false and avoids an infinite loop.',
    testCases: [
      {
        id: 'll1-t1',
        label: 'Four Corridor Steps',
        inputDescription: 'step starts at 1, stops after 4',
        expectedOutput: 'Step 1\nStep 2\nStep 3\nStep 4',
      },
    ],
  },
  {
    id: 'quest-ll-2',
    kingdomId: 'loop-labyrinth',
    codeName: 'Mission 02',
    title: 'Off-By-One Gatehouse',
    monsterId: 'infinite-loop-monster',
    difficulty: 'Apprentice',
    xpReward: 180,
    expectedBugType: 'logical',
    storyIntro:
      'A stone gatehouse demands the inclusive sum of seals from 1 up to n. The code compiles and runs, yet leaves out the final seal n.',
    objective: 'Fix the loop boundary condition in sumRange(n) so 1 + 2 + ... + n includes n.',
    hints: [
      'Look closely at i < n in the for-loop condition.',
      'To include n in the sum, change i < n to i <= n.',
    ],
    starterCode: `public class Solution {
  public static int sumRange(int n) {
    int total = 0;
    for (int i = 1; i < n; i++) {
      total += i;
    }
    return total;
  }
}`,
    solutionCode: `public class Solution {
  public static int sumRange(int n) {
    int total = 0;
    for (int i = 1; i <= n; i++) {
      total += i;
    }
    return total;
  }
}`,
    lessonSummary:
      'Off-by-one errors happen when < is used instead of <= (or vice versa). Trace small inputs like n = 1 and n = 3 to verify inclusive bounds.',
    testCases: [
      {
        id: 'll2-t1',
        label: 'sumRange(5)',
        inputDescription: 'n = 5 (expected 1+2+3+4+5)',
        harnessCall: 'System.out.println(Solution.sumRange(5));',
        expectedOutput: '15',
      },
      {
        id: 'll2-t2',
        label: 'sumRange(3)',
        inputDescription: 'n = 3 (expected 1+2+3)',
        harnessCall: 'System.out.println(Solution.sumRange(3));',
        expectedOutput: '6',
      },
      {
        id: 'll2-t3',
        label: 'sumRange(1)',
        inputDescription: 'n = 1 (edge case)',
        harnessCall: 'System.out.println(Solution.sumRange(1));',
        expectedOutput: '1',
      },
    ],
  },
  {
    id: 'quest-aa-1',
    kingdomId: 'array-arena',
    codeName: 'Mission 01',
    title: 'Chasm Beyond the Bounds',
    monsterId: 'array-index-phantom',
    difficulty: 'Adept',
    xpReward: 200,
    expectedBugType: 'runtime',
    storyIntro:
      'The Array Index Phantom lures explorers onto a non-existent vault slot at index vaults.length, shattering the floor beneath them.',
    objective: 'Prevent ArrayIndexOutOfBoundsException in sumVaults(int[] vaults) by fixing the loop boundary.',
    hints: [
      'Java arrays are 0-indexed: valid indices go from 0 to vaults.length - 1.',
      'Change i <= vaults.length to i < vaults.length.',
    ],
    starterCode: `public class Solution {
  public static int sumVaults(int[] vaults) {
    int sum = 0;
    for (int i = 0; i <= vaults.length; i++) {
      sum += vaults[i];
    }
    return sum;
  }
}`,
    solutionCode: `public class Solution {
  public static int sumVaults(int[] vaults) {
    int sum = 0;
    for (int i = 0; i < vaults.length; i++) {
      sum += vaults[i];
    }
    return sum;
  }
}`,
    lessonSummary:
      'An array of length N only has indices 0 through N - 1. Accessing array[array.length] always throws ArrayIndexOutOfBoundsException.',
    testCases: [
      {
        id: 'aa1-t1',
        label: 'Three Vaults {10, 20, 30}',
        inputDescription: 'vaults = {10, 20, 30}',
        harnessCall: 'int[] v = {10, 20, 30}; System.out.println(Solution.sumVaults(v));',
        expectedOutput: '60',
      },
      {
        id: 'aa1-t2',
        label: 'Two Vaults {4, 7}',
        inputDescription: 'vaults = {4, 7}',
        harnessCall: 'int[] v = {4, 7}; System.out.println(Solution.sumVaults(v));',
        expectedOutput: '11',
      },
    ],
  },
  {
    id: 'quest-aa-2',
    kingdomId: 'array-arena',
    codeName: 'Mission 02',
    title: 'The Hollow Relic',
    monsterId: 'null-pointer-beast',
    difficulty: 'Adept',
    xpReward: 210,
    expectedBugType: 'runtime',
    storyIntro:
      'A Null Pointer Beast hollows out a String reference into null. Calling .length() without guarding against null collapses the arena.',
    objective: 'Guard measureBanner(String banner) so passing null safely returns 0 instead of throwing NullPointerException.',
    hints: [
      'Check if (banner == null) before invoking banner.length().',
      'Return 0 when banner is null.',
    ],
    starterCode: `public class Solution {
  public static int measureBanner(String banner) {
    return banner.length();
  }
}`,
    solutionCode: `public class Solution {
  public static int measureBanner(String banner) {
    if (banner == null) {
      return 0;
    }
    return banner.length();
  }
}`,
    lessonSummary:
      'Calling a method or accessing a field on a null object reference raises NullPointerException. Always guard nullable parameters first.',
    testCases: [
      {
        id: 'aa2-t1',
        label: 'Valid Banner String',
        inputDescription: 'banner = "Codeverse"',
        harnessCall: 'System.out.println(Solution.measureBanner("Codeverse"));',
        expectedOutput: '9',
      },
      {
        id: 'aa2-t2',
        label: 'Null Banner Guard',
        inputDescription: 'banner = null',
        harnessCall: 'System.out.println(Solution.measureBanner(null));',
        expectedOutput: '0',
      },
    ],
  },
  {
    id: 'quest-ld-1',
    kingdomId: 'logic-dungeon',
    codeName: 'Mission 01',
    title: 'The Inverted Seal',
    monsterId: 'logic-glitch',
    difficulty: 'Adept',
    xpReward: 220,
    expectedBugType: 'logical',
    storyIntro:
      'The Obsidian Gate should only open when an adventurer is BOTH level 5 or higher AND carries the rune key. A Logic Glitch swapped the operator so either condition lets intruders slip in.',
    objective: 'Require BOTH level >= 5 AND hasKey == true to return "OPEN", otherwise "LOCKED".',
    hints: [
      '|| means logical OR (true if either side is true). && means logical AND (true only if both sides are true).',
      'Change || to && in the if condition.',
    ],
    starterCode: `public class Solution {
  public static String unlockGate(int level, boolean hasKey) {
    if (level >= 5 || hasKey) {
      return "OPEN";
    } else {
      return "LOCKED";
    }
  }
}`,
    solutionCode: `public class Solution {
  public static String unlockGate(int level, boolean hasKey) {
    if (level >= 5 && hasKey) {
      return "OPEN";
    } else {
      return "LOCKED";
    }
  }
}`,
    lessonSummary:
      'Logical errors produce valid syntax and zero crashes, yet break program rules. Use && when all conditions must hold simultaneously.',
    testCases: [
      {
        id: 'ld1-t1',
        label: 'High Level + Key',
        inputDescription: 'level = 6, hasKey = true',
        harnessCall: 'System.out.println(Solution.unlockGate(6, true));',
        expectedOutput: 'OPEN',
      },
      {
        id: 'ld1-t2',
        label: 'High Level, No Key',
        inputDescription: 'level = 6, hasKey = false',
        harnessCall: 'System.out.println(Solution.unlockGate(6, false));',
        expectedOutput: 'LOCKED',
      },
      {
        id: 'ld1-t3',
        label: 'Low Level, Has Key',
        inputDescription: 'level = 2, hasKey = true',
        harnessCall: 'System.out.println(Solution.unlockGate(2, true));',
        expectedOutput: 'LOCKED',
      },
    ],
  },
  {
    id: 'quest-ld-2',
    kingdomId: 'logic-dungeon',
    codeName: 'Mission 02',
    title: 'Shadow of Equality',
    monsterId: 'logic-glitch',
    difficulty: 'Adept',
    xpReward: 240,
    expectedBugType: 'logical',
    storyIntro:
      'A dungeon ranking oracle evaluates score >= 50 before score >= 85, trapping Masters as Apprentices forever.',
    objective: 'Reorder the if / else if ladder so score >= 85 returns "Master", score >= 50 returns "Apprentice", and below 50 returns "Novice".',
    hints: [
      'In an if / else if chain, the first matching condition wins and skips all remaining branches.',
      'Check the strictest threshold (score >= 85) before score >= 50.',
    ],
    starterCode: `public class Solution {
  public static String rankScore(int score) {
    if (score >= 50) {
      return "Apprentice";
    } else if (score >= 85) {
      return "Master";
    } else {
      return "Novice";
    }
  }
}`,
    solutionCode: `public class Solution {
  public static String rankScore(int score) {
    if (score >= 85) {
      return "Master";
    } else if (score >= 50) {
      return "Apprentice";
    } else {
      return "Novice";
    }
  }
}`,
    lessonSummary:
      'Always order descending threshold checks from highest to lowest in an if / else if chain so broader conditions do not shadow stricter ones.',
    testCases: [
      {
        id: 'ld2-t1',
        label: 'Master Threshold (92)',
        inputDescription: 'score = 92',
        harnessCall: 'System.out.println(Solution.rankScore(92));',
        expectedOutput: 'Master',
      },
      {
        id: 'ld2-t2',
        label: 'Apprentice Threshold (65)',
        inputDescription: 'score = 65',
        harnessCall: 'System.out.println(Solution.rankScore(65));',
        expectedOutput: 'Apprentice',
      },
      {
        id: 'ld2-t3',
        label: 'Novice Threshold (30)',
        inputDescription: 'score = 30',
        harnessCall: 'System.out.println(Solution.rankScore(30));',
        expectedOutput: 'Novice',
      },
    ],
  },
  {
    id: 'quest-ff-1',
    kingdomId: 'function-fortress',
    codeName: 'Mission 01',
    title: 'The Silent Conduit',
    monsterId: 'null-pointer-beast',
    difficulty: 'Adept',
    xpReward: 240,
    expectedBugType: 'syntax',
    storyIntro:
      'Inside Function Fortress, the forge computes total power from base and multiplier, yet seals the chamber without returning the result.',
    objective: 'Return the computed product from forgePower(int base, int multiplier).',
    hints: [
      'A method declared with return type int must execute a return statement returning an int.',
      'Add return total; at the end of forgePower.',
    ],
    starterCode: `public class Solution {
  public static int forgePower(int base, int multiplier) {
    int total = base * multiplier;
  }
}`,
    solutionCode: `public class Solution {
  public static int forgePower(int base, int multiplier) {
    int total = base * multiplier;
    return total;
  }
}`,
    lessonSummary:
      'Non-void methods in Java must return a value matching their declared return type on every execution path.',
    testCases: [
      {
        id: 'ff1-t1',
        label: 'forgePower(4, 5)',
        inputDescription: 'base = 4, multiplier = 5',
        harnessCall: 'System.out.println(Solution.forgePower(4, 5));',
        expectedOutput: '20',
      },
      {
        id: 'ff1-t2',
        label: 'forgePower(7, 3)',
        inputDescription: 'base = 7, multiplier = 3',
        harnessCall: 'System.out.println(Solution.forgePower(7, 3));',
        expectedOutput: '21',
      },
    ],
  },
  {
    id: 'quest-ff-2',
    kingdomId: 'function-fortress',
    codeName: 'Mission 02',
    title: 'Gear Ratio Calibration',
    monsterId: 'logic-glitch',
    difficulty: 'Master',
    xpReward: 260,
    expectedBugType: 'logical',
    storyIntro:
      'The citadel thermal gauges convert Celsius to Fahrenheit, but integer division (9 / 5) silently truncates 1.8 down to 1!',
    objective: 'Use floating-point division (9.0 / 5.0) so toFahrenheit calibrates accurately.',
    hints: [
      'In Java, dividing two ints (9 / 5) performs integer division and drops the remainder, yielding 1.',
      'Write (9.0 / 5.0) * celsius + 32 so decimal precision is preserved.',
    ],
    starterCode: `public class Solution {
  public static double toFahrenheit(double celsius) {
    return (9 / 5) * celsius + 32;
  }
}`,
    solutionCode: `public class Solution {
  public static double toFahrenheit(double celsius) {
    return (9.0 / 5.0) * celsius + 32;
  }
}`,
    lessonSummary:
      'Integer division truncates fractional parts in Java even if the result is later multiplied by a double. Use 9.0 / 5.0 for floating-point arithmetic.',
    testCases: [
      {
        id: 'ff2-t1',
        label: 'Freezing Point (0°C)',
        inputDescription: 'celsius = 0',
        harnessCall: 'System.out.println(Solution.toFahrenheit(0));',
        expectedOutput: '32',
      },
      {
        id: 'ff2-t2',
        label: 'Forge Warmth (25°C)',
        inputDescription: 'celsius = 25',
        harnessCall: 'System.out.println(Solution.toFahrenheit(25));',
        expectedOutput: '77',
      },
      {
        id: 'ff2-t3',
        label: 'Boiling Point (100°C)',
        inputDescription: 'celsius = 100',
        harnessCall: 'System.out.println(Solution.toFahrenheit(100));',
        expectedOutput: '212',
      },
    ],
  },
  {
    id: 'quest-rr-1',
    kingdomId: 'recursion-realm',
    codeName: 'Mission 01',
    title: 'The Bottomless Stair',
    monsterId: 'recursion-hydra',
    difficulty: 'Master',
    xpReward: 300,
    expectedBugType: 'runtime',
    storyIntro:
      'At the heart of Recursion Realm, the Recursion Hydra calls factorial(n - 1) endlessly with no landing floor, triggering a StackOverflowError.',
    objective: 'Add a base case (if (n <= 1) return 1;) so factorial(n) unwinds cleanly.',
    hints: [
      'Every recursive method needs a base case that returns directly without calling itself.',
      'Insert: if (n <= 1) { return 1; } before the recursive return.',
    ],
    starterCode: `public class Solution {
  public static int factorial(int n) {
    return n * factorial(n - 1);
  }
}`,
    solutionCode: `public class Solution {
  public static int factorial(int n) {
    if (n <= 1) {
      return 1;
    }
    return n * factorial(n - 1);
  }
}`,
    lessonSummary:
      'Without a reachable base case, recursive calls consume stack frames until the JVM throws StackOverflowError.',
    testCases: [
      {
        id: 'rr1-t1',
        label: 'factorial(5)',
        inputDescription: 'n = 5 (expected 120)',
        harnessCall: 'System.out.println(Solution.factorial(5));',
        expectedOutput: '120',
      },
      {
        id: 'rr1-t2',
        label: 'factorial(1)',
        inputDescription: 'n = 1 (base case)',
        harnessCall: 'System.out.println(Solution.factorial(1));',
        expectedOutput: '1',
      },
    ],
  },
  {
    id: 'quest-rr-2',
    kingdomId: 'recursion-realm',
    codeName: 'Mission 02',
    title: 'Mirror of Shrinking Digits',
    monsterId: 'recursion-hydra',
    difficulty: 'Master',
    xpReward: 340,
    expectedBugType: 'runtime',
    storyIntro:
      'The Hydra’s final mirror sums the digits of n, yet calls sumDigits(n) unchanged instead of shrinking n toward the base case.',
    objective: 'Pass n / 10 in the recursive call so each step peels off one digit until n == 0.',
    hints: [
      'n % 10 extracts the last digit, while n / 10 removes the last digit.',
      'Replace sumDigits(n) with sumDigits(n / 10).',
    ],
    starterCode: `public class Solution {
  public static int sumDigits(int n) {
    if (n == 0) {
      return 0;
    }
    return (n % 10) + sumDigits(n);
  }
}`,
    solutionCode: `public class Solution {
  public static int sumDigits(int n) {
    if (n == 0) {
      return 0;
    }
    return (n % 10) + sumDigits(n / 10);
  }
}`,
    lessonSummary:
      'Each recursive call must strictly move closer to the base case (such as dividing n by 10), otherwise the stack overflows even when a base case exists.',
    testCases: [
      {
        id: 'rr2-t1',
        label: 'sumDigits(472)',
        inputDescription: 'n = 472 (4 + 7 + 2)',
        harnessCall: 'System.out.println(Solution.sumDigits(472));',
        expectedOutput: '13',
      },
      {
        id: 'rr2-t2',
        label: 'sumDigits(105)',
        inputDescription: 'n = 105 (1 + 0 + 5)',
        harnessCall: 'System.out.println(Solution.sumDigits(105));',
        expectedOutput: '6',
      },
    ],
  },
];

export const MONSTERS: Monster[] = [
  {
    id: 'syntax-goblin',
    name: 'Syntax Goblin',
    title: 'Scavenger of Punctuation',
    errorCategory: 'Syntax Error',
    difficulty: 'Common',
    kingdomId: 'syntax-forest',
    lore: 'Mischievous forest creatures that gnaw semicolons, quotes, and curly braces right off unguarded Java scrolls, halting compilation before a single line can run.',
    exampleCode: `String spell = "Luminescence" // Missing semicolon!`,
    weakness: 'Check line numbers reported by the compiler, balance every { } and ( ), and end statements with ;.',
    relatedQuestIds: ['quest-sf-1', 'quest-sf-2'],
  },
  {
    id: 'infinite-loop-monster',
    name: 'Infinite Loop Monster',
    title: 'Warden of Endless Corridors',
    errorCategory: 'Runtime Error',
    difficulty: 'Uncommon',
    kingdomId: 'loop-labyrinth',
    lore: 'A horned stone sentinel that thrives whenever a while or for loop condition never converges to false, trapping execution in eternal cycles.',
    exampleCode: `int i = 1;\nwhile (i <= 5) {\n  System.out.println(i);\n  // Forgot i++!\n}`,
    weakness: 'Ensure every loop mutates its control variable toward termination and verify inclusive (< vs <=) bounds.',
    relatedQuestIds: ['quest-ll-1', 'quest-ll-2'],
  },
  {
    id: 'array-index-phantom',
    name: 'Array Index Phantom',
    title: 'Specter of Slot Length',
    errorCategory: 'Runtime Error',
    difficulty: 'Rare',
    kingdomId: 'array-arena',
    lore: 'Lurks just outside the final element of every array at index length, striking with ArrayIndexOutOfBoundsException whenever <= replaces <.',
    exampleCode: `for (int i = 0; i <= arr.length; i++) {\n  sum += arr[i]; // Crash at i == arr.length!\n}`,
    weakness: 'Remember arrays are 0-indexed: always stop strictly before arr.length (i < arr.length).',
    relatedQuestIds: ['quest-aa-1'],
  },
  {
    id: 'null-pointer-beast',
    name: 'Null Pointer Beast',
    title: 'Devourer of Unbound References',
    errorCategory: 'Runtime Error',
    difficulty: 'Rare',
    kingdomId: 'array-arena',
    lore: 'An amorphous shadow beast inhabiting uninitialized or null references. Invoking a method on its hollow vessel triggers an instant NullPointerException.',
    exampleCode: `String relic = null;\nint size = relic.length(); // NullPointerException!`,
    weakness: 'Check reference != null before calling methods or initialize objects before use.',
    relatedQuestIds: ['quest-aa-2', 'quest-ff-1'],
  },
  {
    id: 'logic-glitch',
    name: 'Logic Glitch',
    title: 'Deceiver of Truth Gates',
    errorCategory: 'Logical Error',
    difficulty: 'Rare',
    kingdomId: 'logic-dungeon',
    lore: 'The most cunning fiend in the Codeverse: your code compiles and runs with zero crashes, yet produces the wrong answer due to &&/|| swaps, integer division, or branch ordering.',
    exampleCode: `if (score >= 50) return "Apprentice";\nelse if (score >= 85) return "Master"; // Unreachable!`,
    weakness: 'Test edge cases rigorously, compare actual output vs expected output, and order conditional branches from strictest to broadest.',
    relatedQuestIds: ['quest-ld-1', 'quest-ld-2', 'quest-ff-2'],
  },
  {
    id: 'recursion-hydra',
    name: 'Recursion Hydra',
    title: 'Sovereign of the Infinite Stack',
    errorCategory: 'Runtime Error',
    difficulty: 'Boss',
    kingdomId: 'recursion-realm',
    imageUrl: ART_ASSETS.hydraMonster,
    lore: 'A multi-headed clockwork-chitin Sovereign perched atop the Recursion Spire. Every unguarded recursive call spawns another head until the call stack shatters.',
    exampleCode: `int factorial(int n) {\n  return n * factorial(n - 1); // No base case!\n}`,
    weakness: 'Define an explicit base case (if (n <= 1) return 1;) and guarantee every recursive step shrinks toward it.',
    relatedQuestIds: ['quest-rr-1', 'quest-rr-2'],
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-blood',
    title: 'First Monster Defeated',
    description: 'Slay your first bug creature in the Battle Arena with passing test cases.',
    rarity: 'Common',
    xpBonus: 50,
  },
  {
    id: 'syntax-guardian',
    title: 'Syntax Guardian',
    description: 'Restore every corrupted scroll in the Syntax Forest.',
    rarity: 'Rare',
    xpBonus: 100,
    kingdomId: 'syntax-forest',
  },
  {
    id: 'loop-conqueror',
    title: 'Loop Conqueror',
    description: 'Master iteration bounds and escape the Loop Labyrinth.',
    rarity: 'Rare',
    xpBonus: 120,
    kingdomId: 'loop-labyrinth',
  },
  {
    id: 'vault-warden',
    title: 'Vault Warden',
    description: 'Clear all trials in the Array Arena without out-of-bounds fractures.',
    rarity: 'Rare',
    xpBonus: 140,
    kingdomId: 'array-arena',
  },
  {
    id: 'logic-master',
    title: 'Logic Master',
    description: 'Outwit every Logic Glitch in the Logic Dungeon.',
    rarity: 'Epic',
    xpBonus: 160,
    kingdomId: 'logic-dungeon',
  },
  {
    id: 'fortress-architect',
    title: 'Fortress Architect',
    description: 'Repair every method and ratio conduit in the Function Fortress.',
    rarity: 'Epic',
    xpBonus: 180,
    kingdomId: 'function-fortress',
  },
  {
    id: 'recursion-legend',
    title: 'Recursion Legend',
    description: 'Defeat the Recursion Hydra and master the call stack.',
    rarity: 'Legendary',
    xpBonus: 250,
    kingdomId: 'recursion-realm',
  },
  {
    id: 'codeverse-hero',
    title: 'Codeverse Hero',
    description: 'Restore all six kingdoms and conquer every monster in the Codeverse.',
    rarity: 'Legendary',
    xpBonus: 500,
  },
  {
    id: 'slayer-syntax-beast',
    title: 'Syntax Beast Vanquished',
    description: 'Clear all 4 battle stages against The Syntax Beast in Syntax Forest.',
    rarity: 'Rare',
    xpBonus: 120,
    kingdomId: 'syntax-forest',
  },
  {
    id: 'slayer-loop-serpent',
    title: 'Serpent Uncoiled',
    description: 'Clear all 4 battle stages against The Infinite Loop Serpent in Loop Labyrinth.',
    rarity: 'Rare',
    xpBonus: 140,
    kingdomId: 'loop-labyrinth',
  },
  {
    id: 'slayer-index-reaper',
    title: 'Reaper Disarmed',
    description: 'Clear all 4 battle stages against The Index Reaper in Array Arena.',
    rarity: 'Epic',
    xpBonus: 160,
    kingdomId: 'array-arena',
  },
  {
    id: 'slayer-logic-phantom',
    title: 'Illusion Shattered',
    description: 'Clear all 4 battle stages against The Logic Phantom in Logic Dungeon.',
    rarity: 'Epic',
    xpBonus: 180,
    kingdomId: 'logic-dungeon',
  },
  {
    id: 'slayer-parameter-titan',
    title: 'Titan Calibrated',
    description: 'Clear all 4 battle stages against The Parameter Titan in Function Fortress.',
    rarity: 'Epic',
    xpBonus: 200,
    kingdomId: 'function-fortress',
  },
  {
    id: 'slayer-stack-overlord',
    title: 'Sovereign of the Stack',
    description: 'Defeat The Stack Overlord across all 4 stages in Recursion Realm.',
    rarity: 'Legendary',
    xpBonus: 300,
    kingdomId: 'recursion-realm',
  },
];

export const DEMO_LEADERBOARD_HEROES: DemoHero[] = [
  {
    uid: 'demo-hero-1',
    displayName: 'Lyra Vance',
    title: 'Codeverse Sovereign',
    level: 10,
    xp: 2480,
    monstersDefeated: 6,
    isDemo: true,
  },
  {
    uid: 'demo-hero-2',
    displayName: 'Kaelen Thorne',
    title: 'Grand Warden of Logic',
    level: 8,
    xp: 1940,
    monstersDefeated: 5,
    isDemo: true,
  },
  {
    uid: 'demo-hero-3',
    displayName: 'Sora Takahashi',
    title: 'Knight of the Stack',
    level: 6,
    xp: 1460,
    monstersDefeated: 4,
    isDemo: true,
  },
  {
    uid: 'demo-hero-4',
    displayName: 'Rowan Mercer',
    title: 'Runic Debugger',
    level: 4,
    xp: 890,
    monstersDefeated: 3,
    isDemo: true,
  },
  {
    uid: 'demo-hero-5',
    displayName: 'Nadia Patel',
    title: 'Runic Debugger',
    level: 3,
    xp: 620,
    monstersDefeated: 2,
    isDemo: true,
  },
];
