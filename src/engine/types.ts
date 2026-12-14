export type LanguageId = 'java' | 'javascript' | 'python' | 'html' | 'css';

export type LanguageCounts = Record<LanguageId, number>;

export type ErrorCategory = 'none' | 'syntax' | 'runtime' | 'logical' | 'markup' | 'style';

export interface DomCssAssertion {
  kind:
    | 'hasTag'
    | 'hasAttr'
    | 'hasNested'
    | 'hasSelectorProp'
    | 'hasAtRule'
    | 'forbidsText';
  selector?: string;
  tag?: string;
  parentTag?: string;
  attr?: string;
  prop?: string;
  valueIncludes?: string;
  atRule?: string;
  forbidden?: string;
  description?: string;
}

export interface TestCase {
  id: string;
  label: string;
  inputDescription: string;
  harnessCall?: string;
  expectedOutput: string;
  assertion?: DomCssAssertion;
}

export interface TestCaseResult {
  id: string;
  label: string;
  inputDescription: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  runtimeError?: string;
}

export interface ExecutionResult {
  language: LanguageId;
  passed: boolean;
  errorCategory: ErrorCategory;
  errorTitle: string;
  errorMessage: string;
  specificHint?: string;
  line?: number;
  column?: number;
  stdout: string;
  previewHtml?: string;
  testResults: TestCaseResult[];
  executionTimeMs: number;
  stepsExecuted: number;
}
