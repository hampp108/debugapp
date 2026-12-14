import vm from 'vm';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { ExecutionResult, TestCase, TestCaseResult } from './types.ts';

const execFileAsync = promisify(execFile);

function formatValue(val: unknown): string {
  if (val === undefined) return 'undefined';
  if (val === null) return 'null';
  if (typeof val === 'object') {
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

export function executeJavaScriptServer(
  sourceCode: string,
  testCases: TestCase[],
): ExecutionResult {
  const start = performance.now();
  const testResults: TestCaseResult[] = [];
  let combinedStdout = '';

  for (const tc of testCases) {
    const logs: string[] = [];
    const sandbox = {
      console: {
        log: (...args: unknown[]) => logs.push(args.map(formatValue).join(' ')),
        error: (...args: unknown[]) => logs.push(args.map(formatValue).join(' ')),
      },
      Math,
      JSON,
      Array,
      Object,
      Number,
      String,
      Boolean,
    };

    const code = tc.harnessCall
      ? `"use strict";\n${sourceCode}\n${tc.harnessCall}`
      : `"use strict";\n${sourceCode}`;

    try {
      const script = new vm.Script(code, { filename: 'quest.js' });
      const context = vm.createContext(sandbox);
      script.runInContext(context, { timeout: 350 });

      const out = logs.join('\n').trim();
      if (!combinedStdout) combinedStdout = out;
      const expected = tc.expectedOutput.trim();
      testResults.push({
        id: tc.id,
        label: tc.label,
        inputDescription: tc.inputDescription,
        expectedOutput: expected,
        actualOutput: out,
        passed: out === expected,
      });
    } catch (err) {
      const name = err instanceof Error ? err.name : 'Error';
      const msg = err instanceof Error ? err.message : String(err);
      const isSyntax = name === 'SyntaxError';
      const isTimeout = msg.toLowerCase().includes('timed out');

      let hint = 'Inspect variables, types, and loop boundaries.';
      if (isSyntax) hint = 'Fix missing parentheses, brackets, quotes, or malformed syntax.';
      else if (name === 'ReferenceError')
        hint = 'Declare variables with let/const before reading them and check spelling.';
      else if (name === 'TypeError')
        hint = 'Check for undefined/null values or invalid array/object method calls.';
      else if (isTimeout)
        hint = 'Execution timed out — ensure loops advance toward a reachable stop condition.';

      return {
        language: 'javascript',
        passed: false,
        errorCategory: isSyntax ? 'syntax' : 'runtime',
        errorTitle: isTimeout ? 'JavaScript Infinite Loop Timeout' : `JavaScript ${name}`,
        errorMessage: msg,
        specificHint: hint,
        stdout: logs.join('\n'),
        testResults: [
          ...testResults,
          {
            id: tc.id,
            label: tc.label,
            inputDescription: tc.inputDescription,
            expectedOutput: tc.expectedOutput.trim(),
            actualOutput: logs.join('\n').trim(),
            passed: false,
            runtimeError: `${name}: ${msg}`,
          },
        ],
        executionTimeMs: Math.round(performance.now() - start),
        stepsExecuted: testResults.length + 1,
      };
    }
  }

  const allPassed = testResults.every((r) => r.passed);
  if (!allPassed) {
    const failed = testResults.find((r) => !r.passed)!;
    return {
      language: 'javascript',
      passed: false,
      errorCategory: 'logical',
      errorTitle: 'JavaScript Logical Error (Output Mismatch)',
      errorMessage: `Code executed without throwing, yet "${failed.label}" returned "${failed.actualOutput || '(empty)'}" instead of "${failed.expectedOutput}".`,
      specificHint: 'Check comparison operators (===, >=), return values, and array index bounds.',
      stdout: combinedStdout,
      testResults,
      executionTimeMs: Math.round(performance.now() - start),
      stepsExecuted: testResults.length,
    };
  }

  return {
    language: 'javascript',
    passed: true,
    errorCategory: 'none',
    errorTitle: 'All JavaScript Tests Passed',
    errorMessage: 'Code executed cleanly in the JS engine and matched every test expectation.',
    stdout: combinedStdout,
    testResults,
    executionTimeMs: Math.round(performance.now() - start),
    stepsExecuted: testResults.length,
  };
}

function parsePythonError(stderr: string): {
  category: 'syntax' | 'runtime';
  title: string;
  message: string;
  hint: string;
  line?: number;
} {
  const lineMatch = stderr.match(/line\s+(\d+)/i);
  const line = lineMatch ? Number(lineMatch[1]) : undefined;
  const lines = stderr.trim().split('\n');
  const lastLine = lines[lines.length - 1] || stderr.trim();

  if (lastLine.startsWith('IndentationError')) {
    return {
      category: 'syntax',
      title: 'Python IndentationError',
      message: lastLine,
      hint: 'Python uses consistent 4-space indentation to define blocks inside def, if, for, and while.',
      line,
    };
  }
  if (lastLine.startsWith('SyntaxError')) {
    return {
      category: 'syntax',
      title: 'Python SyntaxError',
      message: lastLine,
      hint: 'Check for missing colons (:) after def/if/for/while, unclosed quotes, or mismatched parentheses.',
      line,
    };
  }
  if (lastLine.startsWith('NameError')) {
    return {
      category: 'runtime',
      title: 'Python NameError (Undefined Variable)',
      message: lastLine,
      hint: 'Define the variable or function before referencing it, and verify exact casing.',
      line,
    };
  }
  if (lastLine.startsWith('IndexError')) {
    return {
      category: 'runtime',
      title: 'Python IndexError',
      message: lastLine,
      hint: 'List indices run from 0 to len(items) - 1. Avoid indexing at len(items).',
      line,
    };
  }
  if (lastLine.startsWith('KeyError')) {
    return {
      category: 'runtime',
      title: 'Python KeyError',
      message: lastLine,
      hint: 'The dictionary key does not exist. Use dict.get(key, default) or verify the key spelling.',
      line,
    };
  }
  if (lastLine.startsWith('ZeroDivisionError')) {
    return {
      category: 'runtime',
      title: 'Python ZeroDivisionError',
      message: lastLine,
      hint: 'Guard against dividing by 0 before evaluating / or //.',
      line,
    };
  }
  if (lastLine.startsWith('TypeError')) {
    return {
      category: 'runtime',
      title: 'Python TypeError',
      message: lastLine,
      hint: 'Ensure operands or function arguments have compatible Python types (e.g. int vs str).',
      line,
    };
  }
  if (lastLine.startsWith('RecursionError')) {
    return {
      category: 'runtime',
      title: 'Python RecursionError',
      message: lastLine,
      hint: 'Add a reachable base case and shrink the argument on every recursive call.',
      line,
    };
  }

  return {
    category: 'runtime',
    title: 'Python Runtime Error',
    message: lastLine,
    hint: 'Review the traceback line number and verify your Python logic.',
    line,
  };
}

export async function executePythonServer(
  sourceCode: string,
  testCases: TestCase[],
): Promise<ExecutionResult> {
  const start = performance.now();
  const testResults: TestCaseResult[] = [];
  let combinedStdout = '';

  for (const tc of testCases) {
    const program = tc.harnessCall ? `${sourceCode}\n${tc.harnessCall}` : sourceCode;

    try {
      const { stdout } = await execFileAsync('python3', ['-I', '-c', program], {
        timeout: 1200,
        maxBuffer: 64 * 1024,
      });

      const out = stdout.trim().replace(/\r\n/g, '\n');
      if (!combinedStdout) combinedStdout = out;
      const expected = tc.expectedOutput.trim().replace(/\r\n/g, '\n');
      testResults.push({
        id: tc.id,
        label: tc.label,
        inputDescription: tc.inputDescription,
        expectedOutput: expected,
        actualOutput: out,
        passed: out === expected,
      });
    } catch (err: unknown) {
      const execErr = err as { killed?: boolean; signal?: string; stderr?: string; message?: string };
      if (execErr.killed || execErr.signal === 'SIGTERM') {
        return {
          language: 'python',
          passed: false,
          errorCategory: 'runtime',
          errorTitle: 'Python Infinite Loop Timeout',
          errorMessage: 'Execution timed out after 1.2s — infinite loop or runaway computation detected.',
          specificHint: 'Ensure your while/for loop updates its counter toward termination.',
          stdout: combinedStdout,
          testResults: [
            ...testResults,
            {
              id: tc.id,
              label: tc.label,
              inputDescription: tc.inputDescription,
              expectedOutput: tc.expectedOutput.trim(),
              actualOutput: '',
              passed: false,
              runtimeError: 'Timeout: possible infinite loop',
            },
          ],
          executionTimeMs: Math.round(performance.now() - start),
          stepsExecuted: testResults.length + 1,
        };
      }

      const stderr = execErr.stderr || execErr.message || 'Python execution error';
      const parsed = parsePythonError(stderr);
      return {
        language: 'python',
        passed: false,
        errorCategory: parsed.category,
        errorTitle: parsed.title,
        errorMessage: parsed.message,
        specificHint: parsed.hint,
        line: parsed.line,
        stdout: combinedStdout,
        testResults: [
          ...testResults,
          {
            id: tc.id,
            label: tc.label,
            inputDescription: tc.inputDescription,
            expectedOutput: tc.expectedOutput.trim(),
            actualOutput: '',
            passed: false,
            runtimeError: parsed.message,
          },
        ],
        executionTimeMs: Math.round(performance.now() - start),
        stepsExecuted: testResults.length + 1,
      };
    }
  }

  const allPassed = testResults.every((r) => r.passed);
  if (!allPassed) {
    const failed = testResults.find((r) => !r.passed)!;
    return {
      language: 'python',
      passed: false,
      errorCategory: 'logical',
      errorTitle: 'Python Logical Error (Output Mismatch)',
      errorMessage: `Script ran without errors, but "${failed.label}" printed "${failed.actualOutput || '(empty)'}" instead of "${failed.expectedOutput}".`,
      specificHint: 'Check boundary conditions, return values, and integer vs float division.',
      stdout: combinedStdout,
      testResults,
      executionTimeMs: Math.round(performance.now() - start),
      stepsExecuted: testResults.length,
    };
  }

  return {
    language: 'python',
    passed: true,
    errorCategory: 'none',
    errorTitle: 'All Python Tests Passed',
    errorMessage: 'Python script executed cleanly via python3 and passed every test case.',
    stdout: combinedStdout,
    testResults,
    executionTimeMs: Math.round(performance.now() - start),
    stepsExecuted: testResults.length,
  };
}
