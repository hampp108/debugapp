import { ExecutionResult, TestCase, TestCaseResult } from './types';

interface HtmlNode {
  tag: string;
  attrs: Record<string, string>;
  line: number;
  children: HtmlNode[];
}

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

function parseAttrs(attrString: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(attrString)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[key] = val;
  }
  return attrs;
}

export function validateHtmlProgram(
  sourceCode: string,
  testCases: TestCase[],
): ExecutionResult {
  const start = performance.now();
  const root: HtmlNode = { tag: 'root', attrs: {}, line: 0, children: [] };
  const stack: HtmlNode[] = [root];
  const allNodes: HtmlNode[] = [];
  const structuralErrors: { title: string; message: string; line: number; hint: string }[] = [];

  const tagRegex = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(sourceCode)) !== null) {
    const full = match[0];
    if (full.startsWith('<!--')) continue;
    const rawTag = match[1];
    if (!rawTag) continue;
    const tag = rawTag.toLowerCase();
    const attrPart = match[2] || '';
    const isClosing = full.startsWith('</');
    const isSelfClosing = full.endsWith('/>') || VOID_TAGS.has(tag);
    const line = sourceCode.slice(0, match.index).split('\n').length;

    if (isClosing) {
      if (VOID_TAGS.has(tag)) continue;
      const top = stack[stack.length - 1];
      if (top.tag === 'root') {
        structuralErrors.push({
          title: 'HTML Closing Tag Without Opener',
          message: `Line ${line} — Unexpected closing </${tag}> tag with no matching <${tag}>.`,
          line,
          hint: `Remove the stray </${tag}> or add the opening <${tag}> tag.`,
        });
      } else if (top.tag !== tag) {
        structuralErrors.push({
          title: 'HTML Invalid Nesting / Unclosed Tag',
          message: `Line ${line} — Expected </${top.tag}> (opened on line ${top.line}), but found </${tag}>.`,
          line,
          hint: `Close inner elements before outer elements: close </${top.tag}> before </${tag}>.`,
        });
        // Pop until match if present
        const idx = stack.map((n) => n.tag).lastIndexOf(tag);
        if (idx > 0) stack.splice(idx);
      } else {
        stack.pop();
      }
    } else {
      const attrs = parseAttrs(attrPart);
      const node: HtmlNode = { tag, attrs, line, children: [] };
      const parent = stack[stack.length - 1];

      // Invalid nesting checks
      if (tag === 'button' && stack.some((n) => n.tag === 'button' || n.tag === 'a')) {
        structuralErrors.push({
          title: 'HTML Invalid Interactive Nesting',
          message: `Line ${line} — <button> cannot be nested inside another <button> or <a> element.`,
          line,
          hint: 'Keep interactive controls (<button>, <a>) separate rather than nested.',
        });
      }
      if (tag === 'li' && parent.tag !== 'ul' && parent.tag !== 'ol') {
        structuralErrors.push({
          title: 'HTML Invalid List Nesting',
          message: `Line ${line} — <li> must be placed directly inside a <ul> or <ol> list.`,
          line,
          hint: 'Wrap <li> items inside <ul>...</ul> or <ol>...</ol>.',
        });
      }
      if (tag === 'img' && (!('alt' in attrs) || attrs.alt.trim() === '')) {
        structuralErrors.push({
          title: 'HTML Missing Required Attribute (alt)',
          message: `Line ${line} — <img> element is missing a descriptive alt attribute for accessibility.`,
          line,
          hint: 'Add alt="descriptive text" inside the <img> tag.',
        });
      }
      if (tag === 'a' && !('href' in attrs)) {
        structuralErrors.push({
          title: 'HTML Missing Required Attribute (href)',
          message: `Line ${line} — <a> anchor element is missing an href attribute.`,
          line,
          hint: 'Provide a destination URL via href="..." on the <a> tag.',
        });
      }

      parent.children.push(node);
      allNodes.push(node);
      if (!isSelfClosing) {
        stack.push(node);
      }
    }
  }

  while (stack.length > 1) {
    const unclosed = stack.pop()!;
    structuralErrors.push({
      title: 'HTML Missing Closing Tag',
      message: `Line ${unclosed.line} — <${unclosed.tag}> was opened but never closed with </${unclosed.tag}>.`,
      line: unclosed.line,
      hint: `Add </${unclosed.tag}> at the end of the <${unclosed.tag}> block.`,
    });
  }

  const previewHtml = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      body { font-family: system-ui, sans-serif; background: #131814; color: #EAE4D3; padding: 18px; margin: 0; line-height: 1.5; }
      header, nav, main, article, section, footer, form { border: 1px solid #2d3a2f; border-radius: 8px; padding: 12px; margin-bottom: 10px; background: #182019; }
      h1, h2, h3 { margin: 0 0 8px; color: #9FE870; }
      a { color: #E5A93C; }
      label { display: block; margin-bottom: 6px; font-size: 13px; color: #E5A93C; }
      input, button { padding: 8px 12px; border-radius: 6px; border: 1px solid #39483b; background: #0f1410; color: #EAE4D3; }
      button { background: #9FE870; color: #0b0f0d; font-weight: 600; cursor: pointer; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #2e3b30; padding: 8px; text-align: left; }
      th { color: #9FE870; background: #141c15; }
    </style>
  </head>
  <body>${sourceCode}</body>
</html>`;

  if (structuralErrors.length > 0) {
    const first = structuralErrors[0];
    return {
      language: 'html',
      passed: false,
      errorCategory: 'markup',
      errorTitle: first.title,
      errorMessage: first.message,
      specificHint: first.hint,
      line: first.line,
      stdout: '',
      previewHtml,
      testResults: [
        {
          id: 'html-struct',
          label: 'HTML Structure & Nesting Validation',
          inputDescription: 'Markup parser inspection',
          expectedOutput: 'Valid balanced tags & required attributes',
          actualOutput: first.message,
          passed: false,
        },
      ],
      executionTimeMs: Math.round(performance.now() - start),
      stepsExecuted: allNodes.length,
    };
  }

  const hasDescendant = (parent: HtmlNode, targetTag: string): boolean => {
    for (const c of parent.children) {
      if (c.tag === targetTag || hasDescendant(c, targetTag)) return true;
    }
    return false;
  };

  const testResults: TestCaseResult[] = testCases.map((tc) => {
    const a = tc.assertion;
    if (!a) {
      return {
        id: tc.id,
        label: tc.label,
        inputDescription: tc.inputDescription,
        expectedOutput: tc.expectedOutput,
        actualOutput: 'Markup validated',
        passed: true,
      };
    }

    let ok = false;
    let actual = '';

    if (a.kind === 'hasTag' && a.tag) {
      const found = allNodes.filter((n) => n.tag === a.tag!.toLowerCase());
      ok = found.length > 0;
      actual = ok ? `Found <${a.tag}> (${found.length})` : `Missing <${a.tag}> element`;
    } else if (a.kind === 'hasAttr' && a.tag && a.attr) {
      const found = allNodes.filter(
        (n) =>
          n.tag === a.tag!.toLowerCase() &&
          a.attr!.toLowerCase() in n.attrs &&
          (!a.valueIncludes || n.attrs[a.attr!.toLowerCase()].includes(a.valueIncludes)),
      );
      ok = found.length > 0;
      actual = ok
        ? `Found <${a.tag} ${a.attr}="...">`
        : `Missing <${a.tag}> with attribute ${a.attr}${a.valueIncludes ? `="${a.valueIncludes}"` : ''}`;
    } else if (a.kind === 'hasNested' && a.parentTag && a.tag) {
      const parents = allNodes.filter((n) => n.tag === a.parentTag!.toLowerCase());
      ok = parents.some((p) => hasDescendant(p, a.tag!.toLowerCase()));
      actual = ok
        ? `<${a.tag}> properly nested inside <${a.parentTag}>`
        : `Expected <${a.tag}> inside <${a.parentTag}>`;
    } else if (a.kind === 'forbidsText' && a.forbidden) {
      ok = !sourceCode.toLowerCase().includes(a.forbidden.toLowerCase());
      actual = ok ? 'Clean semantic markup' : `Found discouraged pattern: ${a.forbidden}`;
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
    language: 'html',
    passed: allPassed,
    errorCategory: allPassed ? 'none' : 'markup',
    errorTitle: allPassed ? 'HTML Structure Validated' : 'HTML Semantic / Attribute Check Failed',
    errorMessage: allPassed
      ? 'Markup is well-formed, accessible, and matches all semantic checks.'
      : failed?.actualOutput || 'Check required HTML tags and attributes.',
    specificHint: allPassed ? undefined : failed?.expectedOutput,
    stdout: `Parsed ${allNodes.length} HTML elements cleanly.`,
    previewHtml,
    testResults,
    executionTimeMs: Math.round(performance.now() - start),
    stepsExecuted: allNodes.length,
  };
}
