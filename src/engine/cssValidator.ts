import { ExecutionResult, TestCase, TestCaseResult } from './types';

interface CssRule {
  selector: string;
  props: { prop: string; value: string; line: number }[];
  line: number;
}

const KNOWN_CSS_PROPS = new Set([
  'color',
  'background',
  'background-color',
  'font-family',
  'font-size',
  'font-weight',
  'line-height',
  'text-align',
  'letter-spacing',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'border',
  'border-radius',
  'border-color',
  'width',
  'max-width',
  'min-width',
  'height',
  'min-height',
  'box-sizing',
  'display',
  'flex-direction',
  'justify-content',
  'align-items',
  'flex-wrap',
  'gap',
  'grid-template-columns',
  'grid-template-rows',
  'grid-column',
  'position',
  'top',
  'right',
  'bottom',
  'left',
  'z-index',
  'overflow',
  'opacity',
  'transform',
  'transition',
  'animation',
  'box-shadow',
  'cursor',
]);

const VALID_DISPLAY = new Set([
  'block',
  'inline',
  'inline-block',
  'flex',
  'inline-flex',
  'grid',
  'inline-grid',
  'none',
]);

const VALID_JUSTIFY = new Set([
  'flex-start',
  'flex-end',
  'center',
  'space-between',
  'space-around',
  'space-evenly',
  'start',
  'end',
]);

export function validateCssProgram(
  sourceCode: string,
  starterHtmlTemplate: string,
  testCases: TestCase[],
): ExecutionResult {
  const start = performance.now();
  const cleaned = sourceCode.replace(/\/\*[\s\S]*?\*\//g, '');
  const errors: { title: string; message: string; line: number; hint: string }[] = [];
  const rules: CssRule[] = [];

  // Check brace balance
  let balance = 0;
  for (let i = 0; i < cleaned.length; i++) {
    if (cleaned[i] === '{') balance++;
    if (cleaned[i] === '}') balance--;
    if (balance < 0) {
      const line = cleaned.slice(0, i).split('\n').length;
      errors.push({
        title: 'CSS Syntax Error (Unexpected Brace)',
        message: `Line ${line} — Unexpected '}' without a matching '{'.`,
        line,
        hint: 'Ensure every CSS rule opens with { and closes with }.',
      });
      break;
    }
  }
  if (balance > 0) {
    errors.push({
      title: 'CSS Syntax Error (Unclosed Rule Block)',
      message: `Missing ${balance} closing '}' brace(s) in stylesheet.`,
      line: cleaned.split('\n').length,
      hint: 'Add the missing closing } at the end of your CSS rule.',
    });
  }

  // Strip @media / @keyframes wrappers gently to inspect inner rules while recording at-rules
  const atRules = Array.from(cleaned.matchAll(/@(media|keyframes)\s+([^{]+)/gi)).map((m) =>
    `@${m[1].toLowerCase()} ${m[2].trim()}`,
  );

  // Parse simple selector { decls } blocks
  const blockRegex = /([^{}@]*)\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(cleaned)) !== null) {
    const selector = match[1].trim();
    const body = match[2];
    const blockLine = cleaned.slice(0, match.index).split('\n').length;

    if (!selector) {
      errors.push({
        title: 'CSS Selector Error',
        message: `Line ${blockLine} — Rule block is missing a selector before '{'.`,
        line: blockLine,
        hint: 'Specify a valid CSS selector such as .card, header, or #hero.',
      });
      continue;
    }

    const parsedProps: { prop: string; value: string; line: number }[] = [];
    const lines = body.split('\n');
    let declText = '';
    lines.forEach((rawLine) => {
      const trimmed = rawLine.trim();
      if (!trimmed) return;
      // Check missing semicolon when another property follows on next line
      declText += trimmed + ' ';
    });

    const parts = declText.split(';').map((s) => s.trim()).filter(Boolean);
    for (const part of parts) {
      const colonIdx = part.indexOf(':');
      if (colonIdx === -1) {
        errors.push({
          title: 'CSS Syntax Error (Missing Colon)',
          message: `In selector "${selector}" — declaration "${part}" is missing a ':' separator.`,
          line: blockLine,
          hint: 'Write CSS declarations in property: value; format.',
        });
        continue;
      }
      const prop = part.slice(0, colonIdx).trim().toLowerCase();
      const value = part.slice(colonIdx + 1).trim();

      // Detect missing semicolon merged two props into one value
      if (value.includes(':')) {
        errors.push({
          title: 'CSS Syntax Error (Missing Semicolon)',
          message: `In selector "${selector}" — missing ';' after "${prop}" declaration.`,
          line: blockLine,
          hint: 'Terminate every CSS property declaration with a semicolon (;).',
        });
        continue;
      }

      if (!KNOWN_CSS_PROPS.has(prop)) {
        errors.push({
          title: 'CSS Invalid Property Name',
          message: `In selector "${selector}" — unknown CSS property "${prop}".`,
          line: blockLine,
          hint: `Check spelling of "${prop}" (for example: color, background-color, display, justify-content, grid-template-columns).`,
        });
        continue;
      }

      if (!value) {
        errors.push({
          title: 'CSS Invalid Property Value',
          message: `In selector "${selector}" — property "${prop}" has an empty value.`,
          line: blockLine,
          hint: `Provide a valid CSS value for "${prop}".`,
        });
        continue;
      }

      if (prop === 'display' && !VALID_DISPLAY.has(value.toLowerCase())) {
        errors.push({
          title: 'CSS Invalid Display Value',
          message: `In selector "${selector}" — "${value}" is not a valid display value (did you mean flex or grid?).`,
          line: blockLine,
          hint: 'Use display: flex, display: grid, display: block, or display: inline-block.',
        });
      }

      if (prop === 'justify-content' && !VALID_JUSTIFY.has(value.toLowerCase())) {
        errors.push({
          title: 'CSS Invalid Flexbox Value',
          message: `In selector "${selector}" — "${value}" is not valid for justify-content.`,
          line: blockLine,
          hint: 'Use center, space-between, space-around, flex-start, or flex-end.',
        });
      }

      parsedProps.push({ prop, value, line: blockLine });
    }

    rules.push({ selector, props: parsedProps, line: blockLine });
  }

  const previewHtml = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      * { box-sizing: border-box; }
      body { font-family: system-ui, sans-serif; background: #111713; color: #EAE4D3; padding: 16px; margin: 0; }
      ${sourceCode}
    </style>
  </head>
  <body>${starterHtmlTemplate}</body>
</html>`;

  if (errors.length > 0) {
    const first = errors[0];
    return {
      language: 'css',
      passed: false,
      errorCategory: 'style',
      errorTitle: first.title,
      errorMessage: first.message,
      specificHint: first.hint,
      line: first.line,
      stdout: '',
      previewHtml,
      testResults: [
        {
          id: 'css-syntax',
          label: 'CSS Stylesheet Syntax & Property Check',
          inputDescription: 'CSS parser validation',
          expectedOutput: 'Valid selectors, properties, and values',
          actualOutput: first.message,
          passed: false,
        },
      ],
      executionTimeMs: Math.round(performance.now() - start),
      stepsExecuted: rules.length,
    };
  }

  const testResults: TestCaseResult[] = testCases.map((tc) => {
    const a = tc.assertion;
    if (!a) {
      return {
        id: tc.id,
        label: tc.label,
        inputDescription: tc.inputDescription,
        expectedOutput: tc.expectedOutput,
        actualOutput: 'Stylesheet validated',
        passed: true,
      };
    }

    let ok = false;
    let actual = '';

    if (a.kind === 'hasSelectorProp' && a.selector && a.prop) {
      const matchingRules = rules.filter((r) =>
        r.selector.toLowerCase().includes(a.selector!.toLowerCase()),
      );
      const propMatch = matchingRules
        .flatMap((r) => r.props)
        .find(
          (p) =>
            p.prop === a.prop!.toLowerCase() &&
            (!a.valueIncludes ||
              p.value.toLowerCase().includes(a.valueIncludes.toLowerCase())),
        );
      ok = Boolean(propMatch);
      actual = propMatch
        ? `${a.selector} { ${propMatch.prop}: ${propMatch.value}; }`
        : `Missing ${a.prop}${a.valueIncludes ? `: ${a.valueIncludes}` : ''} on selector ${a.selector}`;
    } else if (a.kind === 'hasAtRule' && a.atRule) {
      ok = atRules.some((r) => r.includes(a.atRule!.toLowerCase()));
      actual = ok ? `Found ${a.atRule} rule` : `Missing ${a.atRule} rule`;
    }

    return {
      id: tc.id,
      label: tc.label,
      inputDescription: tc.inputDescription,
      expectedOutput: tc.expectedOutput,
      actualOutput: actual,
      passed: ok,
    };
  });

  const allPassed = testResults.every((r) => r.passed);
  const failed = testResults.find((r) => !r.passed);

  return {
    language: 'css',
    passed: allPassed,
    errorCategory: allPassed ? 'none' : 'style',
    errorTitle: allPassed ? 'CSS Styles Validated' : 'CSS Layout / Selector Check Failed',
    errorMessage: allPassed
      ? 'Stylesheet parsed cleanly and satisfies every layout and visual requirement.'
      : failed?.actualOutput || 'Adjust your CSS selector or layout properties.',
    specificHint: allPassed ? undefined : failed?.expectedOutput,
    stdout: `Validated ${rules.length} CSS rule block(s) cleanly.`,
    previewHtml,
    testResults,
    executionTimeMs: Math.round(performance.now() - start),
    stepsExecuted: rules.length,
  };
}
