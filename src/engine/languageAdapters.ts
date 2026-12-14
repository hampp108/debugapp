import { LanguageId } from './types';

export interface LanguageAdapterConfig {
  id: LanguageId;
  name: string;
  realmTitle: string;
  monacoLanguage: 'java' | 'javascript' | 'python' | 'html' | 'css';
  fileName: string;
  executionMode: 'compiled-vm' | 'js-vm' | 'python-runtime' | 'html-preview' | 'css-preview';
  runLabel: string;
  difficulty: 'Beginner' | 'Apprentice' | 'Intermediate';
  tagline: string;
  symbolText: string;
  imageUrl: string;
  learningTopics: string[];
  errorTaxonomy: string[];
}

export const LANGUAGE_ADAPTERS: Record<LanguageId, LanguageAdapterConfig> = {
  java: {
    id: 'java',
    name: 'Java',
    realmTitle: 'The Fortress of Objects',
    monacoLanguage: 'java',
    fileName: 'Solution.java',
    executionMode: 'compiled-vm',
    runLabel: 'Compile & Run Java',
    difficulty: 'Intermediate',
    tagline: 'Master strict types, loops, arrays, methods, and recursion inside ancient stone citadels.',
    symbolText: 'class { }',
    imageUrl: '/src/assets/images/portal_java_fortress_1796922341031.jpg',
    learningTopics: [
      'Variables & Data Types',
      'Operators & Expressions',
      'Conditions & Branching',
      'Loops & Bounds',
      'Arrays & Indexing',
      'Methods & Parameters',
      'OOP Foundations',
      'Exceptions & Recursion',
    ],
    errorTaxonomy: [
      'Missing semicolon (;)',
      'Type mismatch',
      'Undefined variable',
      'ArrayIndexOutOfBoundsException',
      'NullPointerException',
      'ArithmeticException (/ by zero)',
    ],
  },
  javascript: {
    id: 'javascript',
    name: 'JavaScript',
    realmTitle: 'The Realm of Interactivity',
    monacoLanguage: 'javascript',
    fileName: 'quest.js',
    executionMode: 'js-vm',
    runLabel: 'Execute JavaScript',
    difficulty: 'Apprentice',
    tagline: 'Harness dynamic functions, arrays, objects, and DOM events across living forest observatories.',
    symbolText: '() => { }',
    imageUrl: '/src/assets/images/portal_js_realm_1796922343372.jpg',
    learningTopics: [
      'Variables (let / const)',
      'Data Types & Coercion',
      'Functions & Arrow Syntax',
      'Conditions & Strict Equality',
      'Loops & Iteration',
      'Arrays & Higher-Order Methods',
      'Objects & Properties',
      'DOM & Events',
    ],
    errorTaxonomy: [
      'SyntaxError',
      'ReferenceError',
      'TypeError',
      'Undefined values',
      'Incorrect == vs === comparisons',
      'Array method mistakes',
    ],
  },
  python: {
    id: 'python',
    name: 'Python',
    realmTitle: "The Serpent's Domain",
    monacoLanguage: 'python',
    fileName: 'quest.py',
    executionMode: 'python-runtime',
    runLabel: 'Run Python 3',
    difficulty: 'Beginner',
    tagline: 'Tame indentation, lists, dictionaries, and clean recursive logic in the emerald temple.',
    symbolText: 'def f():',
    imageUrl: '/src/assets/images/portal_python_domain_1796922343457.jpg',
    learningTopics: [
      'Variables & Indentation',
      'Data Types & Strings',
      'Conditions & Truthiness',
      'Loops & range()',
      'Functions & Return Values',
      'Lists & Slicing',
      'Dictionaries & Keys',
      'Exceptions & Recursion',
    ],
    errorTaxonomy: [
      'SyntaxError',
      'IndentationError',
      'NameError',
      'TypeError',
      'IndexError',
      'KeyError',
      'ZeroDivisionError',
    ],
  },
  html: {
    id: 'html',
    name: 'HTML',
    realmTitle: 'The Architecture Kingdom',
    monacoLanguage: 'html',
    fileName: 'structure.html',
    executionMode: 'html-preview',
    runLabel: 'Validate & Preview HTML',
    difficulty: 'Beginner',
    tagline: 'Forge semantic landmarks, accessible forms, and balanced DOM blueprints for living web worlds.',
    symbolText: '<main />',
    imageUrl: '/src/assets/images/portal_html_kingdom_1796922342950.jpg',
    learningTopics: [
      'Elements & Closing Tags',
      'Attributes (alt, href, type)',
      'Heading Hierarchy',
      'Semantic Landmarks',
      'Accessible Forms & Labels',
      'Tables (thead, th, td)',
      'Accessibility & Nesting',
    ],
    errorTaxonomy: [
      'Missing closing tags',
      'Invalid nesting',
      'Missing required attributes',
      'Incorrect semantic structure',
    ],
  },
  css: {
    id: 'css',
    name: 'CSS',
    realmTitle: 'The Styling Dimension',
    monacoLanguage: 'css',
    fileName: 'styles.css',
    executionMode: 'css-preview',
    runLabel: 'Apply & Check CSS',
    difficulty: 'Apprentice',
    tagline: 'Shape spacing, typography, Flexbox, Grid, positioning, and keyframe motion in the prism ruins.',
    symbolText: '.card { }',
    imageUrl: '/src/assets/images/portal_css_dimension_1796922344423.jpg',
    learningTopics: [
      'Selectors & Specificity',
      'Colors & Typography',
      'Box Model (padding, border, margin)',
      'Positioning (relative / absolute)',
      'Flexbox Alignment',
      'CSS Grid Layouts',
      'Responsive @media Queries',
      'Keyframe Animations',
    ],
    errorTaxonomy: [
      'Invalid property names',
      'Invalid property values',
      'Incorrect selectors',
      'Specificity conflicts',
      'Flexbox & Grid layout errors',
    ],
  },
};

export const LANGUAGE_LIST: LanguageAdapterConfig[] = [
  LANGUAGE_ADAPTERS.java,
  LANGUAGE_ADAPTERS.javascript,
  LANGUAGE_ADAPTERS.python,
  LANGUAGE_ADAPTERS.html,
  LANGUAGE_ADAPTERS.css,
];
