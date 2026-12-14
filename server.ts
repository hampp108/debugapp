import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { executeJavaProgram } from './src/engine/javaRunner.ts';
import { executeJavaScriptServer, executePythonServer } from './src/engine/serverRunners.ts';
import { validateHtmlProgram } from './src/engine/htmlValidator.ts';
import { validateCssProgram } from './src/engine/cssValidator.ts';
import { LanguageId, TestCase } from './src/engine/types.ts';

const PORT = 3000;

function sanitizeTestCases(rawCases: unknown): TestCase[] {
  if (!Array.isArray(rawCases)) return [];
  return rawCases.slice(0, 12).map((tc, idx) => ({
    id: typeof tc?.id === 'string' ? tc.id : `tc-${idx + 1}`,
    label: typeof tc?.label === 'string' ? tc.label : `Check ${idx + 1}`,
    inputDescription:
      typeof tc?.inputDescription === 'string' ? tc.inputDescription : 'Standard input',
    harnessCall: typeof tc?.harnessCall === 'string' ? tc.harnessCall : undefined,
    expectedOutput: typeof tc?.expectedOutput === 'string' ? tc.expectedOutput : '',
    assertion: tc?.assertion && typeof tc.assertion === 'object' ? tc.assertion : undefined,
  }));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '120kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', languages: ['java', 'javascript', 'python', 'html', 'css'] });
  });

  app.post('/api/execute', async (req, res) => {
    try {
      const { language, code, testCases, starterHtmlTemplate } = req.body as {
        language?: unknown;
        code?: unknown;
        testCases?: unknown;
        starterHtmlTemplate?: unknown;
      };

      const validLanguages: LanguageId[] = ['java', 'javascript', 'python', 'html', 'css'];
      if (typeof language !== 'string' || !validLanguages.includes(language as LanguageId)) {
        res.status(400).json({ error: 'Unsupported language.' });
        return;
      }

      if (typeof code !== 'string' || code.length === 0 || code.length > 20000) {
        res.status(400).json({ error: 'Valid source code (1..20000 chars) is required.' });
        return;
      }

      const cases = sanitizeTestCases(testCases);

      if (language === 'java') {
        res.json(executeJavaProgram(code, cases));
        return;
      }
      if (language === 'javascript') {
        res.json(executeJavaScriptServer(code, cases));
        return;
      }
      if (language === 'python') {
        const result = await executePythonServer(code, cases);
        res.json(result);
        return;
      }
      if (language === 'html') {
        res.json(validateHtmlProgram(code, cases));
        return;
      }
      if (language === 'css') {
        const htmlTpl =
          typeof starterHtmlTemplate === 'string'
            ? starterHtmlTemplate
            : '<div class="card"><h2>Codeverse Relic</h2><p>Preview</p></div>';
        res.json(validateCssProgram(code, htmlTpl, cases));
        return;
      }
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Execution engine error',
      });
    }
  });

  app.post('/api/execute-java', (req, res) => {
    try {
      const { code, testCases } = req.body as { code?: unknown; testCases?: unknown };
      if (typeof code !== 'string' || code.length === 0 || code.length > 20000) {
        res.status(400).json({ error: 'Valid Java source code is required.' });
        return;
      }
      res.json(executeJavaProgram(code, sanitizeTestCases(testCases)));
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Java execution error',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Debug Quest multi-language server listening on http://localhost:${PORT}`);
  });
}

startServer();
