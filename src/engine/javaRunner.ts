import { ErrorCategory, ExecutionResult, TestCase, TestCaseResult } from './types';
export type { ErrorCategory, TestCase, TestCaseResult };
export type JavaExecutionResult = ExecutionResult;

type TokenType =
  | 'KEYWORD'
  | 'IDENT'
  | 'NUMBER'
  | 'STRING'
  | 'CHAR'
  | 'OP'
  | 'PUNC'
  | 'EOF';

interface Token {
  type: TokenType;
  value: string;
  line: number;
  col: number;
}

class JavaSyntaxError extends Error {
  line: number;
  col: number;
  constructor(message: string, line: number, col: number) {
    super(message);
    this.name = 'JavaSyntaxError';
    this.line = line;
    this.col = col;
  }
}

class JavaRuntimeError extends Error {
  errorType: string;
  line: number;
  constructor(errorType: string, message: string, line: number) {
    super(message);
    this.name = errorType;
    this.errorType = errorType;
    this.line = line;
  }
}

const KEYWORDS = new Set([
  'public',
  'private',
  'protected',
  'static',
  'class',
  'void',
  'int',
  'double',
  'float',
  'boolean',
  'String',
  'char',
  'if',
  'else',
  'for',
  'while',
  'return',
  'break',
  'continue',
  'new',
  'true',
  'false',
  'null',
]);

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let line = 1;
  let col = 1;

  const advance = (count = 1) => {
    for (let k = 0; k < count; k++) {
      if (source[i] === '\n') {
        line++;
        col = 1;
      } else {
        col++;
      }
      i++;
    }
  };

  while (i < source.length) {
    const ch = source[i];
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
      advance();
      continue;
    }

    // Line comment
    if (ch === '/' && source[i + 1] === '/') {
      while (i < source.length && source[i] !== '\n') advance();
      continue;
    }

    // Block comment
    if (ch === '/' && source[i + 1] === '*') {
      const startLine = line;
      const startCol = col;
      advance(2);
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) {
        advance();
      }
      if (i >= source.length) {
        throw new JavaSyntaxError('unclosed comment', startLine, startCol);
      }
      advance(2);
      continue;
    }

    // String literal
    if (ch === '"') {
      const startLine = line;
      const startCol = col;
      advance();
      let str = '';
      let closed = false;
      while (i < source.length) {
        const c = source[i];
        if (c === '\n') {
          throw new JavaSyntaxError('unclosed string literal', startLine, startCol);
        }
        if (c === '\\') {
          advance();
          if (i >= source.length) {
            throw new JavaSyntaxError('unclosed string literal', startLine, startCol);
          }
          const esc = source[i];
          if (esc === 'n') str += '\n';
          else if (esc === 't') str += '\t';
          else if (esc === '"') str += '"';
          else if (esc === '\\') str += '\\';
          else str += esc;
          advance();
          continue;
        }
        if (c === '"') {
          closed = true;
          advance();
          break;
        }
        str += c;
        advance();
      }
      if (!closed) {
        throw new JavaSyntaxError('unclosed string literal', startLine, startCol);
      }
      tokens.push({ type: 'STRING', value: str, line: startLine, col: startCol });
      continue;
    }

    // Char literal
    if (ch === "'") {
      const startLine = line;
      const startCol = col;
      advance();
      if (i >= source.length || source[i] === '\n') {
        throw new JavaSyntaxError('unclosed character literal', startLine, startCol);
      }
      let c = source[i];
      if (c === '\\') {
        advance();
        c = source[i] || '';
      }
      advance();
      if (source[i] !== "'") {
        throw new JavaSyntaxError('unclosed character literal', startLine, startCol);
      }
      advance();
      tokens.push({ type: 'CHAR', value: c, line: startLine, col: startCol });
      continue;
    }

    // Number
    if (/[0-9]/.test(ch)) {
      const startLine = line;
      const startCol = col;
      let num = '';
      let hasDot = false;
      while (i < source.length && (/[0-9]/.test(source[i]) || (source[i] === '.' && !hasDot && /[0-9]/.test(source[i + 1] || '')))) {
        if (source[i] === '.') hasDot = true;
        num += source[i];
        advance();
      }
      tokens.push({ type: 'NUMBER', value: num, line: startLine, col: startCol });
      continue;
    }

    // Identifier / Keyword
    if (/[a-zA-Z_$]/.test(ch)) {
      const startLine = line;
      const startCol = col;
      let id = '';
      while (i < source.length && /[a-zA-Z0-9_$]/.test(source[i])) {
        id += source[i];
        advance();
      }
      tokens.push({
        type: KEYWORDS.has(id) ? 'KEYWORD' : 'IDENT',
        value: id,
        line: startLine,
        col: startCol,
      });
      continue;
    }

    // Multi-char operators
    const two = source.slice(i, i + 2);
    if (['==', '!=', '<=', '>=', '&&', '||', '++', '--', '+=', '-=', '*=', '/='].includes(two)) {
      tokens.push({ type: 'OP', value: two, line, col });
      advance(2);
      continue;
    }

    // Single-char operators
    if ('+-*/%<>=!'.includes(ch)) {
      tokens.push({ type: 'OP', value: ch, line, col });
      advance();
      continue;
    }

    // Punctuation
    if ('{}()[];,.'.includes(ch)) {
      tokens.push({ type: 'PUNC', value: ch, line, col });
      advance();
      continue;
    }

    throw new JavaSyntaxError(`illegal character '${ch}'`, line, col);
  }

  tokens.push({ type: 'EOF', value: '', line, col });
  return tokens;
}

// AST Definitions
interface TypeSpec {
  base: string;
  isArray: boolean;
}

interface ParamDecl {
  type: TypeSpec;
  name: string;
  line: number;
}

interface MethodDecl {
  name: string;
  returnType: TypeSpec;
  params: ParamDecl[];
  body: BlockStmt;
  line: number;
}

interface ClassDecl {
  name: string;
  methods: MethodDecl[];
  line: number;
}

type Stmt =
  | BlockStmt
  | VarDeclStmt
  | IfStmt
  | WhileStmt
  | ForStmt
  | ReturnStmt
  | BreakStmt
  | ContinueStmt
  | ExprStmt;

interface BlockStmt {
  kind: 'block';
  stmts: Stmt[];
  line: number;
}

interface VarDeclStmt {
  kind: 'var';
  varType: TypeSpec;
  name: string;
  init: Expr | null;
  line: number;
}

interface IfStmt {
  kind: 'if';
  cond: Expr;
  thenBranch: Stmt;
  elseBranch: Stmt | null;
  line: number;
}

interface WhileStmt {
  kind: 'while';
  cond: Expr;
  body: Stmt;
  line: number;
}

interface ForStmt {
  kind: 'for';
  init: Stmt | null;
  cond: Expr | null;
  update: Expr | null;
  body: Stmt;
  line: number;
}

interface ReturnStmt {
  kind: 'return';
  value: Expr | null;
  line: number;
}

interface BreakStmt {
  kind: 'break';
  line: number;
}

interface ContinueStmt {
  kind: 'continue';
  line: number;
}

interface ExprStmt {
  kind: 'expr';
  expr: Expr;
  line: number;
}

type Expr =
  | { kind: 'literal'; value: unknown; dataType: string; line: number }
  | { kind: 'ident'; name: string; line: number }
  | { kind: 'unary'; op: string; expr: Expr; line: number }
  | { kind: 'postfix'; op: string; target: Expr; line: number }
  | { kind: 'binary'; op: string; left: Expr; right: Expr; line: number }
  | { kind: 'assign'; op: string; target: Expr; value: Expr; line: number }
  | { kind: 'member'; object: Expr; prop: string; line: number }
  | { kind: 'index'; array: Expr; index: Expr; line: number }
  | { kind: 'call'; callee: Expr; args: Expr[]; line: number }
  | { kind: 'newArray'; baseType: string; size?: Expr; elements?: Expr[]; line: number }
  | { kind: 'arrayLiteral'; elements: Expr[]; line: number };

class Parser {
  private tokens: Token[];
  private pos = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(offset = 0): Token {
    return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)];
  }

  private advance(): Token {
    const t = this.peek();
    if (this.pos < this.tokens.length - 1) this.pos++;
    return t;
  }

  private check(value: string): boolean {
    return this.peek().value === value;
  }

  private match(...values: string[]): Token | null {
    if (values.includes(this.peek().value)) {
      return this.advance();
    }
    return null;
  }

  private expect(value: string, message?: string): Token {
    const t = this.peek();
    if (t.value !== value) {
      throw new JavaSyntaxError(
        message || `'${value}' expected (found '${t.value || 'end of file'}')`,
        t.line,
        t.col,
      );
    }
    return this.advance();
  }

  private isTypeStart(offset = 0): boolean {
    const t = this.peek(offset);
    return ['void', 'int', 'double', 'float', 'boolean', 'String', 'char'].includes(t.value);
  }

  private parseType(): TypeSpec {
    const t = this.peek();
    if (!this.isTypeStart()) {
      throw new JavaSyntaxError(`invalid type '${t.value}'`, t.line, t.col);
    }
    const base = this.advance().value;
    let isArray = false;
    if (this.check('[')) {
      this.advance();
      this.expect(']', "']' expected after '['");
      isArray = true;
    }
    return { base, isArray };
  }

  parseProgram(): ClassDecl[] {
    const classes: ClassDecl[] = [];
    while (this.peek().type !== 'EOF') {
      classes.push(this.parseClass());
    }
    if (classes.length === 0) {
      throw new JavaSyntaxError('no class declaration found', 1, 1);
    }
    return classes;
  }

  private parseClass(): ClassDecl {
    while (this.match('public', 'private', 'protected')) {
      // skip visibility modifiers
    }
    const classTok = this.expect('class', "expected 'class' declaration");
    const nameTok = this.peek();
    if (nameTok.type !== 'IDENT') {
      throw new JavaSyntaxError('class identifier expected', nameTok.line, nameTok.col);
    }
    this.advance();
    this.expect('{', "'{' expected after class name");

    const methods: MethodDecl[] = [];
    while (!this.check('}') && this.peek().type !== 'EOF') {
      methods.push(this.parseMethod());
    }
    this.expect('}', "'}' expected to close class body");
    return { name: nameTok.value, methods, line: classTok.line };
  }

  private parseMethod(): MethodDecl {
    const startTok = this.peek();
    while (this.match('public', 'private', 'protected', 'static')) {
      // skip modifiers
    }
    const returnType = this.parseType();
    const nameTok = this.peek();
    if (nameTok.type !== 'IDENT') {
      throw new JavaSyntaxError('method name expected', nameTok.line, nameTok.col);
    }
    this.advance();
    this.expect('(', "'(' expected after method name");
    const params: ParamDecl[] = [];
    if (!this.check(')')) {
      do {
        const pType = this.parseType();
        const pName = this.peek();
        if (pName.type !== 'IDENT') {
          throw new JavaSyntaxError('parameter name expected', pName.line, pName.col);
        }
        this.advance();
        params.push({ type: pType, name: pName.value, line: pName.line });
      } while (this.match(','));
    }
    this.expect(')', "')' expected after method parameters");
    const body = this.parseBlock();
    return {
      name: nameTok.value,
      returnType,
      params,
      body,
      line: startTok.line,
    };
  }

  private parseBlock(): BlockStmt {
    const open = this.expect('{', "'{' expected");
    const stmts: Stmt[] = [];
    while (!this.check('}') && this.peek().type !== 'EOF') {
      stmts.push(this.parseStatement());
    }
    this.expect('}', "'}' expected (reached end of file while parsing)");
    return { kind: 'block', stmts, line: open.line };
  }

  private parseStatement(): Stmt {
    const t = this.peek();
    if (t.value === '{') return this.parseBlock();
    if (t.value === 'if') return this.parseIf();
    if (t.value === 'while') return this.parseWhile();
    if (t.value === 'for') return this.parseFor();
    if (t.value === 'return') return this.parseReturn();
    if (t.value === 'break') {
      this.advance();
      this.expect(';', "';' expected after break");
      return { kind: 'break', line: t.line };
    }
    if (t.value === 'continue') {
      this.advance();
      this.expect(';', "';' expected after continue");
      return { kind: 'continue', line: t.line };
    }
    if (this.isTypeStart()) {
      const decl = this.parseVarDecl();
      this.expect(';', "';' expected");
      return decl;
    }

    const expr = this.parseExpression();
    this.expect(';', "';' expected");
    return { kind: 'expr', expr, line: t.line };
  }

  private parseVarDecl(): VarDeclStmt {
    const start = this.peek();
    const varType = this.parseType();
    if (varType.base === 'void') {
      throw new JavaSyntaxError("variable cannot have type 'void'", start.line, start.col);
    }
    const nameTok = this.peek();
    if (nameTok.type !== 'IDENT') {
      throw new JavaSyntaxError('variable name expected', nameTok.line, nameTok.col);
    }
    this.advance();
    let init: Expr | null = null;
    if (this.match('=')) {
      if (this.check('{')) {
        init = this.parseArrayLiteral();
      } else {
        init = this.parseExpression();
      }
    }
    return { kind: 'var', varType, name: nameTok.value, init, line: start.line };
  }

  private parseArrayLiteral(): Expr {
    const open = this.expect('{');
    const elements: Expr[] = [];
    if (!this.check('}')) {
      do {
        elements.push(this.parseExpression());
      } while (this.match(','));
    }
    this.expect('}', "'}' expected in array initializer");
    return { kind: 'arrayLiteral', elements, line: open.line };
  }

  private parseIf(): IfStmt {
    const tok = this.expect('if');
    this.expect('(', "'(' expected after 'if'");
    const cond = this.parseExpression();
    this.expect(')', "')' expected after if condition");
    const thenBranch = this.parseStatement();
    let elseBranch: Stmt | null = null;
    if (this.match('else')) {
      elseBranch = this.parseStatement();
    }
    return { kind: 'if', cond, thenBranch, elseBranch, line: tok.line };
  }

  private parseWhile(): WhileStmt {
    const tok = this.expect('while');
    this.expect('(', "'(' expected after 'while'");
    const cond = this.parseExpression();
    this.expect(')', "')' expected after while condition");
    const body = this.parseStatement();
    return { kind: 'while', cond, body, line: tok.line };
  }

  private parseFor(): ForStmt {
    const tok = this.expect('for');
    this.expect('(', "'(' expected after 'for'");
    let init: Stmt | null = null;
    if (!this.check(';')) {
      if (this.isTypeStart()) {
        init = this.parseVarDecl();
      } else {
        const expr = this.parseExpression();
        init = { kind: 'expr', expr, line: expr.line };
      }
    }
    this.expect(';', "';' expected in for-loop header");

    let cond: Expr | null = null;
    if (!this.check(';')) {
      cond = this.parseExpression();
    }
    this.expect(';', "';' expected after for-loop condition");

    let update: Expr | null = null;
    if (!this.check(')')) {
      update = this.parseExpression();
    }
    this.expect(')', "')' expected after for-loop clauses");
    const body = this.parseStatement();
    return { kind: 'for', init, cond, update, body, line: tok.line };
  }

  private parseReturn(): ReturnStmt {
    const tok = this.expect('return');
    let value: Expr | null = null;
    if (!this.check(';')) {
      value = this.parseExpression();
    }
    this.expect(';', "';' expected after return statement");
    return { kind: 'return', value, line: tok.line };
  }

  private parseExpression(): Expr {
    return this.parseAssign();
  }

  private parseAssign(): Expr {
    const left = this.parseOr();
    const opTok = this.match('=', '+=', '-=', '*=', '/=');
    if (opTok) {
      const value = this.parseAssign();
      return { kind: 'assign', op: opTok.value, target: left, value, line: opTok.line };
    }
    return left;
  }

  private parseOr(): Expr {
    let expr = this.parseAnd();
    while (this.match('||')) {
      const op = this.tokens[this.pos - 1];
      const right = this.parseAnd();
      expr = { kind: 'binary', op: op.value, left: expr, right, line: op.line };
    }
    return expr;
  }

  private parseAnd(): Expr {
    let expr = this.parseEquality();
    while (this.match('&&')) {
      const op = this.tokens[this.pos - 1];
      const right = this.parseEquality();
      expr = { kind: 'binary', op: op.value, left: expr, right, line: op.line };
    }
    return expr;
  }

  private parseEquality(): Expr {
    let expr = this.parseComparison();
    while (this.match('==', '!=')) {
      const op = this.tokens[this.pos - 1];
      const right = this.parseComparison();
      expr = { kind: 'binary', op: op.value, left: expr, right, line: op.line };
    }
    return expr;
  }

  private parseComparison(): Expr {
    let expr = this.parseTerm();
    while (this.match('<', '<=', '>', '>=')) {
      const op = this.tokens[this.pos - 1];
      const right = this.parseTerm();
      expr = { kind: 'binary', op: op.value, left: expr, right, line: op.line };
    }
    return expr;
  }

  private parseTerm(): Expr {
    let expr = this.parseFactor();
    while (this.match('+', '-')) {
      const op = this.tokens[this.pos - 1];
      const right = this.parseFactor();
      expr = { kind: 'binary', op: op.value, left: expr, right, line: op.line };
    }
    return expr;
  }

  private parseFactor(): Expr {
    let expr = this.parseUnary();
    while (this.match('*', '/', '%')) {
      const op = this.tokens[this.pos - 1];
      const right = this.parseUnary();
      expr = { kind: 'binary', op: op.value, left: expr, right, line: op.line };
    }
    return expr;
  }

  private parseUnary(): Expr {
    const op = this.match('!', '-', '+', '++', '--');
    if (op) {
      const expr = this.parseUnary();
      return { kind: 'unary', op: op.value, expr, line: op.line };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): Expr {
    let expr = this.parsePrimary();
    while (true) {
      if (this.match('.')) {
        const propTok = this.peek();
        if (propTok.type !== 'IDENT' && propTok.type !== 'KEYWORD') {
          throw new JavaSyntaxError('identifier expected after "."', propTok.line, propTok.col);
        }
        this.advance();
        expr = { kind: 'member', object: expr, prop: propTok.value, line: propTok.line };
      } else if (this.match('[')) {
        const idx = this.parseExpression();
        this.expect(']', "']' expected");
        expr = { kind: 'index', array: expr, index: idx, line: idx.line };
      } else if (this.match('(')) {
        const args: Expr[] = [];
        if (!this.check(')')) {
          do {
            args.push(this.parseExpression());
          } while (this.match(','));
        }
        this.expect(')', "')' expected after arguments");
        expr = { kind: 'call', callee: expr, args, line: expr.line };
      } else if (this.match('++', '--')) {
        const op = this.tokens[this.pos - 1];
        expr = { kind: 'postfix', op: op.value, target: expr, line: op.line };
      } else {
        break;
      }
    }
    return expr;
  }

  private parsePrimary(): Expr {
    const t = this.peek();
    if (t.type === 'NUMBER') {
      this.advance();
      const isDouble = t.value.includes('.');
      return {
        kind: 'literal',
        value: isDouble ? parseFloat(t.value) : parseInt(t.value, 10),
        dataType: isDouble ? 'double' : 'int',
        line: t.line,
      };
    }
    if (t.type === 'STRING') {
      this.advance();
      return { kind: 'literal', value: t.value, dataType: 'String', line: t.line };
    }
    if (t.type === 'CHAR') {
      this.advance();
      return { kind: 'literal', value: t.value, dataType: 'char', line: t.line };
    }
    if (t.value === 'true' || t.value === 'false') {
      this.advance();
      return { kind: 'literal', value: t.value === 'true', dataType: 'boolean', line: t.line };
    }
    if (t.value === 'null') {
      this.advance();
      return { kind: 'literal', value: null, dataType: 'null', line: t.line };
    }
    if (t.value === 'new') {
      this.advance();
      const baseTok = this.peek();
      if (!['int', 'double', 'boolean', 'String', 'char'].includes(baseTok.value)) {
        throw new JavaSyntaxError(`unexpected type '${baseTok.value}' after new`, baseTok.line, baseTok.col);
      }
      this.advance();
      this.expect('[', "'[' expected after new type");
      if (this.check(']')) {
        this.advance();
        const lit = this.parseArrayLiteral();
        return {
          kind: 'newArray',
          baseType: baseTok.value,
          elements: lit.kind === 'arrayLiteral' ? lit.elements : [],
          line: t.line,
        };
      }
      const size = this.parseExpression();
      this.expect(']', "']' expected after array size");
      return { kind: 'newArray', baseType: baseTok.value, size, line: t.line };
    }
    if (t.value === '(') {
      this.advance();
      const inner = this.parseExpression();
      this.expect(')', "')' expected");
      return inner;
    }
    if (t.type === 'IDENT' || t.value === 'String') {
      this.advance();
      return { kind: 'ident', name: t.value, line: t.line };
    }
    throw new JavaSyntaxError(`illegal start of expression: '${t.value || 'EOF'}'`, t.line, t.col);
  }
}

interface VarBinding {
  type: TypeSpec;
  value: unknown;
}

class ReturnSignal {
  value: unknown;
  constructor(value: unknown) {
    this.value = value;
  }
}
class BreakSignal {}
class ContinueSignal {}

interface Env {
  vars: Map<string, VarBinding>;
  parent: Env | null;
}

class Interpreter {
  private classes: Map<string, ClassDecl> = new Map();
  public stdout = '';
  public steps = 0;
  private depth = 0;
  private readonly MAX_STEPS = 12000;
  private readonly MAX_DEPTH = 180;

  constructor(classes: ClassDecl[]) {
    for (const c of classes) {
      this.classes.set(c.name, c);
    }
  }

  private tick(line: number) {
    this.steps++;
    if (this.steps > this.MAX_STEPS) {
      throw new JavaRuntimeError(
        'InfiniteLoopError',
        `Execution halted after ${this.MAX_STEPS} operations — possible infinite loop detected.`,
        line,
      );
    }
  }

  private lookup(env: Env, name: string, line: number): VarBinding {
    let cur: Env | null = env;
    while (cur) {
      const found = cur.vars.get(name);
      if (found) return found;
      cur = cur.parent;
    }
    throw new JavaRuntimeError('SymbolNotFoundError', `cannot find symbol: variable '${name}'`, line);
  }

  private defaultFor(type: TypeSpec): unknown {
    if (type.isArray) return null;
    switch (type.base) {
      case 'int':
      case 'double':
      case 'float':
        return 0;
      case 'boolean':
        return false;
      case 'char':
        return '\0';
      default:
        return null;
    }
  }

  private coerceValue(type: TypeSpec, val: unknown, line: number): unknown {
    if (val === null) return null;
    if (type.isArray) {
      if (!Array.isArray(val)) {
        throw new JavaRuntimeError('TypeMismatchError', `incompatible types: expected ${type.base}[]`, line);
      }
      return val;
    }
    if (type.base === 'int') {
      if (typeof val !== 'number') {
        throw new JavaRuntimeError('TypeMismatchError', `incompatible types: ${typeof val} cannot be converted to int`, line);
      }
      return Math.trunc(val);
    }
    if (type.base === 'double' || type.base === 'float') {
      if (typeof val !== 'number') {
        throw new JavaRuntimeError('TypeMismatchError', `incompatible types: cannot convert to ${type.base}`, line);
      }
      return val;
    }
    if (type.base === 'boolean') {
      if (typeof val !== 'boolean') {
        throw new JavaRuntimeError('TypeMismatchError', `incompatible types: expected boolean`, line);
      }
      return val;
    }
    if (type.base === 'String') {
      if (typeof val !== 'string') {
        throw new JavaRuntimeError('TypeMismatchError', `incompatible types: expected String`, line);
      }
      return val;
    }
    return val;
  }

  private findMethod(className: string | null, methodName: string, line: number): MethodDecl {
    if (className) {
      const cls = this.classes.get(className);
      const m = cls?.methods.find((fn) => fn.name === methodName);
      if (m) return m;
    }
    for (const cls of this.classes.values()) {
      const m = cls.methods.find((fn) => fn.name === methodName);
      if (m) return m;
    }
    throw new JavaRuntimeError('MethodNotFoundError', `cannot find symbol: method ${methodName}()`, line);
  }

  runMain(): string {
    const mainMethod = this.findMethod(null, 'main', 1);
    const rootEnv: Env = { vars: new Map(), parent: null };
    if (mainMethod.params.length === 1) {
      rootEnv.vars.set(mainMethod.params[0].name, {
        type: mainMethod.params[0].type,
        value: [],
      });
    }
    this.invokeMethod(mainMethod, [], rootEnv);
    return this.stdout;
  }

  invokeMethod(method: MethodDecl, args: unknown[], _callerEnv: Env): unknown {
    this.depth++;
    if (this.depth > this.MAX_DEPTH) {
      throw new JavaRuntimeError(
        'StackOverflowError',
        `java.lang.StackOverflowError at ${method.name}() — recursion exceeded maximum stack depth (${this.MAX_DEPTH} frames).`,
        method.line,
      );
    }

    const fnEnv: Env = { vars: new Map(), parent: null };
    if (method.name !== 'main') {
      if (args.length !== method.params.length) {
        this.depth--;
        throw new JavaRuntimeError(
          'ArgumentMismatchError',
          `method ${method.name} expects ${method.params.length} argument(s), got ${args.length}`,
          method.line,
        );
      }
      method.params.forEach((p, idx) => {
        fnEnv.vars.set(p.name, {
          type: p.type,
          value: this.coerceValue(p.type, args[idx], p.line),
        });
      });
    } else if (method.params.length === 1) {
      fnEnv.vars.set(method.params[0].name, { type: method.params[0].type, value: [] });
    }

    try {
      this.execBlock(method.body, fnEnv);
    } catch (sig) {
      if (sig instanceof ReturnSignal) {
        this.depth--;
        return sig.value;
      }
      this.depth--;
      throw sig;
    }

    this.depth--;
    if (method.returnType.base !== 'void') {
      throw new JavaRuntimeError(
        'MissingReturnError',
        `missing return statement in method '${method.name}' (must return ${method.returnType.base})`,
        method.line,
      );
    }
    return undefined;
  }

  private execBlock(block: BlockStmt, parentEnv: Env) {
    const blockEnv: Env = { vars: new Map(), parent: parentEnv };
    for (const stmt of block.stmts) {
      this.execStmt(stmt, blockEnv);
    }
  }

  private execStmt(stmt: Stmt, env: Env) {
    this.tick(stmt.line);
    switch (stmt.kind) {
      case 'block':
        this.execBlock(stmt, env);
        break;
      case 'var': {
        const val = stmt.init
          ? this.coerceValue(stmt.varType, this.evalExpr(stmt.init, env), stmt.line)
          : this.defaultFor(stmt.varType);
        env.vars.set(stmt.name, { type: stmt.varType, value: val });
        break;
      }
      case 'if': {
        const cond = this.evalExpr(stmt.cond, env);
        if (typeof cond !== 'boolean') {
          throw new JavaRuntimeError('TypeMismatchError', 'if condition must evaluate to boolean', stmt.line);
        }
        if (cond) this.execStmt(stmt.thenBranch, env);
        else if (stmt.elseBranch) this.execStmt(stmt.elseBranch, env);
        break;
      }
      case 'while': {
        while (true) {
          this.tick(stmt.line);
          const cond = this.evalExpr(stmt.cond, env);
          if (typeof cond !== 'boolean') {
            throw new JavaRuntimeError('TypeMismatchError', 'while condition must evaluate to boolean', stmt.line);
          }
          if (!cond) break;
          try {
            this.execStmt(stmt.body, env);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        break;
      }
      case 'for': {
        const forEnv: Env = { vars: new Map(), parent: env };
        if (stmt.init) this.execStmt(stmt.init, forEnv);
        while (true) {
          this.tick(stmt.line);
          if (stmt.cond) {
            const cond = this.evalExpr(stmt.cond, forEnv);
            if (typeof cond !== 'boolean') {
              throw new JavaRuntimeError('TypeMismatchError', 'for condition must evaluate to boolean', stmt.line);
            }
            if (!cond) break;
          }
          try {
            this.execStmt(stmt.body, forEnv);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) {
              if (stmt.update) this.evalExpr(stmt.update, forEnv);
              continue;
            }
            throw sig;
          }
          if (stmt.update) this.evalExpr(stmt.update, forEnv);
        }
        break;
      }
      case 'return': {
        const val = stmt.value ? this.evalExpr(stmt.value, env) : undefined;
        throw new ReturnSignal(val);
      }
      case 'break':
        throw new BreakSignal();
      case 'continue':
        throw new ContinueSignal();
      case 'expr':
        this.evalExpr(stmt.expr, env);
        break;
    }
  }

  private isDoubleExpr(expr: Expr, env: Env): boolean {
    if (expr.kind === 'literal') return expr.dataType === 'double';
    if (expr.kind === 'ident') {
      let cur: Env | null = env;
      while (cur) {
        const b = cur.vars.get(expr.name);
        if (b) return b.type.base === 'double' || b.type.base === 'float';
        cur = cur.parent;
      }
      return false;
    }
    if (expr.kind === 'binary') {
      return this.isDoubleExpr(expr.left, env) || this.isDoubleExpr(expr.right, env);
    }
    if (expr.kind === 'unary') return this.isDoubleExpr(expr.expr, env);
    return false;
  }

  private evalExpr(expr: Expr, env: Env): unknown {
    this.tick(expr.line);
    switch (expr.kind) {
      case 'literal':
        return expr.value;
      case 'ident':
        return this.lookup(env, expr.name, expr.line).value;
      case 'arrayLiteral':
        return expr.elements.map((el) => this.evalExpr(el, env));
      case 'newArray': {
        if (expr.elements) {
          return expr.elements.map((el) => this.evalExpr(el, env));
        }
        const sz = this.evalExpr(expr.size!, env);
        if (typeof sz !== 'number' || sz < 0) {
          throw new JavaRuntimeError('NegativeArraySizeException', `invalid array size ${sz}`, expr.line);
        }
        const def = this.defaultFor({ base: expr.baseType, isArray: false });
        return new Array(Math.trunc(sz)).fill(def);
      }
      case 'unary': {
        if (expr.op === '++' || expr.op === '--') {
          if (expr.expr.kind !== 'ident') {
            throw new JavaRuntimeError('InvalidTargetError', 'invalid increment target', expr.line);
          }
          const binding = this.lookup(env, expr.expr.name, expr.line);
          const next = (binding.value as number) + (expr.op === '++' ? 1 : -1);
          binding.value = next;
          return next;
        }
        const val = this.evalExpr(expr.expr, env);
        if (expr.op === '!') return !val;
        if (expr.op === '-') return -(val as number);
        return +(val as number);
      }
      case 'postfix': {
        if (expr.target.kind !== 'ident') {
          throw new JavaRuntimeError('InvalidTargetError', 'invalid increment target', expr.line);
        }
        const binding = this.lookup(env, expr.target.name, expr.line);
        const prev = binding.value as number;
        binding.value = prev + (expr.op === '++' ? 1 : -1);
        return prev;
      }
      case 'assign': {
        const rhs = this.evalExpr(expr.value, env);
        if (expr.target.kind === 'ident') {
          const binding = this.lookup(env, expr.target.name, expr.line);
          let nextVal = rhs;
          if (expr.op === '+=') nextVal = (binding.value as any) + (rhs as any);
          else if (expr.op === '-=') nextVal = (binding.value as number) - (rhs as number);
          else if (expr.op === '*=') nextVal = (binding.value as number) * (rhs as number);
          else if (expr.op === '/=') {
            if (rhs === 0) throw new JavaRuntimeError('ArithmeticException', '/ by zero', expr.line);
            nextVal = (binding.value as number) / (rhs as number);
          }
          binding.value = this.coerceValue(binding.type, nextVal, expr.line);
          return binding.value;
        }
        if (expr.target.kind === 'index') {
          const arr = this.evalExpr(expr.target.array, env);
          const idx = this.evalExpr(expr.target.index, env) as number;
          if (arr === null) {
            throw new JavaRuntimeError('NullPointerException', 'cannot assign to null array', expr.line);
          }
          if (!Array.isArray(arr) || idx < 0 || idx >= arr.length) {
            throw new JavaRuntimeError(
              'ArrayIndexOutOfBoundsException',
              `Index ${idx} out of bounds for length ${Array.isArray(arr) ? arr.length : 0}`,
              expr.line,
            );
          }
          arr[idx] = rhs;
          return rhs;
        }
        throw new JavaRuntimeError('InvalidTargetError', 'invalid assignment target', expr.line);
      }
      case 'binary': {
        if (expr.op === '&&') {
          const l = this.evalExpr(expr.left, env);
          if (!l) return false;
          return Boolean(this.evalExpr(expr.right, env));
        }
        if (expr.op === '||') {
          const l = this.evalExpr(expr.left, env);
          if (l) return true;
          return Boolean(this.evalExpr(expr.right, env));
        }
        const l = this.evalExpr(expr.left, env) as any;
        const r = this.evalExpr(expr.right, env) as any;
        switch (expr.op) {
          case '+':
            return l + r;
          case '-':
            return l - r;
          case '*':
            return l * r;
          case '/': {
            if (r === 0) throw new JavaRuntimeError('ArithmeticException', '/ by zero', expr.line);
            const useDouble = this.isDoubleExpr(expr.left, env) || this.isDoubleExpr(expr.right, env);
            if (!useDouble && Number.isInteger(l) && Number.isInteger(r)) return Math.trunc(l / r);
            return l / r;
          }
          case '%':
            if (r === 0) throw new JavaRuntimeError('ArithmeticException', '/ by zero', expr.line);
            return l % r;
          case '==':
            return l === r;
          case '!=':
            return l !== r;
          case '<':
            return l < r;
          case '<=':
            return l <= r;
          case '>':
            return l > r;
          case '>=':
            return l >= r;
          default:
            return null;
        }
      }
      case 'index': {
        const arr = this.evalExpr(expr.array, env);
        const idx = this.evalExpr(expr.index, env) as number;
        if (arr === null) {
          throw new JavaRuntimeError('NullPointerException', 'cannot read array element from null reference', expr.line);
        }
        if (!Array.isArray(arr)) {
          throw new JavaRuntimeError('TypeMismatchError', 'indexed target is not an array', expr.line);
        }
        if (idx < 0 || idx >= arr.length) {
          throw new JavaRuntimeError(
            'ArrayIndexOutOfBoundsException',
            `Index ${idx} out of bounds for length ${arr.length}`,
            expr.line,
          );
        }
        return arr[idx];
      }
      case 'member': {
        const obj = this.evalExpr(expr.object, env);
        if (obj === null) {
          throw new JavaRuntimeError('NullPointerException', `Cannot read field '${expr.prop}' because reference is null`, expr.line);
        }
        if (Array.isArray(obj) && expr.prop === 'length') {
          return obj.length;
        }
        throw new JavaRuntimeError('PropertyError', `unknown field '${expr.prop}'`, expr.line);
      }
      case 'call': {
        // System.out.println / print
        if (
          expr.callee.kind === 'member' &&
          expr.callee.object.kind === 'member' &&
          expr.callee.object.object.kind === 'ident' &&
          expr.callee.object.object.name === 'System' &&
          expr.callee.object.prop === 'out'
        ) {
          const fn = expr.callee.prop;
          const argVals = expr.args.map((a) => this.evalExpr(a, env));
          const text = argVals.map((v) => (v === null ? 'null' : String(v))).join('');
          if (fn === 'println') this.stdout += text + '\n';
          else if (fn === 'print') this.stdout += text;
          else throw new JavaRuntimeError('MethodNotFoundError', `unknown System.out.${fn}`, expr.line);
          return undefined;
        }

        // Math.*
        if (
          expr.callee.kind === 'member' &&
          expr.callee.object.kind === 'ident' &&
          expr.callee.object.name === 'Math'
        ) {
          const vals = expr.args.map((a) => Number(this.evalExpr(a, env)));
          const fn = expr.callee.prop;
          if (fn === 'abs') return Math.abs(vals[0]);
          if (fn === 'max') return Math.max(vals[0], vals[1]);
          if (fn === 'min') return Math.min(vals[0], vals[1]);
          if (fn === 'pow') return Math.pow(vals[0], vals[1]);
          if (fn === 'sqrt') return Math.sqrt(vals[0]);
          throw new JavaRuntimeError('MethodNotFoundError', `unknown Math.${fn}`, expr.line);
        }

        // Static class method call (e.g. Solution.sumRange(5))
        if (expr.callee.kind === 'member' && expr.callee.object.kind === 'ident') {
          const clsName = expr.callee.object.name;
          if (this.classes.has(clsName)) {
            const fn = this.findMethod(clsName, expr.callee.prop, expr.line);
            const args = expr.args.map((a) => this.evalExpr(a, env));
            return this.invokeMethod(fn, args, env);
          }
        }

        // String instance methods
        if (expr.callee.kind === 'member') {
          const targetObj = this.evalExpr(expr.callee.object, env);
          if (targetObj === null) {
            throw new JavaRuntimeError(
              'NullPointerException',
              `Cannot invoke "${expr.callee.prop}()" because target is null`,
              expr.line,
            );
          }
          if (typeof targetObj === 'string') {
            const fn = expr.callee.prop;
            const args = expr.args.map((a) => this.evalExpr(a, env));
            if (fn === 'length') return targetObj.length;
            if (fn === 'equals') return targetObj === String(args[0]);
            if (fn === 'charAt') {
              const i = Number(args[0]);
              if (i < 0 || i >= targetObj.length) {
                throw new JavaRuntimeError('StringIndexOutOfBoundsException', `Index ${i} out of range`, expr.line);
              }
              return targetObj[i];
            }
            if (fn === 'substring') {
              return args.length === 2
                ? targetObj.substring(Number(args[0]), Number(args[1]))
                : targetObj.substring(Number(args[0]));
            }
            if (fn === 'toUpperCase') return targetObj.toUpperCase();
            if (fn === 'toLowerCase') return targetObj.toLowerCase();
            if (fn === 'contains') return targetObj.includes(String(args[0]));
          }
        }

        // Local method call (e.g. factorial(n - 1))
        if (expr.callee.kind === 'ident') {
          const fn = this.findMethod(null, expr.callee.name, expr.line);
          const args = expr.args.map((a) => this.evalExpr(a, env));
          return this.invokeMethod(fn, args, env);
        }

        throw new JavaRuntimeError('MethodNotFoundError', 'unsupported method invocation', expr.line);
      }
    }
  }
}

export function executeJavaProgram(sourceCode: string, testCases: TestCase[]): JavaExecutionResult {
  const start = performance.now();
  let classes: ClassDecl[] = [];

  try {
    const tokens = tokenize(sourceCode);
    const parser = new Parser(tokens);
    classes = parser.parseProgram();
  } catch (err) {
    const time = Math.round(performance.now() - start);
    if (err instanceof JavaSyntaxError) {
      return {
        language: 'java',
        passed: false,
        errorCategory: 'syntax',
        errorTitle: 'Compilation Error (Syntax)',
        errorMessage: `Line ${err.line}:${err.col} — ${err.message}`,
        line: err.line,
        column: err.col,
        stdout: '',
        testResults: [],
        executionTimeMs: time,
        stepsExecuted: 0,
      };
    }
    return {
      language: 'java',
      passed: false,
      errorCategory: 'syntax',
      errorTitle: 'Compilation Error',
      errorMessage: err instanceof Error ? err.message : String(err),
      stdout: '',
      testResults: [],
      executionTimeMs: time,
      stepsExecuted: 0,
    };
  }

  // Run each test case
  const testResults: TestCaseResult[] = [];
  let combinedStdout = '';
  let totalSteps = 0;

  for (const tc of testCases) {
    let classesForCase = classes;
    if (tc.harnessCall) {
      // Combine user's class(es) with a test harness Main wrapper
      const harnessSource = `${sourceCode}\npublic class __HarnessRunner {\n  public static void main(String[] args) {\n    ${tc.harnessCall}\n  }\n}`;
      try {
        const harnessTokens = tokenize(harnessSource);
        classesForCase = new Parser(harnessTokens).parseProgram();
      } catch (err) {
        const time = Math.round(performance.now() - start);
        return {
          language: 'java',
          passed: false,
          errorCategory: 'syntax',
          errorTitle: 'Compilation Error (Syntax)',
          errorMessage: err instanceof Error ? err.message : String(err),
          stdout: '',
          testResults: [],
          executionTimeMs: time,
          stepsExecuted: totalSteps,
        };
      }
    }

    const interp = new Interpreter(classesForCase);
    try {
      // If harnessCall is used, invoke __HarnessRunner.main
      let out = '';
      if (tc.harnessCall) {
        const runner = classesForCase.find((c) => c.name === '__HarnessRunner');
        const m = runner?.methods.find((fn) => fn.name === 'main');
        if (m) {
          interp.invokeMethod(m, [], { vars: new Map(), parent: null });
          out = interp.stdout;
        }
      } else {
        out = interp.runMain();
      }

      totalSteps += interp.steps;
      if (!combinedStdout) combinedStdout = out;
      const actualClean = out.trim().replace(/\r\n/g, '\n');
      const expectedClean = tc.expectedOutput.trim().replace(/\r\n/g, '\n');
      const passed = actualClean === expectedClean;
      testResults.push({
        id: tc.id,
        label: tc.label,
        inputDescription: tc.inputDescription,
        expectedOutput: expectedClean,
        actualOutput: actualClean,
        passed,
      });
    } catch (err) {
      totalSteps += interp.steps;
      const time = Math.round(performance.now() - start);
      const line = err instanceof JavaRuntimeError ? err.line : 1;
      const errorType = err instanceof JavaRuntimeError ? err.errorType : 'RuntimeException';
      const msg = err instanceof Error ? err.message : String(err);

      const isCompileSemantic =
        errorType === 'SymbolNotFoundError' ||
        errorType === 'TypeMismatchError' ||
        errorType === 'MissingReturnError' ||
        errorType === 'MethodNotFoundError' ||
        errorType === 'ArgumentMismatchError';

      return {
        language: 'java',
        passed: false,
        errorCategory: isCompileSemantic ? 'syntax' : 'runtime',
        errorTitle: isCompileSemantic ? `Compilation Error (${errorType})` : `Runtime Error (${errorType})`,
        errorMessage: `Line ${line} — ${msg}`,
        line,
        stdout: interp.stdout,
        testResults: [
          ...testResults,
          {
            id: tc.id,
            label: tc.label,
            inputDescription: tc.inputDescription,
            expectedOutput: tc.expectedOutput.trim(),
            actualOutput: interp.stdout.trim(),
            passed: false,
            runtimeError: `${errorType}: ${msg}`,
          },
        ],
        executionTimeMs: time,
        stepsExecuted: totalSteps,
      };
    }
  }

  const allPassed = testResults.every((r) => r.passed);
  const time = Math.round(performance.now() - start);

  if (!allPassed) {
    const failed = testResults.find((r) => !r.passed)!;
    return {
      language: 'java',
      passed: false,
      errorCategory: 'logical',
      errorTitle: 'Logical Error (Test Case Mismatch)',
      errorMessage: `Program compiled and ran cleanly, but "${failed.label}" produced "${failed.actualOutput || '(empty)'}" instead of "${failed.expectedOutput}".`,
      stdout: combinedStdout,
      testResults,
      executionTimeMs: time,
      stepsExecuted: totalSteps,
    };
  }

  return {
    language: 'java',
    passed: true,
    errorCategory: 'none',
    errorTitle: 'All Test Cases Passed',
    errorMessage: 'Code compiled cleanly, executed without runtime exceptions, and matched every test expectation.',
    stdout: combinedStdout,
    testResults,
    executionTimeMs: time,
    stepsExecuted: totalSteps,
  };
}
