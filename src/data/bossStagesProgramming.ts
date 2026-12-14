import { BossStage } from './bossTypes';

export const PROGRAMMING_BOSS_STAGES: BossStage[] = [
  // ============================================================================
  // BOSS 1: THE SYNTAX BEAST (syntax-forest)
  // ============================================================================
  // --- JAVA ---
  {
    id: 'sf-java-1',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'java',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Severed Proclamation',
    conceptTag: 'Semicolons & String Literals',
    prompt: 'Restore the missing semicolon and unclosed string literal so the forest guardian herald prints "Gate: Open".',
    starterCode: `public class Main {
  public static void main(String[] args) {
    String status = "Open
    System.out.println("Gate: " + status)
  }
}`,
    solutionCode: `public class Main {
  public static void main(String[] args) {
    String status = "Open";
    System.out.println("Gate: " + status);
  }
}`,
    hints: [
      'Check line 3: the string "Open needs a closing quote and a trailing semicolon.',
      'Line 4 also needs a semicolon (;) at the end of System.out.println(...).',
    ],
    lessonSummary: 'Balanced quotes and trailing semicolons let the Java tokenizer finish every statement cleanly.',
    testCases: [
      { id: 'sf-j1-1', label: 'Herald Output', inputDescription: 'Main.main()', expectedOutput: 'Gate: Open' },
    ],
  },
  {
    id: 'sf-java-2',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'java',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Corrupted Vessel Types',
    conceptTag: 'Static Type Compatibility',
    prompt: 'The Beast injected a String into an int and dropped decimal precision. Fix the types so total energy prints "24.5".',
    starterCode: `public class Main {
  public static void main(String[] args) {
    int shards = "7";
    int boost = 3.5;
    double total = shards * boost;
    System.out.println(total);
  }
}`,
    solutionCode: `public class Main {
  public static void main(String[] args) {
    int shards = 7;
    double boost = 3.5;
    double total = shards * boost;
    System.out.println(total);
  }
}`,
    hints: [
      'Remove quotes around 7 so shards is a valid integer.',
      'Use double boost = 3.5; so fractional precision is not rejected by int.',
    ],
    lessonSummary: 'Match declared Java variable types (int vs double vs String) to the values assigned.',
    testCases: [
      { id: 'sf-j2-1', label: 'Energy Product', inputDescription: '7 * 3.5', expectedOutput: '24.5' },
    ],
  },
  {
    id: 'sf-java-3',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'java',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Fractured Brace Vault',
    conceptTag: 'Method Signature & Block Nesting',
    prompt: 'Repair the broken method return type, parameter comma, and unclosed block brace in buildTag(String name, int rank).',
    starterCode: `public class Solution {
  public static void buildTag(String name int rank) {
    String label = name + "#" + rank;
    return label;
}`,
    solutionCode: `public class Solution {
  public static String buildTag(String name, int rank) {
    String label = name + "#" + rank;
    return label;
  }
}`,
    hints: [
      'A method returning a String cannot be declared void, and parameters need a comma between them.',
      'Close buildTag with } before the closing brace of class Solution.',
    ],
    lessonSummary: 'Every method requires a matching return type, comma-separated parameters, and balanced braces.',
    testCases: [
      {
        id: 'sf-j3-1',
        label: 'buildTag("Lyra", 4)',
        inputDescription: 'name = "Lyra", rank = 4',
        harnessCall: 'System.out.println(Solution.buildTag("Lyra", 4));',
        expectedOutput: 'Lyra#4',
      },
      {
        id: 'sf-j3-2',
        label: 'buildTag("Kael", 9)',
        inputDescription: 'name = "Kael", rank = 9',
        harnessCall: 'System.out.println(Solution.buildTag("Kael", 9));',
        expectedOutput: 'Kael#9',
      },
    ],
  },
  {
    id: 'sf-java-4',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'java',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Heart of the Monolith',
    conceptTag: 'Multi-Rule Compilation Repair',
    prompt: 'Purify the final monolith scroll: fix parameter types, conditional braces, and return expression so purifyCode(rune, level) computes cleanly.',
    starterCode: `public class Solution {
  public static String purifyCode(String rune, int level) {
    if (level >= 3 {
      return rune + ":" + (level * 10)
    }
    return rune + ":0";
  }
}`,
    solutionCode: `public class Solution {
  public static String purifyCode(String rune, int level) {
    if (level >= 3) {
      return rune + ":" + (level * 10);
    }
    return rune + ":0";
  }
}`,
    hints: [
      'Close the if condition parenthesis before { on line 3.',
      'Add the missing semicolon after the return statement inside the if block.',
    ],
    lessonSummary: 'Checking parentheses and semicolons systematically defeats multi-line syntax corruptions.',
    testCases: [
      {
        id: 'sf-j4-1',
        label: 'purifyCode("OAK", 5)',
        inputDescription: 'level >= 3',
        harnessCall: 'System.out.println(Solution.purifyCode("OAK", 5));',
        expectedOutput: 'OAK:50',
      },
      {
        id: 'sf-j4-2',
        label: 'purifyCode("ASH", 2)',
        inputDescription: 'level < 3',
        harnessCall: 'System.out.println(Solution.purifyCode("ASH", 2));',
        expectedOutput: 'ASH:0',
      },
    ],
  },

  // --- JAVASCRIPT ---
  {
    id: 'sf-js-1',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'javascript',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Severed Declaration',
    conceptTag: 'Const Reassignment & Quotes',
    prompt: 'Fix the const reassignment error and unclosed string so the forest beacon outputs "Signal: 12".',
    starterCode: `const power = 5;
power = power + 7;
console.log("Signal: " + power);`,
    solutionCode: `let power = 5;
power = power + 7;
console.log("Signal: " + power);`,
    hints: [
      'Variables declared with const cannot be reassigned.',
      'Change const power = 5 to let power = 5.',
    ],
    lessonSummary: 'Use let for variables that change value and reserve const for bindings that never reassign.',
    testCases: [
      { id: 'sf-js1-1', label: 'Beacon Signal', inputDescription: '5 + 7', expectedOutput: 'Signal: 12' },
    ],
  },
  {
    id: 'sf-js-2',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'javascript',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Coercion Ambush',
    conceptTag: 'Numeric Coercion vs String Concatenation',
    prompt: 'The Beast turned string inputs into "105" instead of 15. Fix addRunes(a, b) so string digits add numerically.',
    starterCode: `function addRunes(a, b) {
  return a + b;
}`,
    solutionCode: `function addRunes(a, b) {
  return Number(a) + Number(b);
}`,
    hints: [
      'In JavaScript, "10" + "5" concatenates strings into "105".',
      'Wrap both operands with Number(a) + Number(b).',
    ],
    lessonSummary: 'Convert string inputs explicitly with Number() before performing arithmetic.',
    testCases: [
      { id: 'sf-js2-1', label: 'addRunes("10", "5")', inputDescription: 'string digits', harnessCall: 'console.log(addRunes("10", "5"));', expectedOutput: '15' },
      { id: 'sf-js2-2', label: 'addRunes(4, "6")', inputDescription: 'mixed types', harnessCall: 'console.log(addRunes(4, "6"));', expectedOutput: '10' },
    ],
  },
  {
    id: 'sf-js-3',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'javascript',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Broken Arrow Sigil',
    conceptTag: 'Arrow Function Syntax & Return',
    prompt: 'Fix the malformed arrow function syntax and missing return inside formatTitle(name, tier).',
    starterCode: `const formatTitle = (name tier) => {
  const clean = name.trim();
  clean + " [T" + tier + "]";
};`,
    solutionCode: `const formatTitle = (name, tier) => {
  const clean = name.trim();
  return clean + " [T" + tier + "]";
};`,
    hints: [
      'Parameters inside (name, tier) must be separated by a comma.',
      'A block-bodied arrow function { ... } needs an explicit return statement.',
    ],
    lessonSummary: 'Arrow functions with curly braces always require an explicit return keyword.',
    testCases: [
      { id: 'sf-js3-1', label: 'formatTitle(" Aria ", 3)', inputDescription: 'name + tier', harnessCall: 'console.log(formatTitle(" Aria ", 3));', expectedOutput: 'Aria [T3]' },
      { id: 'sf-js3-2', label: 'formatTitle("Zane", 1)', inputDescription: 'standard', harnessCall: 'console.log(formatTitle("Zane", 1));', expectedOutput: 'Zane [T1]' },
    ],
  },
  {
    id: 'sf-js-4',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'javascript',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Heart of the Monolith',
    conceptTag: 'Object Literal & Template String Syntax',
    prompt: 'Repair the corrupted object literal and template expression inside inspectRelic(name, charge) so it returns "Relic(Orb):100".',
    starterCode: `function inspectRelic(name, charge) {
  const relic = {
    label: name
    power: charge * 2
  };
  return \`Relic(\${relic.label}):\${relic.power}\`;
}`,
    solutionCode: `function inspectRelic(name, charge) {
  const relic = {
    label: name,
    power: charge * 2
  };
  return \`Relic(\${relic.label}):\${relic.power}\`;
}`,
    hints: [
      'Object properties inside { ... } must be separated by a comma.',
      'Add a comma after label: name on line 3.',
    ],
    lessonSummary: 'Every key-value property in a JavaScript object literal must be comma-separated.',
    testCases: [
      { id: 'sf-js4-1', label: 'inspectRelic("Orb", 50)', inputDescription: 'charge 50', harnessCall: 'console.log(inspectRelic("Orb", 50));', expectedOutput: 'Relic(Orb):100' },
      { id: 'sf-js4-2', label: 'inspectRelic("Rune", 12)', inputDescription: 'charge 12', harnessCall: 'console.log(inspectRelic("Rune", 12));', expectedOutput: 'Relic(Rune):24' },
    ],
  },

  // --- PYTHON ---
  {
    id: 'sf-py-1',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'python',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Unbalanced Canopy',
    conceptTag: 'Colons & Indentation',
    prompt: 'Fix the missing colon and block indentation so Python prints "Forest Awake".',
    starterCode: `awake = True
if awake
print("Forest Awake")`,
    solutionCode: `awake = True
if awake:
    print("Forest Awake")`,
    hints: [
      'Every Python if statement ends with a colon (:).',
      'Indent the print line inside the if block by 4 spaces.',
    ],
    lessonSummary: 'Python marks compound code blocks strictly via a trailing colon and consistent indentation.',
    testCases: [
      { id: 'sf-py1-1', label: 'Awakening Check', inputDescription: 'awake = True', expectedOutput: 'Forest Awake' },
    ],
  },
  {
    id: 'sf-py-2',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'python',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Strung-Out Addition',
    conceptTag: 'Type Conversion (int vs str)',
    prompt: 'Fix rune_power(raw_count, bonus) so string numeric input adds arithmetically rather than raising TypeError.',
    starterCode: `def rune_power(raw_count, bonus):
    return raw_count + bonus`,
    solutionCode: `def rune_power(raw_count, bonus):
    return int(raw_count) + int(bonus)`,
    hints: [
      'Adding a str and an int in Python raises TypeError.',
      'Convert inputs using int(raw_count) + int(bonus).',
    ],
    lessonSummary: 'Python never coerces strings into numbers during +; convert explicitly with int() or float().',
    testCases: [
      { id: 'sf-py2-1', label: 'rune_power("8", 4)', inputDescription: 'str + int', harnessCall: 'print(rune_power("8", 4))', expectedOutput: '12' },
      { id: 'sf-py2-2', label: 'rune_power("15", "5")', inputDescription: 'str + str', harnessCall: 'print(rune_power("15", "5"))', expectedOutput: '20' },
    ],
  },
  {
    id: 'sf-py-3',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'python',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Assignment in the Gate',
    conceptTag: 'Comparison == vs Assignment =',
    prompt: 'Repair the invalid = inside if and fix the f-string key quotes in seal_badge(role, code).',
    starterCode: `def seal_badge(role, code):
    if role = "warden":
        return f"WARDEN-{code}"
    return f"SCOUT-{code}"`,
    solutionCode: `def seal_badge(role, code):
    if role == "warden":
        return f"WARDEN-{code}"
    return f"SCOUT-{code}"`,
    hints: [
      'Using = inside an if condition causes a SyntaxError in Python.',
      'Replace role = "warden" with role == "warden".',
    ],
    lessonSummary: 'Use = for assignment and == for equality comparisons in Python conditions.',
    testCases: [
      { id: 'sf-py3-1', label: 'Warden Role', inputDescription: 'role = "warden"', harnessCall: 'print(seal_badge("warden", 7))', expectedOutput: 'WARDEN-7' },
      { id: 'sf-py3-2', label: 'Scout Role', inputDescription: 'role = "scout"', harnessCall: 'print(seal_badge("scout", 3))', expectedOutput: 'SCOUT-3' },
    ],
  },
  {
    id: 'sf-py-4',
    bossId: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    language: 'python',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Heart of the Monolith',
    conceptTag: 'Dictionary Syntax & Indentation',
    prompt: 'Fix the broken dictionary literal comma, missing def colon, and return indentation in decode_monolith(key).',
    starterCode: `def decode_monolith(key)
    runes = {
        "oak": 10
        "pine": 25,
        "cedar": 40
    }
  return runes.get(key, 0)`,
    solutionCode: `def decode_monolith(key):
    runes = {
        "oak": 10,
        "pine": 25,
        "cedar": 40
    }
    return runes.get(key, 0)`,
    hints: [
      'Add : after def decode_monolith(key) and a comma after "oak": 10.',
      'Align return runes.get(key, 0) cleanly at 4 spaces under def.',
    ],
    lessonSummary: 'Valid Python dictionaries require commas between entries and uniform 4-space block alignment.',
    testCases: [
      { id: 'sf-py4-1', label: 'decode_monolith("oak")', inputDescription: 'oak -> 10', harnessCall: 'print(decode_monolith("oak"))', expectedOutput: '10' },
      { id: 'sf-py4-2', label: 'decode_monolith("cedar")', inputDescription: 'cedar -> 40', harnessCall: 'print(decode_monolith("cedar"))', expectedOutput: '40' },
      { id: 'sf-py4-3', label: 'decode_monolith("unknown")', inputDescription: 'fallback -> 0', harnessCall: 'print(decode_monolith("unknown"))', expectedOutput: '0' },
    ],
  },

  // ============================================================================
  // BOSS 2: THE INFINITE LOOP SERPENT (loop-labyrinth)
  // ============================================================================
  // --- JAVA ---
  {
    id: 'll-java-1',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'java',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Frozen Torches',
    conceptTag: 'While Loop Counter Progress',
    prompt: 'The Serpent froze torch at 1. Advance the counter so Torches 1, 2, 3 light in sequence.',
    starterCode: `public class Main {
  public static void main(String[] args) {
    int torch = 1;
    while (torch <= 3) {
      System.out.println("Torch " + torch);
    }
  }
}`,
    solutionCode: `public class Main {
  public static void main(String[] args) {
    int torch = 1;
    while (torch <= 3) {
      System.out.println("Torch " + torch);
      torch++;
    }
  }
}`,
    hints: [
      'Without updating torch, torch <= 3 remains true forever.',
      'Add torch++; inside the while loop body.',
    ],
    lessonSummary: 'Every while loop must modify its condition variable toward termination.',
    testCases: [
      { id: 'll-j1-1', label: 'Torch Sequence', inputDescription: '1..3', expectedOutput: 'Torch 1\nTorch 2\nTorch 3' },
    ],
  },
  {
    id: 'll-java-2',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'java',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Reversed Countdown',
    conceptTag: 'Decrement Direction in For Loops',
    prompt: 'The loop counts upward instead of counting down from start to 1, causing an infinite loop. Fix the update step in countdown(start).',
    starterCode: `public class Solution {
  public static int countdown(int start) {
    int sum = 0;
    for (int i = start; i >= 1; i++) {
      sum += i;
    }
    return sum;
  }
}`,
    solutionCode: `public class Solution {
  public static int countdown(int start) {
    int sum = 0;
    for (int i = start; i >= 1; i--) {
      sum += i;
    }
    return sum;
  }
}`,
    hints: [
      'When starting at start and checking i >= 1, incrementing i++ moves away from 1 forever!',
      'Change i++ to i--.',
    ],
    lessonSummary: 'Always ensure your loop update moves the counter toward the exit boundary, never away.',
    testCases: [
      { id: 'll-j2-1', label: 'countdown(4)', inputDescription: '4+3+2+1', harnessCall: 'System.out.println(Solution.countdown(4));', expectedOutput: '10' },
      { id: 'll-j2-2', label: 'countdown(2)', inputDescription: '2+1', harnessCall: 'System.out.println(Solution.countdown(2));', expectedOutput: '3' },
    ],
  },
  {
    id: 'll-java-3',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'java',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Skipped Continue Trap',
    conceptTag: 'Continue Before State Update',
    prompt: 'sumEvens(n) uses continue before incrementing i in a while loop, trapping execution forever when i is odd. Fix the loop update placement.',
    starterCode: `public class Solution {
  public static int sumEvens(int n) {
    int i = 1;
    int total = 0;
    while (i <= n) {
      if (i % 2 != 0) {
        continue;
      }
      total += i;
      i++;
    }
    return total;
  }
}`,
    solutionCode: `public class Solution {
  public static int sumEvens(int n) {
    int i = 1;
    int total = 0;
    while (i <= n) {
      if (i % 2 != 0) {
        i++;
        continue;
      }
      total += i;
      i++;
    }
    return total;
  }
}`,
    hints: [
      'When i is 1, continue jumps back to while (i <= n) BEFORE i++ ever runs!',
      'Increment i++ before calling continue (or update i at the top/in a for loop).',
    ],
    lessonSummary: 'In a while loop, calling continue before updating the counter creates a subtle infinite loop.',
    testCases: [
      { id: 'll-j3-1', label: 'sumEvens(6)', inputDescription: '2+4+6', harnessCall: 'System.out.println(Solution.sumEvens(6));', expectedOutput: '12' },
      { id: 'll-j3-2', label: 'sumEvens(5)', inputDescription: '2+4', harnessCall: 'System.out.println(Solution.sumEvens(5));', expectedOutput: '6' },
    ],
  },
  {
    id: 'll-java-4',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'java',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Coil of Nested Multipliers',
    conceptTag: 'Nested Loop Bounds & Accumulator Reset',
    prompt: 'Fix the outer bound (< vs <=) and inner bound in matrixEnergy(rows, cols) to return the sum of i * j for i in 1..rows and j in 1..cols.',
    starterCode: `public class Solution {
  public static int matrixEnergy(int rows, int cols) {
    int energy = 0;
    for (int i = 1; i < rows; i++) {
      for (int j = 1; j < cols; j++) {
        energy += i * j;
      }
    }
    return energy;
  }
}`,
    solutionCode: `public class Solution {
  public static int matrixEnergy(int rows, int cols) {
    int energy = 0;
    for (int i = 1; i <= rows; i++) {
      for (int j = 1; j <= cols; j++) {
        energy += i * j;
      }
    }
    return energy;
  }
}`,
    hints: [
      'Both loops stop one step early because they use < instead of <=.',
      'Update both conditions to i <= rows and j <= cols.',
    ],
    lessonSummary: 'Verify inclusive upper bounds on every dimension of nested loops.',
    testCases: [
      { id: 'll-j4-1', label: 'matrixEnergy(2, 3)', inputDescription: '(1+2)*(1+2+3)=18', harnessCall: 'System.out.println(Solution.matrixEnergy(2, 3));', expectedOutput: '18' },
      { id: 'll-j4-2', label: 'matrixEnergy(3, 3)', inputDescription: '6*6=36', harnessCall: 'System.out.println(Solution.matrixEnergy(3, 3));', expectedOutput: '36' },
    ],
  },

  // --- JAVASCRIPT ---
  {
    id: 'll-js-1',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'javascript',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Frozen Torches',
    conceptTag: 'While Loop Counter Update',
    prompt: 'Advance step inside the while loop so it logs "Step 1" through "Step 3".',
    starterCode: `let step = 1;
while (step <= 3) {
  console.log("Step " + step);
}`,
    solutionCode: `let step = 1;
while (step <= 3) {
  console.log("Step " + step);
  step++;
}`,
    hints: [
      'step never increases inside the loop.',
      'Add step++; after console.log.',
    ],
    lessonSummary: 'Always progress loop state inside while blocks to avoid infinite execution.',
    testCases: [
      { id: 'll-js1-1', label: 'Three Steps', inputDescription: '1..3', expectedOutput: 'Step 1\nStep 2\nStep 3' },
    ],
  },
  {
    id: 'll-js-2',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'javascript',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Off-by-One Staircase',
    conceptTag: 'Inclusive For Bounds',
    prompt: 'Fix sumUpTo(n) so it includes n in the total sum from 1..n.',
    starterCode: `function sumUpTo(n) {
  let total = 0;
  for (let i = 1; i < n; i++) {
    total += i;
  }
  return total;
}`,
    solutionCode: `function sumUpTo(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total += i;
  }
  return total;
}`,
    hints: [
      'i < n excludes the final number n.',
      'Change i < n to i <= n.',
    ],
    lessonSummary: 'Check < vs <= whenever counting inclusive ranges.',
    testCases: [
      { id: 'll-js2-1', label: 'sumUpTo(5)', inputDescription: '15', harnessCall: 'console.log(sumUpTo(5));', expectedOutput: '15' },
      { id: 'll-js2-2', label: 'sumUpTo(1)', inputDescription: '1', harnessCall: 'console.log(sumUpTo(1));', expectedOutput: '1' },
    ],
  },
  {
    id: 'll-js-3',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'javascript',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Countdown Inversion',
    conceptTag: 'For-Loop Step Direction & Continue Guard',
    prompt: 'Fix the step direction (i++ -> i--) and ensure odd numbers do not trap countEvenDown(n).',
    starterCode: `function countEvenDown(n) {
  let count = 0;
  for (let i = n; i >= 1; i++) {
    if (i % 2 === 0) count++;
  }
  return count;
}`,
    solutionCode: `function countEvenDown(n) {
  let count = 0;
  for (let i = n; i >= 1; i--) {
    if (i % 2 === 0) count++;
  }
  return count;
}`,
    hints: [
      'Starting at n and testing i >= 1 requires decrementing i each iteration.',
      'Replace i++ with i--.',
    ],
    lessonSummary: 'Match loop update sign (+ vs -) to the boundary inequality (>= vs <=).',
    testCases: [
      { id: 'll-js3-1', label: 'countEvenDown(6)', inputDescription: '6,4,2 -> 3', harnessCall: 'console.log(countEvenDown(6));', expectedOutput: '3' },
      { id: 'll-js3-2', label: 'countEvenDown(3)', inputDescription: '2 -> 1', harnessCall: 'console.log(countEvenDown(3));', expectedOutput: '1' },
    ],
  },
  {
    id: 'll-js-4',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'javascript',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Coil of Nested Multipliers',
    conceptTag: 'Nested Loop Boundary & Zero Exit',
    prompt: 'Fix the off-by-one bounds in pairSum(limit) so it sums i * j for all 1 <= i <= limit and 1 <= j <= limit.',
    starterCode: `function pairSum(limit) {
  let total = 0;
  for (let i = 1; i < limit; i++) {
    for (let j = 1; j < limit; j++) {
      total += i * j;
    }
  }
  return total;
}`,
    solutionCode: `function pairSum(limit) {
  let total = 0;
  for (let i = 1; i <= limit; i++) {
    for (let j = 1; j <= limit; j++) {
      total += i * j;
    }
  }
  return total;
}`,
    hints: [
      'Both loops stop before limit.',
      'Use <= limit on both the outer and inner for loops.',
    ],
    lessonSummary: 'Nested iterations double any off-by-one discrepancy—test small square limits first.',
    testCases: [
      { id: 'll-js4-1', label: 'pairSum(3)', inputDescription: '36', harnessCall: 'console.log(pairSum(3));', expectedOutput: '36' },
      { id: 'll-js4-2', label: 'pairSum(2)', inputDescription: '9', harnessCall: 'console.log(pairSum(2));', expectedOutput: '9' },
    ],
  },

  // --- PYTHON ---
  {
    id: 'll-py-1',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'python',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Range Gate Stop',
    conceptTag: 'Python range() Upper Exclusivity',
    prompt: 'Fix the range stop argument so Python prints numbers 1, 2, 3, 4 each prefixed with "Ring ".',
    starterCode: `for n in range(1, 4):
    print(f"Ring {n}")`,
    solutionCode: `for n in range(1, 5):
    print(f"Ring {n}")`,
    hints: [
      'Python range(start, stop) excludes stop.',
      'Pass range(1, 5) to include 4.',
    ],
    lessonSummary: 'range(a, b) yields integers from a up to b - 1.',
    testCases: [
      { id: 'll-py1-1', label: 'Four Rings', inputDescription: '1..4', expectedOutput: 'Ring 1\nRing 2\nRing 3\nRing 4' },
    ],
  },
  {
    id: 'll-py-2',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'python',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Stalled Serpent Counter',
    conceptTag: 'While Loop Increment',
    prompt: 'Repair count_steps(limit) so the while loop advances step and sums 1..limit without hanging.',
    starterCode: `def count_steps(limit):
    step = 1
    total = 0
    while step <= limit:
        total += step
    return total`,
    solutionCode: `def count_steps(limit):
    step = 1
    total = 0
    while step <= limit:
        total += step
        step += 1
    return total`,
    hints: [
      'step never increases inside the while loop.',
      'Add step += 1 inside the loop body.',
    ],
    lessonSummary: 'Update while loop state explicitly on every iteration path.',
    testCases: [
      { id: 'll-py2-1', label: 'count_steps(5)', inputDescription: '15', harnessCall: 'print(count_steps(5))', expectedOutput: '15' },
      { id: 'll-py2-2', label: 'count_steps(3)', inputDescription: '6', harnessCall: 'print(count_steps(3))', expectedOutput: '6' },
    ],
  },
  {
    id: 'll-py-3',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'python',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Reverse Step Direction',
    conceptTag: 'Negative Step in range()',
    prompt: 'Fix countdown_sum(n) so range(n, 0, ...) steps backward from n down to 1 instead of returning 0.',
    starterCode: `def countdown_sum(n):
    total = 0
    for i in range(n, 0):
        total += i
    return total`,
    solutionCode: `def countdown_sum(n):
    total = 0
    for i in range(n, 0, -1):
        total += i
    return total`,
    hints: [
      'range(n, 0) uses a default step of +1, so when n > 0 it produces an empty sequence!',
      'Pass -1 as the third argument: range(n, 0, -1).',
    ],
    lessonSummary: 'Counting downward with range() requires specifying a negative step (-1).',
    testCases: [
      { id: 'll-py3-1', label: 'countdown_sum(4)', inputDescription: '4+3+2+1', harnessCall: 'print(countdown_sum(4))', expectedOutput: '10' },
      { id: 'll-py3-2', label: 'countdown_sum(6)', inputDescription: '21', harnessCall: 'print(countdown_sum(6))', expectedOutput: '21' },
    ],
  },
  {
    id: 'll-py-4',
    bossId: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    language: 'python',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Coil of Nested Multipliers',
    conceptTag: 'Nested Inclusive Ranges',
    prompt: 'Fix both range bounds in coil_grid(rows, cols) so it sums i * j for 1 <= i <= rows and 1 <= j <= cols.',
    starterCode: `def coil_grid(rows, cols):
    total = 0
    for i in range(1, rows):
        for j in range(1, cols):
            total += i * j
    return total`,
    solutionCode: `def coil_grid(rows, cols):
    total = 0
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            total += i * j
    return total`,
    hints: [
      'Both range(1, rows) and range(1, cols) exclude the final value.',
      'Use range(1, rows + 1) and range(1, cols + 1).',
    ],
    lessonSummary: 'Add + 1 to inclusive upper bounds in Python range() loops.',
    testCases: [
      { id: 'll-py4-1', label: 'coil_grid(2, 3)', inputDescription: '18', harnessCall: 'print(coil_grid(2, 3))', expectedOutput: '18' },
      { id: 'll-py4-2', label: 'coil_grid(3, 3)', inputDescription: '36', harnessCall: 'print(coil_grid(3, 3))', expectedOutput: '36' },
    ],
  },

  // ============================================================================
  // BOSS 3: THE INDEX REAPER (array-arena)
  // ============================================================================
  // --- JAVA ---
  {
    id: 'aa-java-1',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'java',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'First Scythe Swipe',
    conceptTag: '0-Indexed Array Bounds',
    prompt: 'Fix the <= array.length condition in sumGems(int[] gems) to eliminate ArrayIndexOutOfBoundsException.',
    starterCode: `public class Solution {
  public static int sumGems(int[] gems) {
    int total = 0;
    for (int i = 0; i <= gems.length; i++) {
      total += gems[i];
    }
    return total;
  }
}`,
    solutionCode: `public class Solution {
  public static int sumGems(int[] gems) {
    int total = 0;
    for (int i = 0; i < gems.length; i++) {
      total += gems[i];
    }
    return total;
  }
}`,
    hints: [
      'Valid indices go from 0 to gems.length - 1.',
      'Replace i <= gems.length with i < gems.length.',
    ],
    lessonSummary: 'Always iterate strictly less than array.length in Java.',
    testCases: [
      { id: 'aa-j1-1', label: 'Gems {5, 10, 15}', inputDescription: '30', harnessCall: 'int[] g = {5, 10, 15}; System.out.println(Solution.sumGems(g));', expectedOutput: '30' },
      { id: 'aa-j1-2', label: 'Empty {}', inputDescription: '0', harnessCall: 'int[] g = {}; System.out.println(Solution.sumGems(g));', expectedOutput: '0' },
    ],
  },
  {
    id: 'aa-java-2',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'java',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'The Empty Vault Mirage',
    conceptTag: 'Empty Array & Null Guard',
    prompt: 'Calling maxRune on a null or empty array crashes on arr[0]. Return -1 safely if arr is null or empty.',
    starterCode: `public class Solution {
  public static int maxRune(int[] arr) {
    int best = arr[0];
    for (int i = 1; i < arr.length; i++) {
      if (arr[i] > best) {
        best = arr[i];
      }
    }
    return best;
  }
}`,
    solutionCode: `public class Solution {
  public static int maxRune(int[] arr) {
    if (arr == null || arr.length == 0) {
      return -1;
    }
    int best = arr[0];
    for (int i = 1; i < arr.length; i++) {
      if (arr[i] > best) {
        best = arr[i];
      }
    }
    return best;
  }
}`,
    hints: [
      'Guard arr == null || arr.length == 0 before reading arr[0].',
      'Return -1 when the guard matches.',
    ],
    lessonSummary: 'Check for null and length == 0 before reading index 0 of an array.',
    testCases: [
      { id: 'aa-j2-1', label: 'Array {3, 9, 4}', inputDescription: '9', harnessCall: 'int[] a = {3, 9, 4}; System.out.println(Solution.maxRune(a));', expectedOutput: '9' },
      { id: 'aa-j2-2', label: 'Empty {}', inputDescription: '-1', harnessCall: 'int[] a = {}; System.out.println(Solution.maxRune(a));', expectedOutput: '-1' },
      { id: 'aa-j2-3', label: 'Null array', inputDescription: '-1', harnessCall: 'System.out.println(Solution.maxRune(null));', expectedOutput: '-1' },
    ],
  },
  {
    id: 'aa-java-3',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'java',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Neighbor Pair Bounds',
    conceptTag: 'Adjacent Element Lookahead Bounds',
    prompt: 'countRises(int[] heights) checks heights[i + 1] inside i < heights.length, crashing at the final element. Fix the loop bound.',
    starterCode: `public class Solution {
  public static int countRises(int[] heights) {
    int rises = 0;
    for (int i = 0; i < heights.length; i++) {
      if (heights[i + 1] > heights[i]) {
        rises++;
      }
    }
    return rises;
  }
}`,
    solutionCode: `public class Solution {
  public static int countRises(int[] heights) {
    int rises = 0;
    for (int i = 0; i < heights.length - 1; i++) {
      if (heights[i + 1] > heights[i]) {
        rises++;
      }
    }
    return rises;
  }
}`,
    hints: [
      'When accessing heights[i + 1], the maximum valid i is heights.length - 2.',
      'Change i < heights.length to i < heights.length - 1.',
    ],
    lessonSummary: 'When reading arr[i + 1], stop the loop at length - 1 so i + 1 never exceeds length - 1.',
    testCases: [
      { id: 'aa-j3-1', label: '{2, 5, 4, 8}', inputDescription: '2 rises', harnessCall: 'int[] h = {2, 5, 4, 8}; System.out.println(Solution.countRises(h));', expectedOutput: '2' },
      { id: 'aa-j3-2', label: '{9, 4, 1}', inputDescription: '0 rises', harnessCall: 'int[] h = {9, 4, 1}; System.out.println(Solution.countRises(h));', expectedOutput: '0' },
    ],
  },
  {
    id: 'aa-java-4',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'java',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Reaper of Parallel Vaults',
    conceptTag: 'Safe Index Lookup & Bounds Check',
    prompt: 'Fix getReward(String[] keys, int[] rewards, String target) to guard null target, prevent bounds errors, and return the matching reward or 0.',
    starterCode: `public class Solution {
  public static int getReward(String[] keys, int[] rewards, String target) {
    for (int i = 0; i <= keys.length; i++) {
      if (target.equals(keys[i])) {
        return rewards[i];
      }
    }
    return 0;
  }
}`,
    solutionCode: `public class Solution {
  public static int getReward(String[] keys, int[] rewards, String target) {
    if (target == null || keys == null || rewards == null) {
      return 0;
    }
    int limit = Math.min(keys.length, rewards.length);
    for (int i = 0; i < limit; i++) {
      if (target.equals(keys[i])) {
        return rewards[i];
      }
    }
    return 0;
  }
}`,
    hints: [
      'Check target == null before calling target.equals(keys[i]).',
      'Use i < Math.min(keys.length, rewards.length) so neither array goes out of bounds.',
    ],
    lessonSummary: 'Guard null targets and bound parallel array loops by the shorter array length.',
    testCases: [
      { id: 'aa-j4-1', label: 'Found Key "ruby"', inputDescription: '80', harnessCall: 'String[] k = {"oak","ruby"}; int[] r = {20,80}; System.out.println(Solution.getReward(k, r, "ruby"));', expectedOutput: '80' },
      { id: 'aa-j4-2', label: 'Missing Key', inputDescription: '0', harnessCall: 'String[] k = {"oak","ruby"}; int[] r = {20,80}; System.out.println(Solution.getReward(k, r, "gold"));', expectedOutput: '0' },
      { id: 'aa-j4-3', label: 'Null Target Guard', inputDescription: '0', harnessCall: 'String[] k = {"oak"}; int[] r = {20}; System.out.println(Solution.getReward(k, r, null));', expectedOutput: '0' },
    ],
  },

  // --- JAVASCRIPT ---
  {
    id: 'aa-js-1',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'javascript',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Phantom Last Slot',
    conceptTag: 'Array Length Off-by-One (NaN)',
    prompt: 'Fix i <= items.length in sumItems(items) so undefined at index length does not turn the sum into NaN.',
    starterCode: `function sumItems(items) {
  let sum = 0;
  for (let i = 0; i <= items.length; i++) {
    sum += items[i];
  }
  return sum;
}`,
    solutionCode: `function sumItems(items) {
  let sum = 0;
  for (let i = 0; i < items.length; i++) {
    sum += items[i];
  }
  return sum;
}`,
    hints: [
      'Adding undefined to a number yields NaN in JavaScript.',
      'Use i < items.length.',
    ],
    lessonSummary: 'Reading past array.length in JS returns undefined, silently turning numeric sums into NaN.',
    testCases: [
      { id: 'aa-js1-1', label: '[10, 20, 5]', inputDescription: '35', harnessCall: 'console.log(sumItems([10, 20, 5]));', expectedOutput: '35' },
      { id: 'aa-js1-2', label: '[]', inputDescription: '0', harnessCall: 'console.log(sumItems([]));', expectedOutput: '0' },
    ],
  },
  {
    id: 'aa-js-2',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'javascript',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Hollow Object Chain',
    conceptTag: 'Optional Property Access',
    prompt: 'The Reaper hollowed out nested metadata. Fix readTier(hero) so missing stats returns "Novice" without throwing TypeError.',
    starterCode: `function readTier(hero) {
  return hero.stats.tier;
}`,
    solutionCode: `function readTier(hero) {
  return hero?.stats?.tier ?? "Novice";
}`,
    hints: [
      'hero or hero.stats might be null or undefined.',
      'Use optional chaining (?.) and nullish coalescing (?? "Novice").',
    ],
    lessonSummary: 'Optional chaining (?.) prevents TypeError when navigating incomplete object structures.',
    testCases: [
      { id: 'aa-js2-1', label: 'Complete Hero', inputDescription: 'Master', harnessCall: 'console.log(readTier({ stats: { tier: "Master" } }));', expectedOutput: 'Master' },
      { id: 'aa-js2-2', label: 'Missing Stats', inputDescription: 'Novice', harnessCall: 'console.log(readTier({}));', expectedOutput: 'Novice' },
      { id: 'aa-js2-3', label: 'Null Hero', inputDescription: 'Novice', harnessCall: 'console.log(readTier(null));', expectedOutput: 'Novice' },
    ],
  },
  {
    id: 'aa-js-3',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'javascript',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Aliased Vault Mutation',
    conceptTag: 'Immutability vs Array Reference Mutation',
    prompt: 'appendShield(list, shield) mutates the original list in place! Return a fresh array containing list items plus shield.',
    starterCode: `function appendShield(list, shield) {
  list.push(shield);
  return list;
}`,
    solutionCode: `function appendShield(list, shield) {
  return [...list, shield];
}`,
    hints: [
      'list.push(shield) mutates the caller’s original array.',
      'Use spread syntax [...list, shield] to return a new array.',
    ],
    lessonSummary: 'Create shallow copies with [...arr] before appending so callers keep their original state intact.',
    testCases: [
      { id: 'aa-js3-1', label: 'Preserves Original', inputDescription: 'orig length 2, next 3', harnessCall: 'const a = ["A","B"]; const b = appendShield(a, "C"); console.log(a.length + "," + b.join("-"));', expectedOutput: '2,A-B-C' },
    ],
  },
  {
    id: 'aa-js-4',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'javascript',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Reaper of Empty Collections',
    conceptTag: 'Numeric Sort & Empty Reduce Safety',
    prompt: 'Fix topScore(scores) so empty arrays return 0 and numeric sorting orders numbers numerically rather than alphabetically.',
    starterCode: `function topScore(scores) {
  const sorted = [...scores].sort();
  return sorted[sorted.length - 1];
}`,
    solutionCode: `function topScore(scores) {
  if (!scores || scores.length === 0) return 0;
  const sorted = [...scores].sort((a, b) => a - b);
  return sorted[sorted.length - 1];
}`,
    hints: [
      'JS Array.prototype.sort() sorts alphabetically ("100" < "20") unless given a numeric comparator (a, b) => a - b.',
      'Also return 0 when scores is empty or null.',
    ],
    lessonSummary: 'Always pass (a, b) => a - b to Array.sort() for numbers and guard empty arrays.',
    testCases: [
      { id: 'aa-js4-1', label: '[20, 100, 9]', inputDescription: '100 wins over 20', harnessCall: 'console.log(topScore([20, 100, 9]));', expectedOutput: '100' },
      { id: 'aa-js4-2', label: 'Empty []', inputDescription: '0', harnessCall: 'console.log(topScore([]));', expectedOutput: '0' },
    ],
  },

  // --- PYTHON ---
  {
    id: 'aa-py-1',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'python',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Phantom Last Slot',
    conceptTag: 'List Bounds (IndexError)',
    prompt: 'Fix range(len(items) + 1) in sum_list(items) to eliminate IndexError.',
    starterCode: `def sum_list(items):
    total = 0
    for i in range(len(items) + 1):
        total += items[i]
    return total`,
    solutionCode: `def sum_list(items):
    total = 0
    for i in range(len(items)):
        total += items[i]
    return total`,
    hints: [
      'len(items) + 1 visits index len(items), which is out of range.',
      'Use range(len(items)).',
    ],
    lessonSummary: 'Valid Python list indices run from 0 to len(items) - 1.',
    testCases: [
      { id: 'aa-py1-1', label: '[4, 6, 10]', inputDescription: '20', harnessCall: 'print(sum_list([4, 6, 10]))', expectedOutput: '20' },
      { id: 'aa-py1-2', label: '[]', inputDescription: '0', harnessCall: 'print(sum_list([]))', expectedOutput: '0' },
    ],
  },
  {
    id: 'aa-py-2',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'python',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Missing Dictionary Relic',
    conceptTag: 'Safe Dictionary Lookup (.get)',
    prompt: 'Fix lookup_power(vault, relic) so missing keys safely return 0 instead of raising KeyError.',
    starterCode: `def lookup_power(vault, relic):
    return vault[relic]`,
    solutionCode: `def lookup_power(vault, relic):
    return vault.get(relic, 0)`,
    hints: [
      'Direct indexing vault[relic] raises KeyError if relic is absent.',
      'Use vault.get(relic, 0).',
    ],
    lessonSummary: 'dict.get(key, default) safely retrieves keys with a fallback default.',
    testCases: [
      { id: 'aa-py2-1', label: 'Present Key', inputDescription: '50', harnessCall: 'print(lookup_power({"orb": 50}, "orb"))', expectedOutput: '50' },
      { id: 'aa-py2-2', label: 'Missing Key', inputDescription: '0', harnessCall: 'print(lookup_power({"orb": 50}, "gem"))', expectedOutput: '0' },
    ],
  },
  {
    id: 'aa-py-3',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'python',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Shadow Alias List',
    conceptTag: 'List Copy vs Aliasing',
    prompt: 'clone_and_add(items, extra) mutates items via aliasing (copy = items). Fix it so the original list stays untouched.',
    starterCode: `def clone_and_add(items, extra):
    copy = items
    copy.append(extra)
    return copy`,
    solutionCode: `def clone_and_add(items, extra):
    copy = items.copy()
    copy.append(extra)
    return copy`,
    hints: [
      'copy = items points both names at the same list object.',
      'Use items.copy() or list(items).',
    ],
    lessonSummary: 'Assigning a list creates an alias; copy it explicitly before mutating.',
    testCases: [
      { id: 'aa-py3-1', label: 'Original Unchanged', inputDescription: '2 vs 3', harnessCall: 'orig = [1, 2]; res = clone_and_add(orig, 3); print(len(orig), res)', expectedOutput: '2 [1, 2, 3]' },
    ],
  },
  {
    id: 'aa-py-4',
    bossId: 'boss-array-arena',
    kingdomId: 'array-arena',
    language: 'python',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Reaper of Adjacent Pairs',
    conceptTag: 'Lookahead Bounds & Empty List Guard',
    prompt: 'Fix max_jump(stones) so it guards empty/single-element lists and compares stones[i + 1] - stones[i] without IndexError.',
    starterCode: `def max_jump(stones):
    best = 0
    for i in range(len(stones)):
        diff = stones[i + 1] - stones[i]
        if diff > best:
            best = diff
    return best`,
    solutionCode: `def max_jump(stones):
    if len(stones) < 2:
        return 0
    best = 0
    for i in range(len(stones) - 1):
        diff = stones[i + 1] - stones[i]
        if diff > best:
            best = diff
    return best`,
    hints: [
      'range(len(stones)) visits the last index where i + 1 is out of bounds.',
      'Use range(len(stones) - 1) and return 0 when len(stones) < 2.',
    ],
    lessonSummary: 'Subtract 1 from loop range whenever indexing i + 1 inside a list scan.',
    testCases: [
      { id: 'aa-py4-1', label: '[2, 5, 11, 13]', inputDescription: '6', harnessCall: 'print(max_jump([2, 5, 11, 13]))', expectedOutput: '6' },
      { id: 'aa-py4-2', label: '[5]', inputDescription: '0', harnessCall: 'print(max_jump([5]))', expectedOutput: '0' },
    ],
  },

  // ============================================================================
  // BOSS 4: THE LOGIC PHANTOM (logic-dungeon)
  // ============================================================================
  // --- JAVA ---
  {
    id: 'ld-java-1',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'java',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'The Swapped Gate Rune',
    conceptTag: 'Logical AND (&&) vs OR (||)',
    prompt: 'The Obsidian Seal must require BOTH hasBadge == true AND power >= 10. Fix the || bug in canEnter(hasBadge, power).',
    starterCode: `public class Solution {
  public static boolean canEnter(boolean hasBadge, int power) {
    return hasBadge || power >= 10;
  }
}`,
    solutionCode: `public class Solution {
  public static boolean canEnter(boolean hasBadge, int power) {
    return hasBadge && power >= 10;
  }
}`,
    hints: [
      '|| opens the gate if EITHER condition is true.',
      'Replace || with &&.',
    ],
    lessonSummary: 'Use && when all required conditions must be satisfied simultaneously.',
    testCases: [
      { id: 'ld-j1-1', label: 'Badge + Power 12', inputDescription: 'true', harnessCall: 'System.out.println(Solution.canEnter(true, 12));', expectedOutput: 'true' },
      { id: 'ld-j1-2', label: 'Badge + Power 4', inputDescription: 'false', harnessCall: 'System.out.println(Solution.canEnter(true, 4));', expectedOutput: 'false' },
      { id: 'ld-j1-3', label: 'No Badge + Power 15', inputDescription: 'false', harnessCall: 'System.out.println(Solution.canEnter(false, 15));', expectedOutput: 'false' },
    ],
  },
  {
    id: 'ld-java-2',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'java',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Shadowed Ladder',
    conceptTag: 'Descending Else-If Threshold Ordering',
    prompt: 'score >= 60 catches scores >= 90 before "Elite" can ever run! Reorder the branches in gradeHero(score).',
    starterCode: `public class Solution {
  public static String gradeHero(int score) {
    if (score >= 60) {
      return "Adept";
    } else if (score >= 90) {
      return "Elite";
    } else {
      return "Novice";
    }
  }
}`,
    solutionCode: `public class Solution {
  public static String gradeHero(int score) {
    if (score >= 90) {
      return "Elite";
    } else if (score >= 60) {
      return "Adept";
    } else {
      return "Novice";
    }
  }
}`,
    hints: [
      'A score of 95 satisfies score >= 60 first!',
      'Check score >= 90 before score >= 60.',
    ],
    lessonSummary: 'Order descending threshold chains from strictest (highest) to broadest.',
    testCases: [
      { id: 'ld-j2-1', label: 'Score 95', inputDescription: 'Elite', harnessCall: 'System.out.println(Solution.gradeHero(95));', expectedOutput: 'Elite' },
      { id: 'ld-j2-2', label: 'Score 75', inputDescription: 'Adept', harnessCall: 'System.out.println(Solution.gradeHero(75));', expectedOutput: 'Adept' },
      { id: 'ld-j2-3', label: 'Score 40', inputDescription: 'Novice', harnessCall: 'System.out.println(Solution.gradeHero(40));', expectedOutput: 'Novice' },
    ],
  },
  {
    id: 'ld-java-3',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'java',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'De Morgan Mirage',
    conceptTag: 'Negated Compound Boolean Logic',
    prompt: 'isBlocked(banned, expired) should return true if the pass is banned OR expired, unless override is true. Fix the logic error.',
    starterCode: `public class Solution {
  public static boolean isBlocked(boolean banned, boolean expired, boolean override) {
    if (override) {
      return true;
    }
    return banned && expired;
  }
}`,
    solutionCode: `public class Solution {
  public static boolean isBlocked(boolean banned, boolean expired, boolean override) {
    if (override) {
      return false;
    }
    return banned || expired;
  }
}`,
    hints: [
      'If override is true, the user should NOT be blocked (return false).',
      'Otherwise block if EITHER banned OR expired (banned || expired).',
    ],
    lessonSummary: 'Read boolean business rules word-for-word to verify negation and OR vs AND.',
    testCases: [
      { id: 'ld-j3-1', label: 'Expired, no override', inputDescription: 'true', harnessCall: 'System.out.println(Solution.isBlocked(false, true, false));', expectedOutput: 'true' },
      { id: 'ld-j3-2', label: 'Banned, with override', inputDescription: 'false', harnessCall: 'System.out.println(Solution.isBlocked(true, false, true));', expectedOutput: 'false' },
      { id: 'ld-j3-3', label: 'Clean pass', inputDescription: 'false', harnessCall: 'System.out.println(Solution.isBlocked(false, false, false));', expectedOutput: 'false' },
    ],
  },
  {
    id: 'ld-java-4',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'java',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Phantom of Leap Seals',
    conceptTag: 'Compound Divisibility Rule',
    prompt: 'A leap year is divisible by 4 AND (not divisible by 100 OR divisible by 400). Fix isLeap(year) so century non-leap years like 1900 return false.',
    starterCode: `public class Solution {
  public static boolean isLeap(int year) {
    return year % 4 == 0;
  }
}`,
    solutionCode: `public class Solution {
  public static boolean isLeap(int year) {
    return (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0);
  }
}`,
    hints: [
      'Years like 1900 are divisible by 4 and 100, so they are NOT leap years.',
      'Return (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0).',
    ],
    lessonSummary: 'Break multi-exception boolean predicates into explicit parenthesized clauses.',
    testCases: [
      { id: 'ld-j4-1', label: '2024 (Leap)', inputDescription: 'true', harnessCall: 'System.out.println(Solution.isLeap(2024));', expectedOutput: 'true' },
      { id: 'ld-j4-2', label: '1900 (Century non-leap)', inputDescription: 'false', harnessCall: 'System.out.println(Solution.isLeap(1900));', expectedOutput: 'false' },
      { id: 'ld-j4-3', label: '2000 (400-rule Leap)', inputDescription: 'true', harnessCall: 'System.out.println(Solution.isLeap(2000));', expectedOutput: 'true' },
    ],
  },

  // --- JAVASCRIPT ---
  {
    id: 'ld-js-1',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'javascript',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Loose Equality Illusion',
    conceptTag: 'Strict === vs Loose ==',
    prompt: 'The Phantom tricked checkZero(val) using == so "" and false masquerade as 0. Enforce strict equality ===.',
    starterCode: `function isExactZero(val) {
  return val == 0;
}`,
    solutionCode: `function isExactZero(val) {
  return val === 0;
}`,
    hints: [
      'In JS, "" == 0 and false == 0 both evaluate to true.',
      'Change == to ===.',
    ],
    lessonSummary: 'Always prefer strict === in JavaScript to avoid coercive truthiness traps.',
    testCases: [
      { id: 'ld-js1-1', label: 'Number 0', inputDescription: 'true', harnessCall: 'console.log(isExactZero(0));', expectedOutput: 'true' },
      { id: 'ld-js1-2', label: 'Empty string ""', inputDescription: 'false', harnessCall: 'console.log(isExactZero(""));', expectedOutput: 'false' },
      { id: 'ld-js1-3', label: 'Boolean false', inputDescription: 'false', harnessCall: 'console.log(isExactZero(false));', expectedOutput: 'false' },
    ],
  },
  {
    id: 'ld-js-2',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'javascript',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Zero Falsy Trap',
    conceptTag: 'Nullish Coalescing (??) vs Logical OR (||)',
    prompt: 'Using || treats valid score 0 as falsy and replaces it with 10! Fix normalizeScore(score) using ??.',
    starterCode: `function normalizeScore(score) {
  return score || 10;
}`,
    solutionCode: `function normalizeScore(score) {
  return score ?? 10;
}`,
    hints: [
      '0 is falsy in JS, so 0 || 10 returns 10.',
      'Use nullish coalescing ?? so only null and undefined fall back to 10.',
    ],
    lessonSummary: 'Use ?? instead of || when 0, "", or false are valid non-missing values.',
    testCases: [
      { id: 'ld-js2-1', label: 'Score 0 preserved', inputDescription: '0', harnessCall: 'console.log(normalizeScore(0));', expectedOutput: '0' },
      { id: 'ld-js2-2', label: 'Null fallback', inputDescription: '10', harnessCall: 'console.log(normalizeScore(null));', expectedOutput: '10' },
    ],
  },
  {
    id: 'ld-js-3',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'javascript',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Shadowed Ladder',
    conceptTag: 'Threshold Branch Ordering',
    prompt: 'Fix rankTier(xp) so xp >= 1000 returns "Sovereign", xp >= 400 returns "Knight", and otherwise "Apprentice".',
    starterCode: `function rankTier(xp) {
  if (xp >= 400) return "Knight";
  if (xp >= 1000) return "Sovereign";
  return "Apprentice";
}`,
    solutionCode: `function rankTier(xp) {
  if (xp >= 1000) return "Sovereign";
  if (xp >= 400) return "Knight";
  return "Apprentice";
}`,
    hints: [
      'Any xp >= 1000 also satisfies xp >= 400 first.',
      'Check xp >= 1000 before xp >= 400.',
    ],
    lessonSummary: 'Place narrower, higher thresholds before broader lower ones.',
    testCases: [
      { id: 'ld-js3-1', label: '1200 XP', inputDescription: 'Sovereign', harnessCall: 'console.log(rankTier(1200));', expectedOutput: 'Sovereign' },
      { id: 'ld-js3-2', label: '500 XP', inputDescription: 'Knight', harnessCall: 'console.log(rankTier(500));', expectedOutput: 'Knight' },
      { id: 'ld-js3-3', label: '100 XP', inputDescription: 'Apprentice', harnessCall: 'console.log(rankTier(100));', expectedOutput: 'Apprentice' },
    ],
  },
  {
    id: 'ld-js-4',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'javascript',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Phantom of Leap Seals',
    conceptTag: 'Multi-Exception Boolean Rule',
    prompt: 'Fix isLeap(year) so century years like 1900 return false while 2000 and 2024 return true.',
    starterCode: `function isLeap(year) {
  return year % 4 === 0;
}`,
    solutionCode: `function isLeap(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}`,
    hints: [
      '1900 divides by 4 and 100, not 400.',
      'Return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0.',
    ],
    lessonSummary: 'Encode leap-year exceptions cleanly with explicit && and || grouping.',
    testCases: [
      { id: 'ld-js4-1', label: '2024', inputDescription: 'true', harnessCall: 'console.log(isLeap(2024));', expectedOutput: 'true' },
      { id: 'ld-js4-2', label: '1900', inputDescription: 'false', harnessCall: 'console.log(isLeap(1900));', expectedOutput: 'false' },
      { id: 'ld-js4-3', label: '2000', inputDescription: 'true', harnessCall: 'console.log(isLeap(2000));', expectedOutput: 'true' },
    ],
  },

  // --- PYTHON ---
  {
    id: 'ld-py-1',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'python',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Swapped Gate Rune',
    conceptTag: 'Python and vs or',
    prompt: 'Fix unlock_vault(has_key, level) so BOTH has_key is True AND level >= 5 are required.',
    starterCode: `def unlock_vault(has_key, level):
    return has_key or level >= 5`,
    solutionCode: `def unlock_vault(has_key, level):
    return has_key and level >= 5`,
    hints: [
      'or returns True when only one condition holds.',
      'Replace or with and.',
    ],
    lessonSummary: 'Use Python `and` when every requirement must hold together.',
    testCases: [
      { id: 'ld-py1-1', label: 'Key + Lvl 6', inputDescription: 'True', harnessCall: 'print(unlock_vault(True, 6))', expectedOutput: 'True' },
      { id: 'ld-py1-2', label: 'Key + Lvl 2', inputDescription: 'False', harnessCall: 'print(unlock_vault(True, 2))', expectedOutput: 'False' },
    ],
  },
  {
    id: 'ld-py-2',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'python',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Truthiness Zero Mirage',
    conceptTag: 'is None vs Truthiness Check',
    prompt: 'if not bonus treats bonus=0 as missing and replaces it with 10! Fix apply_bonus(bonus) using `is None`.',
    starterCode: `def apply_bonus(bonus):
    if not bonus:
        return 10
    return bonus`,
    solutionCode: `def apply_bonus(bonus):
    if bonus is None:
        return 10
    return bonus`,
    hints: [
      'In Python, bool(0) is False, so `if not bonus` triggers for 0!',
      'Check `if bonus is None:` instead.',
    ],
    lessonSummary: 'Use `is None` when distinguishing absent values from valid numeric 0.',
    testCases: [
      { id: 'ld-py2-1', label: 'bonus=0 preserved', inputDescription: '0', harnessCall: 'print(apply_bonus(0))', expectedOutput: '0' },
      { id: 'ld-py2-2', label: 'bonus=None fallback', inputDescription: '10', harnessCall: 'print(apply_bonus(None))', expectedOutput: '10' },
    ],
  },
  {
    id: 'ld-py-3',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'python',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Shadowed Elif Ladder',
    conceptTag: 'Elif Ordering',
    prompt: 'Reorder the elif thresholds in classify_hp(hp) so >= 80 is "Strong", >= 40 is "Steady", and below 40 is "Critical".',
    starterCode: `def classify_hp(hp):
    if hp >= 40:
        return "Steady"
    elif hp >= 80:
        return "Strong"
    else:
        return "Critical"`,
    solutionCode: `def classify_hp(hp):
    if hp >= 80:
        return "Strong"
    elif hp >= 40:
        return "Steady"
    else:
        return "Critical"`,
    hints: [
      'hp >= 40 captures 90 before elif hp >= 80 runs.',
      'Check hp >= 80 first.',
    ],
    lessonSummary: 'Place stricter threshold branches at the top of if/elif chains.',
    testCases: [
      { id: 'ld-py3-1', label: 'HP 95', inputDescription: 'Strong', harnessCall: 'print(classify_hp(95))', expectedOutput: 'Strong' },
      { id: 'ld-py3-2', label: 'HP 55', inputDescription: 'Steady', harnessCall: 'print(classify_hp(55))', expectedOutput: 'Steady' },
      { id: 'ld-py3-3', label: 'HP 20', inputDescription: 'Critical', harnessCall: 'print(classify_hp(20))', expectedOutput: 'Critical' },
    ],
  },
  {
    id: 'ld-py-4',
    bossId: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    language: 'python',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Phantom of Leap Seals',
    conceptTag: 'Compound Divisibility Rule',
    prompt: 'Fix is_leap(year) so 1900 returns False while 2000 and 2024 return True.',
    starterCode: `def is_leap(year):
    return year % 4 == 0`,
    solutionCode: `def is_leap(year):
    return (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0)`,
    hints: [
      'Century years divisible by 100 are only leap years if also divisible by 400.',
      'Return (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0).',
    ],
    lessonSummary: 'Verify complex rules against positive, negative, and exception edge cases.',
    testCases: [
      { id: 'ld-py4-1', label: '2024', inputDescription: 'True', harnessCall: 'print(is_leap(2024))', expectedOutput: 'True' },
      { id: 'ld-py4-2', label: '1900', inputDescription: 'False', harnessCall: 'print(is_leap(1900))', expectedOutput: 'False' },
      { id: 'ld-py4-3', label: '2000', inputDescription: 'True', harnessCall: 'print(is_leap(2000))', expectedOutput: 'True' },
    ],
  },

  // ============================================================================
  // BOSS 5: THE PARAMETER TITAN (function-fortress)
  // ============================================================================
  // --- JAVA ---
  {
    id: 'ff-java-1',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'java',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Silent Conduit',
    conceptTag: 'Missing Return Statement',
    prompt: 'The Titan sealed calculateArea(width, height) without returning the computed int. Return the area.',
    starterCode: `public class Solution {
  public static int calculateArea(int width, int height) {
    int area = width * height;
  }
}`,
    solutionCode: `public class Solution {
  public static int calculateArea(int width, int height) {
    int area = width * height;
    return area;
  }
}`,
    hints: [
      'Methods returning int must end with a return statement.',
      'Add return area;.',
    ],
    lessonSummary: 'Every non-void method in Java must execute a return matching its return type.',
    testCases: [
      { id: 'ff-j1-1', label: '4 x 6', inputDescription: '24', harnessCall: 'System.out.println(Solution.calculateArea(4, 6));', expectedOutput: '24' },
      { id: 'ff-j1-2', label: '7 x 3', inputDescription: '21', harnessCall: 'System.out.println(Solution.calculateArea(7, 3));', expectedOutput: '21' },
    ],
  },
  {
    id: 'ff-java-2',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'java',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Swapped Parameter Order',
    conceptTag: 'Parameter Order & Integer Division',
    prompt: 'percentOf(part, whole) divides whole / part as ints, always truncating to 0! Compute double (part * 100.0) / whole.',
    starterCode: `public class Solution {
  public static double percentOf(int part, int whole) {
    return (whole / part) * 100;
  }
}`,
    solutionCode: `public class Solution {
  public static double percentOf(int part, int whole) {
    if (whole == 0) {
      return 0.0;
    }
    return (part * 100.0) / whole;
  }
}`,
    hints: [
      'Both parameter order (part / whole) and integer truncation (int / int) are broken.',
      'Guard whole == 0 and compute (part * 100.0) / whole.',
    ],
    lessonSummary: 'Order numerator/denominator parameters carefully and use 100.0 to avoid integer division.',
    testCases: [
      { id: 'ff-j2-1', label: '1 of 4 -> 25%', inputDescription: '25', harnessCall: 'System.out.println(Solution.percentOf(1, 4));', expectedOutput: '25' },
      { id: 'ff-j2-2', label: '3 of 8 -> 37.5%', inputDescription: '37.5', harnessCall: 'System.out.println(Solution.percentOf(3, 8));', expectedOutput: '37.5' },
    ],
  },
  {
    id: 'ff-java-3',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'java',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Unreturned Branch',
    conceptTag: 'Return Coverage Across All Branches',
    prompt: 'clampScore(score, max) forgets to return when score is within 0..max. Guarantee a clean return for every path.',
    starterCode: `public class Solution {
  public static int clampScore(int score, int max) {
    if (score < 0) {
      return 0;
    }
    if (score > max) {
      return max;
    }
  }
}`,
    solutionCode: `public class Solution {
  public static int clampScore(int score, int max) {
    if (score < 0) {
      return 0;
    }
    if (score > max) {
      return max;
    }
    return score;
  }
}`,
    hints: [
      'If score is between 0 and max inclusive, neither if branch runs.',
      'Add return score; at the end of the method.',
    ],
    lessonSummary: 'Ensure every possible conditional path returns a valid value.',
    testCases: [
      { id: 'ff-j3-1', label: 'Negative Clamp', inputDescription: '0', harnessCall: 'System.out.println(Solution.clampScore(-5, 100));', expectedOutput: '0' },
      { id: 'ff-j3-2', label: 'Upper Clamp', inputDescription: '100', harnessCall: 'System.out.println(Solution.clampScore(140, 100));', expectedOutput: '100' },
      { id: 'ff-j3-3', label: 'In-Range Value', inputDescription: '65', harnessCall: 'System.out.println(Solution.clampScore(65, 100));', expectedOutput: '65' },
    ],
  },
  {
    id: 'ff-java-4',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'java',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Titan’s Helper Conduit',
    conceptTag: 'Helper Function Composition',
    prompt: 'applyDiscount(price, pct) passes the wrong helper arguments to calcSavings(price, pct). Compose the methods so final net price is returned.',
    starterCode: `public class Solution {
  public static int calcSavings(int price, int pct) {
    return (price * pct) / 100;
  }
  public static int applyDiscount(int price, int pct) {
    int cut = calcSavings(pct, 100);
    return price + cut;
  }
}`,
    solutionCode: `public class Solution {
  public static int calcSavings(int price, int pct) {
    return (price * pct) / 100;
  }
  public static int applyDiscount(int price, int pct) {
    int cut = calcSavings(price, pct);
    return price - cut;
  }
}`,
    hints: [
      'applyDiscount calls calcSavings(pct, 100) instead of calcSavings(price, pct).',
      'Also subtract cut from price (price - cut) rather than adding it.',
    ],
    lessonSummary: 'Verify helper argument order and sign direction when composing functions.',
    testCases: [
      { id: 'ff-j4-1', label: '20% off 100', inputDescription: '80', harnessCall: 'System.out.println(Solution.applyDiscount(100, 20));', expectedOutput: '80' },
      { id: 'ff-j4-2', label: '10% off 250', inputDescription: '225', harnessCall: 'System.out.println(Solution.applyDiscount(250, 10));', expectedOutput: '225' },
    ],
  },

  // --- JAVASCRIPT ---
  {
    id: 'ff-js-1',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'javascript',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Silent Arrow Block',
    conceptTag: 'Missing Arrow Return',
    prompt: 'doubleCharge(n) uses curly braces without return, yielding undefined. Return n * 2.',
    starterCode: `const doubleCharge = (n) => {
  n * 2;
};`,
    solutionCode: `const doubleCharge = (n) => {
  return n * 2;
};`,
    hints: [
      'Arrow functions with { ... } do not implicitly return.',
      'Add return before n * 2.',
    ],
    lessonSummary: 'Use an explicit return inside block-bodied arrow functions.',
    testCases: [
      { id: 'ff-js1-1', label: 'doubleCharge(9)', inputDescription: '18', harnessCall: 'console.log(doubleCharge(9));', expectedOutput: '18' },
    ],
  },
  {
    id: 'ff-js-2',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'javascript',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Default Parameter Override',
    conceptTag: 'Parameter Order & Default Values',
    prompt: 'buildGreeting(name, title = "Debugger") receives title before name in the body! Fix the parameter usage.',
    starterCode: `function buildGreeting(name, title = "Debugger") {
  return name + " " + title;
}`,
    solutionCode: `function buildGreeting(name, title = "Debugger") {
  return title + " " + name;
}`,
    hints: [
      'A title like "Knight" or "Debugger" goes before the hero’s name.',
      'Return title + " " + name.',
    ],
    lessonSummary: 'Check parameter order and default parameter formatting carefully.',
    testCases: [
      { id: 'ff-js2-1', label: 'Default Title', inputDescription: 'Debugger Lyra', harnessCall: 'console.log(buildGreeting("Lyra"));', expectedOutput: 'Debugger Lyra' },
      { id: 'ff-js2-2', label: 'Custom Title', inputDescription: 'Knight Kael', harnessCall: 'console.log(buildGreeting("Kael", "Knight"));', expectedOutput: 'Knight Kael' },
    ],
  },
  {
    id: 'ff-js-3',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'javascript',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Closure Counter Trap',
    conceptTag: 'Factory Closure State',
    prompt: 'createCounter(start) resets count inside next() instead of remembering the outer variable! Fix the closure.',
    starterCode: `function createCounter(start) {
  return () => {
    let count = start;
    count += 1;
    return count;
  };
}`,
    solutionCode: `function createCounter(start) {
  let count = start;
  return () => {
    count += 1;
    return count;
  };
}`,
    hints: [
      'Declaring let count = start inside the inner arrow function resets it on every call.',
      'Move let count = start into the outer createCounter body.',
    ],
    lessonSummary: 'State preserved across closure calls must live in the outer enclosing function scope.',
    testCases: [
      { id: 'ff-js3-1', label: 'Sequential Calls', inputDescription: '11,12', harnessCall: 'const c = createCounter(10); console.log(c() + "," + c());', expectedOutput: '11,12' },
    ],
  },
  {
    id: 'ff-js-4',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'javascript',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Titan’s Async Conduit',
    conceptTag: 'Callback & Async Invocation Timing',
    prompt: 'runPipeline(value, fn) invokes fn prematurely or drops the transform. Apply fn1 then fn2 cleanly to value.',
    starterCode: `function runPipeline(value, fn1, fn2) {
  const first = fn2(value);
  return fn1(first);
}`,
    solutionCode: `function runPipeline(value, fn1, fn2) {
  const first = fn1(value);
  return fn2(first);
}`,
    hints: [
      'Pipeline order applies fn1 first, then feeds its result into fn2.',
      'Call fn1(value) first, then fn2(first).',
    ],
    lessonSummary: 'Higher-order pipelines compose functions left-to-right: fn2(fn1(value)).',
    testCases: [
      { id: 'ff-js4-1', label: '(5 + 2) * 3 = 21', inputDescription: '21', harnessCall: 'console.log(runPipeline(5, x => x + 2, x => x * 3));', expectedOutput: '21' },
      { id: 'ff-js4-2', label: '(4 * 4) - 1 = 15', inputDescription: '15', harnessCall: 'console.log(runPipeline(4, x => x * 4, x => x - 1));', expectedOutput: '15' },
    ],
  },

  // --- PYTHON ---
  {
    id: 'ff-py-1',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'python',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Silent Print Conduit',
    conceptTag: 'return vs print Inside Functions',
    prompt: 'forge_score(base, mult) prints instead of returning, causing callers to receive None! Return the computed value.',
    starterCode: `def forge_score(base, mult):
    result = base * mult
    print(result)`,
    solutionCode: `def forge_score(base, mult):
    result = base * mult
    return result`,
    hints: [
      'Functions without return evaluate to None.',
      'Replace print(result) with return result.',
    ],
    lessonSummary: 'Return values from helper functions so callers can reuse them.',
    testCases: [
      { id: 'ff-py1-1', label: 'forge_score(6, 7)', inputDescription: '42', harnessCall: 'print(forge_score(6, 7))', expectedOutput: '42' },
    ],
  },
  {
    id: 'ff-py-2',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'python',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Mutable Default Ghost',
    conceptTag: 'Mutable Default Argument Trap',
    prompt: 'add_rune(rune, bag=[]) shares the same list across separate adventurers! Fix the mutable default argument with None.',
    starterCode: `def add_rune(rune, bag=[]):
    bag.append(rune)
    return bag`,
    solutionCode: `def add_rune(rune, bag=None):
    if bag is None:
        bag = []
    bag.append(rune)
    return bag`,
    hints: [
      'Default lists like bag=[] are created once when def runs and shared across all calls.',
      'Use bag=None and initialize `if bag is None: bag = []` inside the function.',
    ],
    lessonSummary: 'Never use a mutable [] or {} as a Python default parameter; initialize inside the function from None.',
    testCases: [
      { id: 'ff-py2-1', label: 'Independent Calls', inputDescription: "['Ignis'] ['Aqua']", harnessCall: 'print(add_rune("Ignis"), add_rune("Aqua"))', expectedOutput: "['Ignis'] ['Aqua']" },
      { id: 'ff-py2-2', label: 'Explicit Bag', inputDescription: "['Geo', 'Aero']", harnessCall: 'print(add_rune("Aero", ["Geo"]))', expectedOutput: "['Geo', 'Aero']" },
    ],
  },
  {
    id: 'ff-py-3',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'python',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Missing Self Conduit',
    conceptTag: 'Python Class Method self Parameter',
    prompt: 'Fix the Conduit class method upgrade(amount) so it accepts self and updates self.level cleanly.',
    starterCode: `class Conduit:
    def __init__(self, level):
        self.level = level

    def upgrade(amount):
        level += amount
        return level`,
    solutionCode: `class Conduit:
    def __init__(self, level):
        self.level = level

    def upgrade(self, amount):
        self.level += amount
        return self.level`,
    hints: [
      'Instance methods in Python must accept self as their first parameter.',
      'Write def upgrade(self, amount): and update self.level.',
    ],
    lessonSummary: 'Instance methods always receive self explicitly and read/write attributes via self.',
    testCases: [
      { id: 'ff-py3-1', label: 'Upgrade Conduit', inputDescription: '5', harnessCall: 'c = Conduit(2); print(c.upgrade(3))', expectedOutput: '5' },
    ],
  },
  {
    id: 'ff-py-4',
    bossId: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    language: 'python',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Titan’s Exception Guard',
    conceptTag: 'Safe Division & ValueError Guard',
    prompt: 'Fix safe_ratio(a, b) so invalid numeric strings or zero divisors return 0.0 cleanly instead of crashing.',
    starterCode: `def safe_ratio(a, b):
    return float(a) / float(b)`,
    solutionCode: `def safe_ratio(a, b):
    try:
        num = float(a)
        den = float(b)
        if den == 0:
            return 0.0
        return round(num / den, 2)
    except (ValueError, TypeError):
        return 0.0`,
    hints: [
      'Converting bad strings with float() raises ValueError, and dividing by 0 raises ZeroDivisionError.',
      'Wrap conversion in try/except (ValueError, TypeError) and return 0.0 if den == 0.',
    ],
    lessonSummary: 'Use targeted try/except blocks and divisor guards for resilient Python functions.',
    testCases: [
      { id: 'ff-py4-1', label: 'safe_ratio("9", "2")', inputDescription: '4.5', harnessCall: 'print(safe_ratio("9", "2"))', expectedOutput: '4.5' },
      { id: 'ff-py4-2', label: 'Divide by zero', inputDescription: '0.0', harnessCall: 'print(safe_ratio(10, 0))', expectedOutput: '0.0' },
      { id: 'ff-py4-3', label: 'Non-numeric string', inputDescription: '0.0', harnessCall: 'print(safe_ratio("abc", 2))', expectedOutput: '0.0' },
    ],
  },

  // ============================================================================
  // BOSS 6: THE STACK OVERLORD (recursion-realm)
  // ============================================================================
  // --- JAVA ---
  {
    id: 'rr-java-1',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'java',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Missing Landing Floor',
    conceptTag: 'Base Case Definition',
    prompt: 'The Overlord removed the base case from factorial(n). Restore if (n <= 1) return 1; to halt StackOverflowError.',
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
    hints: [
      'Without a base case, n drops to 0, -1, -2 forever.',
      'Add if (n <= 1) { return 1; } at the top of factorial.',
    ],
    lessonSummary: 'Every recursive method begins with an explicit base case guard.',
    testCases: [
      { id: 'rr-j1-1', label: 'factorial(5)', inputDescription: '120', harnessCall: 'System.out.println(Solution.factorial(5));', expectedOutput: '120' },
      { id: 'rr-j1-2', label: 'factorial(0)', inputDescription: '1', harnessCall: 'System.out.println(Solution.factorial(0));', expectedOutput: '1' },
    ],
  },
  {
    id: 'rr-java-2',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'java',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Inverted Recursive Step',
    conceptTag: 'Converging Toward Base Case',
    prompt: 'powerTwo(n) calls powerTwo(n + 1) instead of shrinking n toward 0! Fix the step direction.',
    starterCode: `public class Solution {
  public static int powerTwo(int n) {
    if (n <= 0) {
      return 1;
    }
    return 2 * powerTwo(n + 1);
  }
}`,
    solutionCode: `public class Solution {
  public static int powerTwo(int n) {
    if (n <= 0) {
      return 1;
    }
    return 2 * powerTwo(n - 1);
  }
}`,
    hints: [
      'Increasing n + 1 moves farther away from n <= 0.',
      'Pass n - 1 in the recursive call.',
    ],
    lessonSummary: 'Every recursive invocation must strictly advance toward the base case.',
    testCases: [
      { id: 'rr-j2-1', label: 'powerTwo(4)', inputDescription: '16', harnessCall: 'System.out.println(Solution.powerTwo(4));', expectedOutput: '16' },
      { id: 'rr-j2-2', label: 'powerTwo(0)', inputDescription: '1', harnessCall: 'System.out.println(Solution.powerTwo(0));', expectedOutput: '1' },
    ],
  },
  {
    id: 'rr-java-3',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'java',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Mirror String Reversal',
    conceptTag: 'String Slicing Recursion',
    prompt: 'reverseMirror(s) drops characters or misses the base case on empty/1-char strings. Fix the recursive combination.',
    starterCode: `public class Solution {
  public static String reverseMirror(String s) {
    if (s.length() <= 1) {
      return s;
    }
    return s.charAt(0) + reverseMirror(s.substring(1));
  }
}`,
    solutionCode: `public class Solution {
  public static String reverseMirror(String s) {
    if (s == null) {
      return "";
    }
    if (s.length() <= 1) {
      return s;
    }
    return reverseMirror(s.substring(1)) + s.charAt(0);
  }
}`,
    hints: [
      'Notice s.charAt(0) is currently placed BEFORE the reversed tail instead of AFTER it!',
      'Return reverseMirror(s.substring(1)) + s.charAt(0) (and handle null if needed: if (s == null) return "";).',
    ],
    lessonSummary: 'Check concatenation order carefully in recursive string unwinding.',
    testCases: [
      { id: 'rr-j3-1', label: 'reverseMirror("code")', inputDescription: 'edoc', harnessCall: 'System.out.println(Solution.reverseMirror("code"));', expectedOutput: 'edoc' },
      { id: 'rr-j3-2', label: 'reverseMirror("a")', inputDescription: 'a', harnessCall: 'System.out.println(Solution.reverseMirror("a"));', expectedOutput: 'a' },
    ],
  },
  {
    id: 'rr-java-4',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'java',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Crown of the Stack Overlord',
    conceptTag: 'Binary Recursive Convergence (Fibonacci)',
    prompt: 'The Overlord only handled n == 0, letting n == 1 recurse into fib(-1) forever! Fix fib(n) base cases.',
    starterCode: `public class Solution {
  public static int fib(int n) {
    if (n == 0) {
      return 0;
    }
    return fib(n - 1) + fib(n - 2);
  }
}`,
    solutionCode: `public class Solution {
  public static int fib(int n) {
    if (n <= 0) {
      return 0;
    }
    if (n == 1) {
      return 1;
    }
    return fib(n - 1) + fib(n - 2);
  }
}`,
    hints: [
      'Because fib calls fib(n - 2), when n == 1 it calls fib(-1) and misses n == 0!',
      'Handle n <= 0 -> 0 and n == 1 -> 1.',
    ],
    lessonSummary: 'When stepping by 2 (n - 2), cover all reachable base cases (n <= 0 and n == 1).',
    testCases: [
      { id: 'rr-j4-1', label: 'fib(6)', inputDescription: '8', harnessCall: 'System.out.println(Solution.fib(6));', expectedOutput: '8' },
      { id: 'rr-j4-2', label: 'fib(1)', inputDescription: '1', harnessCall: 'System.out.println(Solution.fib(1));', expectedOutput: '1' },
      { id: 'rr-j4-3', label: 'fib(0)', inputDescription: '0', harnessCall: 'System.out.println(Solution.fib(0));', expectedOutput: '0' },
    ],
  },

  // --- JAVASCRIPT ---
  {
    id: 'rr-js-1',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'javascript',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Missing Landing Floor',
    conceptTag: 'Recursive Base Case',
    prompt: 'Add a base case to sumTo(n) so it terminates cleanly instead of overflowing the call stack.',
    starterCode: `function sumTo(n) {
  return n + sumTo(n - 1);
}`,
    solutionCode: `function sumTo(n) {
  if (n <= 0) return 0;
  return n + sumTo(n - 1);
}`,
    hints: [
      'sumTo(0) currently recurses to -1, -2, ...',
      'Return 0 when n <= 0.',
    ],
    lessonSummary: 'Guard every recursive function with an explicit base condition.',
    testCases: [
      { id: 'rr-js1-1', label: 'sumTo(5)', inputDescription: '15', harnessCall: 'console.log(sumTo(5));', expectedOutput: '15' },
      { id: 'rr-js1-2', label: 'sumTo(0)', inputDescription: '0', harnessCall: 'console.log(sumTo(0));', expectedOutput: '0' },
    ],
  },
  {
    id: 'rr-js-2',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'javascript',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Unshrinking Digits',
    conceptTag: 'Converging Digit Reduction',
    prompt: 'sumDigits(n) passes n unchanged instead of Math.floor(n / 10)! Fix the recursive call.',
    starterCode: `function sumDigits(n) {
  if (n === 0) return 0;
  return (n % 10) + sumDigits(n);
}`,
    solutionCode: `function sumDigits(n) {
  if (n <= 0) return 0;
  return (n % 10) + sumDigits(Math.floor(n / 10));
}`,
    hints: [
      'In JavaScript, n / 10 produces decimals like 47.2 unless floored.',
      'Use Math.floor(n / 10) to peel off the last digit.',
    ],
    lessonSummary: 'Use integer division (Math.floor(n / 10)) in JS when shrinking integer digits recursively.',
    testCases: [
      { id: 'rr-js2-1', label: 'sumDigits(472)', inputDescription: '13', harnessCall: 'console.log(sumDigits(472));', expectedOutput: '13' },
      { id: 'rr-js2-2', label: 'sumDigits(905)', inputDescription: '14', harnessCall: 'console.log(sumDigits(905));', expectedOutput: '14' },
    ],
  },
  {
    id: 'rr-js-3',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'javascript',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Nested Array Abyss',
    conceptTag: 'Recursive Tree / Array Flattening',
    prompt: 'sumNested(arr) forgets to recurse when an item is an array! Fix it so arbitrarily nested arrays sum cleanly.',
    starterCode: `function sumNested(arr) {
  let total = 0;
  for (const item of arr) {
    total += item;
  }
  return total;
}`,
    solutionCode: `function sumNested(arr) {
  let total = 0;
  for (const item of arr) {
    total += Array.isArray(item) ? sumNested(item) : item;
  }
  return total;
}`,
    hints: [
      'Adding an array to total coerces it into string concatenation.',
      'Check Array.isArray(item) and recurse with sumNested(item).',
    ],
    lessonSummary: 'Recursion naturally handles arbitrarily nested trees and multi-depth arrays.',
    testCases: [
      { id: 'rr-js3-1', label: '[1, [2, [3, 4]], 5]', inputDescription: '15', harnessCall: 'console.log(sumNested([1, [2, [3, 4]], 5]));', expectedOutput: '15' },
      { id: 'rr-js3-2', label: '[]', inputDescription: '0', harnessCall: 'console.log(sumNested([]));', expectedOutput: '0' },
    ],
  },
  {
    id: 'rr-js-4',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'javascript',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Crown of the Stack Overlord',
    conceptTag: 'Fibonacci Double Base Case',
    prompt: 'Fix fib(n) so both n <= 0 and n === 1 terminate without descending into negative stack overflow.',
    starterCode: `function fib(n) {
  if (n === 0) return 0;
  return fib(n - 1) + fib(n - 2);
}`,
    solutionCode: `function fib(n) {
  if (n <= 0) return 0;
  if (n === 1) return 1;
  return fib(n - 1) + fib(n - 2);
}`,
    hints: [
      'fib(1) calls fib(-1) when only n === 0 has a base case.',
      'Return 0 for n <= 0 and 1 for n === 1.',
    ],
    lessonSummary: 'Always cover all base cases reachable by your recursive step size.',
    testCases: [
      { id: 'rr-js4-1', label: 'fib(7)', inputDescription: '13', harnessCall: 'console.log(fib(7));', expectedOutput: '13' },
      { id: 'rr-js4-2', label: 'fib(1)', inputDescription: '1', harnessCall: 'console.log(fib(1));', expectedOutput: '1' },
    ],
  },

  // --- PYTHON ---
  {
    id: 'rr-py-1',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'python',
    stageNumber: 1,
    difficultyLabel: 'Easy',
    title: 'Missing Landing Floor',
    conceptTag: 'Base Case Guard',
    prompt: 'Fix factorial(n) by adding a base case so Python stops before RecursionError.',
    starterCode: `def factorial(n):
    return n * factorial(n - 1)`,
    solutionCode: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)`,
    hints: [
      'factorial has no stopping condition.',
      'Return 1 when n <= 1.',
    ],
    lessonSummary: 'Define an explicit stopping base case before making the recursive call.',
    testCases: [
      { id: 'rr-py1-1', label: 'factorial(5)', inputDescription: '120', harnessCall: 'print(factorial(5))', expectedOutput: '120' },
      { id: 'rr-py1-2', label: 'factorial(1)', inputDescription: '1', harnessCall: 'print(factorial(1))', expectedOutput: '1' },
    ],
  },
  {
    id: 'rr-py-2',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'python',
    stageNumber: 2,
    difficultyLabel: 'Medium',
    title: 'Unshrinking Digits',
    conceptTag: 'Integer Floor Division Recursion',
    prompt: 'sum_digits(n) uses float division n / 10 instead of floor division n // 10! Fix the step.',
    starterCode: `def sum_digits(n):
    if n <= 0:
        return 0
    return (n % 10) + sum_digits(n / 10)`,
    solutionCode: `def sum_digits(n):
    if n <= 0:
        return 0
    return (n % 10) + sum_digits(n // 10)`,
    hints: [
      'n / 10 in Python 3 returns a float (e.g. 47.2), producing inaccurate remainders.',
      'Use floor division n // 10.',
    ],
    lessonSummary: 'Use // in Python 3 whenever peeling integer digits recursively.',
    testCases: [
      { id: 'rr-py2-1', label: 'sum_digits(472)', inputDescription: '13', harnessCall: 'print(sum_digits(472))', expectedOutput: '13' },
      { id: 'rr-py2-2', label: 'sum_digits(809)', inputDescription: '17', harnessCall: 'print(sum_digits(809))', expectedOutput: '17' },
    ],
  },
  {
    id: 'rr-py-3',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'python',
    stageNumber: 3,
    difficultyLabel: 'Hard',
    title: 'Nested List Abyss',
    conceptTag: 'Recursive Tree Summation',
    prompt: 'Fix sum_nested(items) to detect nested lists via isinstance(x, list) and recurse cleanly.',
    starterCode: `def sum_nested(items):
    total = 0
    for x in items:
        total += x
    return total`,
    solutionCode: `def sum_nested(items):
    total = 0
    for x in items:
        if isinstance(x, list):
            total += sum_nested(x)
        else:
            total += x
    return total`,
    hints: [
      'Adding a list to an int raises TypeError.',
      'Check `if isinstance(x, list): total += sum_nested(x)`.',
    ],
    lessonSummary: 'Check isinstance(x, list) when traversing arbitrarily nested Python structures.',
    testCases: [
      { id: 'rr-py3-1', label: '[1, [2, [3, 4]], 5]', inputDescription: '15', harnessCall: 'print(sum_nested([1, [2, [3, 4]], 5]))', expectedOutput: '15' },
      { id: 'rr-py3-2', label: '[]', inputDescription: '0', harnessCall: 'print(sum_nested([]))', expectedOutput: '0' },
    ],
  },
  {
    id: 'rr-py-4',
    bossId: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    language: 'python',
    stageNumber: 4,
    difficultyLabel: 'Final Stage',
    title: 'Crown of the Stack Overlord',
    conceptTag: 'Double Base Case Fibonacci',
    prompt: 'Fix fib(n) so both n <= 0 and n == 1 terminate cleanly without hitting RecursionError.',
    starterCode: `def fib(n):
    if n == 0:
        return 0
    return fib(n - 1) + fib(n - 2)`,
    solutionCode: `def fib(n):
    if n <= 0:
        return 0
    if n == 1:
        return 1
    return fib(n - 1) + fib(n - 2)`,
    hints: [
      'fib(1) jumps over 0 to fib(-1).',
      'Return 0 when n <= 0 and 1 when n == 1.',
    ],
    lessonSummary: 'Cover every reachable base case when decrementing by more than 1.',
    testCases: [
      { id: 'rr-py4-1', label: 'fib(7)', inputDescription: '13', harnessCall: 'print(fib(7))', expectedOutput: '13' },
      { id: 'rr-py4-2', label: 'fib(1)', inputDescription: '1', harnessCall: 'print(fib(1))', expectedOutput: '1' },
    ],
  },
];
