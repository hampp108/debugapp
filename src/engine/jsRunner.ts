import { ExecutionResult, TestCase, TestCaseResult } from './types';

function formatJsValue(val: unknown): string {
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

function classifyJsError(err: unknown): {
  category: 'syntax' | 'runtime';
  title: string;
  message: string;
  hint: string;
} {
  const name = err instanceof Error ? err.name : 'Error';
  const msg = err instanceof Error ? err.message : String(err);

  if (name === 'SyntaxError') {
    return {
      category: 'syntax',
      title: 'JavaScript SyntaxError',
      message: msg,
      hint: 'Check for missing parentheses, unclosed brackets/braces, or misspelled keywords.',
    };
  }
  if (name === 'ReferenceError') {
    return {
      category: 'runtime',
      title: 'JavaScript ReferenceError (Undefined Variable)',
      message: msg,
      hint: 'Declare variables with let or const before referencing them, and verify exact spelling.',
    };
  }
  if (name === 'TypeError') {
    return {
      category: 'runtime',
      title: 'JavaScript TypeError',
      message: msg,
      hint: 'Check for undefined values, calling a non-function, or using an invalid array/object method.',
    };
  }
  if (msg.toLowerCase().includes('timed out') || name === 'RangeError') {
    return {
      category: 'runtime',
      title: `JavaScript ${name === 'RangeError' ? 'RangeError (Stack / Bounds)' : 'Infinite Loop Timeout'}`,
      message: msg,
      hint: 'Verify loop termination conditions and recursion base cases.',
    };
  }
  return {
    category: 'runtime',
    title: `JavaScript ${name}`,
    message: msg,
    hint: 'Inspect variables and expressions near the failing operation.',
  };
}

export function executeJavaScriptClientFallback(
  sourceCode: string,
  testCases: TestCase[],
): ExecutionResult {
  const start = performance.now();
  const testResults: TestCaseResult[] = [];
  let combinedStdout = '';

  for (const tc of testCases) {
    const logs: string[] = [];
    const mockConsole = {
      log: (...args: unknown[]) => {
        logs.push(args.map(formatJsValue).join(' '));
      },
      error: (...args: unknown[]) => {
        logs.push(args.map(formatJsValue).join(' '));
      },
    };

    const fullCode = tc.harnessCall
      ? `"use strict";\n${sourceCode}\n${tc.harnessCall}`
      : `"use strict";\n${sourceCode}`;

    try {
      const fn = new Function('console', fullCode);
      fn(mockConsole);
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
      const info = classifyJsError(err);
      return {
        language: 'javascript',
        passed: false,
        errorCategory: info.category,
        errorTitle: info.title,
        errorMessage: info.message,
        specificHint: info.hint,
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
            runtimeError: `${info.title}: ${info.message}`,
          },
        ],
        executionTimeMs: Math.round(performance.now() - start),
        stepsExecuted: testResults.length + 1,
      };
    }
  }

  const allPassed = testResults.every((r) => r.passed);
  const time = Math.round(performance.now() - start);
  if (!allPassed) {
    const failed = testResults.find((r) => !r.passed)!;
    return {
      language: 'javascript',
      passed: false,
      errorCategory: 'logical',
      errorTitle: 'JavaScript Logical Error (Output Mismatch)',
      errorMessage: `Code ran without crashing, but "${failed.label}" produced "${failed.actualOutput || '(empty)'}" instead of "${failed.expectedOutput}".`,
      specificHint: 'Check === vs == comparisons, off-by-one loop bounds, or array method arguments.',
      stdout: combinedStdout,
      testResults,
      executionTimeMs: time,
      stepsExecuted: testResults.length,
    };
  }

  return {
    language: 'javascript',
    passed: true,
    errorCategory: 'none',
    errorTitle: 'All JavaScript Tests Passed',
    errorMessage: 'Program executed cleanly and matched every test expectation.',
    stdout: combinedStdout,
    testResults,
    executionTimeMs: time,
    stepsExecuted: testResults.length,
  };
}
