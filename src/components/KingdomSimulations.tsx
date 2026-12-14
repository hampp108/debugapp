import React, { useState } from 'react';
import { Play, RotateCcw, StepForward, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { KingdomId } from '../data/gameWorld';

export const KingdomSimulation: React.FC<{ kingdomId: KingdomId }> = ({ kingdomId }) => {
  switch (kingdomId) {
    case 'syntax-forest':
      return <SyntaxTokenizerSim />;
    case 'loop-labyrinth':
      return <LoopWalkerSim />;
    case 'array-arena':
      return <ArrayVaultSim />;
    case 'logic-dungeon':
      return <LogicGateSim />;
    case 'function-fortress':
      return <FunctionForgeSim />;
    case 'recursion-realm':
      return <RecursionStairSim />;
  }
};

const SyntaxTokenizerSim: React.FC = () => {
  const [hasSemicolon, setHasSemicolon] = useState(false);
  const [validType, setValidType] = useState(false);

  const tokens = [
    { text: 'int', role: 'Type', valid: true },
    { text: 'runes', role: 'Identifier', valid: true },
    { text: '=', role: 'Assign', valid: true },
    { text: validType ? '7' : '"seven"', role: validType ? 'Int Literal' : 'Type Mismatch', valid: validType },
    { text: hasSemicolon ? ';' : '∅', role: hasSemicolon ? 'Terminator' : 'Missing ;', valid: hasSemicolon },
  ];

  const allValid = hasSemicolon && validType;

  return (
    <div className="rounded-xl border border-[#2C382E] bg-[#121814] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-[#EAE4D3]">
            Interactive Spell Parser
          </h4>
          <p className="text-xs text-[#A3B1A0]">
            Toggle the missing rune components below to watch how the Java compiler tokenizes the line.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setValidType((v) => !v)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              validType
                ? 'bg-[#223524] border-[#9FE870]/60 text-[#9FE870]'
                : 'bg-[#1D1813] border-[#D47B3E]/60 text-[#D47B3E]'
            }`}
          >
            {validType ? 'Value: 7 (int)' : 'Value: "seven" (String)'}
          </button>
          <button
            type="button"
            onClick={() => setHasSemicolon((v) => !v)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              hasSemicolon
                ? 'bg-[#223524] border-[#9FE870]/60 text-[#9FE870]'
                : 'bg-[#1D1813] border-[#D47B3E]/60 text-[#D47B3E]'
            }`}
          >
            {hasSemicolon ? 'Semicolon: Present' : 'Semicolon: Missing'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-4">
        {tokens.map((tok, i) => (
          <div
            key={i}
            className={`rounded-lg border p-3 text-center transition-colors ${
              tok.valid
                ? 'border-[#334436] bg-[#172019]'
                : 'border-[#D47B3E]/70 bg-[#261812]'
            }`}
          >
            <div className="font-mono text-sm font-semibold text-[#EAE4D3]">{tok.text}</div>
            <div className={`mt-1 text-[11px] ${tok.valid ? 'text-[#9FE870]' : 'text-[#D47B3E]'}`}>
              {tok.role}
            </div>
          </div>
        ))}
      </div>

      <div
        className={`flex items-center gap-2.5 rounded-lg border px-4 py-2.5 text-xs ${
          allValid
            ? 'border-[#9FE870]/40 bg-[#18261B] text-[#9FE870]'
            : 'border-[#D47B3E]/40 bg-[#231812] text-[#E5A93C]'
        }`}
      >
        {allValid ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertTriangle className="h-4 w-4 shrink-0" />}
        <span>
          {allValid
            ? 'Compilation Succeeded: Every token matches int declaration syntax.'
            : !validType
            ? 'Compile Error: incompatible types — String "seven" cannot be converted to int.'
            : "Compile Error: ';' expected at end of statement."}
        </span>
      </div>
    </div>
  );
};

const LoopWalkerSim: React.FC = () => {
  const [step, setStep] = useState(0);
  const [inclusive, setInclusive] = useState(true);
  const [incrementEnabled, setIncrementEnabled] = useState(true);

  const tiles = [1, 2, 3, 4, 5];
  const limit = inclusive ? 5 : 4;

  const handleAdvance = () => {
    if (!incrementEnabled) {
      setStep((s) => (s === 0 ? 1 : s));
      return;
    }
    setStep((s) => (s >= limit ? 0 : s + 1));
  };

  return (
    <div className="rounded-xl border border-[#2C382E] bg-[#121814] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-[#EAE4D3]">
            Labyrinth Walker Simulation
          </h4>
          <p className="text-xs text-[#A3B1A0]">
            Watch how the loop counter moves along stone tiles and what happens when <code className="text-[#E5A93C]">i++</code> is omitted.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setInclusive((v) => !v);
              setStep(0);
            }}
            className="px-3 py-1.5 text-xs font-mono rounded-lg border border-[#3B493D] bg-[#1A221C] text-[#EAE4D3] hover:border-[#E5A93C] whitespace-nowrap shrink-0"
          >
            {inclusive ? 'i <= 5' : 'i < 5'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIncrementEnabled((v) => !v);
              setStep(1);
            }}
            className={`px-3 py-1.5 text-xs font-mono rounded-lg border whitespace-nowrap shrink-0 ${
              incrementEnabled
                ? 'border-[#9FE870]/50 bg-[#18261B] text-[#9FE870]'
                : 'border-[#D47B3E]/60 bg-[#251812] text-[#D47B3E]'
            }`}
          >
            {incrementEnabled ? 'i++ Active' : 'i++ Missing'}
          </button>
          <button
            type="button"
            onClick={handleAdvance}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#E5A93C] text-[#0B0F0D] hover:bg-[#f0b84f] whitespace-nowrap shrink-0"
          >
            <StepForward className="h-3.5 w-3.5" />
            Step Loop
          </button>
          <button
            type="button"
            onClick={() => setStep(0)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-[#2C382E] text-[#A3B1A0] hover:text-[#EAE4D3]"
            aria-label="Reset loop simulation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2.5 mb-3">
        {tiles.map((tile) => {
          const isCurrent = step === tile;
          const isVisited = step > tile && tile <= limit;
          const unreachable = tile > limit;
          return (
            <div
              key={tile}
              className={`rounded-lg border p-3 text-center transition-all duration-200 ${
                isCurrent
                  ? 'border-[#E5A93C] bg-[#292213] shadow-[0_0_16px_rgba(229,169,60,0.25)]'
                  : isVisited
                  ? 'border-[#9FE870]/40 bg-[#172319]'
                  : unreachable
                  ? 'border-[#262E27] bg-[#0E130F] opacity-45'
                  : 'border-[#2C382E] bg-[#161E18]'
              }`}
            >
              <div className="font-mono text-xs text-[#A3B1A0]">Tile i={tile}</div>
              <div className="mt-1 font-mono text-sm font-semibold text-[#EAE4D3]">
                {isCurrent ? 'Walker' : isVisited ? 'Cleared' : unreachable ? 'Skipped' : 'Waiting'}
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-xs font-mono text-[#A3B1A0]">
        {!incrementEnabled
          ? 'Warning: Counter stuck at i = 1 forever — InfiniteLoopError triggered!'
          : step === 0
          ? `Ready to walk tiles 1 through ${limit}. Click Step Loop.`
          : step === limit
          ? `Loop completed cleanly after ${limit} iterations.`
          : `Current iteration i = ${step} (${step} ${inclusive ? '<=' : '<'} 5 is true).`}
      </div>
    </div>
  );
};

const ArrayVaultSim: React.FC = () => {
  const values = [12, 27, 45, 68, 91];
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const outOfBounds = selectedIdx >= values.length;

  return (
    <div className="rounded-xl border border-[#2C382E] bg-[#121814] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-[#EAE4D3]">
            Magical Vault Indexer
          </h4>
          <p className="text-xs text-[#A3B1A0]">
            Click any vault index from <code className="text-[#9FE870]">0</code> to <code className="text-[#9FE870]">4</code>, or test index <code className="text-[#D47B3E]">5</code> to witness an out-of-bounds chasm.
          </p>
        </div>
        <div className="font-mono text-xs text-[#E5A93C] tabular-nums">
          vaults.length = {values.length}
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mb-3">
        {values.map((val, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={`rounded-lg border p-3 text-center transition-all ${
              selectedIdx === idx
                ? 'border-[#9FE870] bg-[#1C2C1F] shadow-[0_0_16px_rgba(159,232,112,0.2)]'
                : 'border-[#2C382E] bg-[#161E18] hover:border-[#E5A93C]/50'
            }`}
          >
            <div className="font-mono text-[11px] text-[#A3B1A0]">index [{idx}]</div>
            <div className="mt-1 font-mono text-base font-semibold text-[#EAE4D3] tabular-nums">{val}</div>
          </button>
        ))}

        <button
          type="button"
          onClick={() => setSelectedIdx(5)}
          className={`rounded-lg border border-dashed p-3 text-center transition-all ${
            selectedIdx === 5
              ? 'border-[#D47B3E] bg-[#291711] text-[#D47B3E]'
              : 'border-[#D47B3E]/45 bg-[#151210] text-[#D47B3E]/80 hover:border-[#D47B3E]'
          }`}
        >
          <div className="font-mono text-[11px]">index [5]</div>
          <div className="mt-1 font-mono text-xs font-semibold">CHASM</div>
        </button>
      </div>

      <div
        className={`rounded-lg border px-4 py-2.5 text-xs font-mono ${
          outOfBounds
            ? 'border-[#D47B3E]/50 bg-[#241611] text-[#D47B3E]'
            : 'border-[#9FE870]/40 bg-[#172319] text-[#9FE870]'
        }`}
      >
        {outOfBounds
          ? 'ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 5 (valid indices: 0..4).'
          : `vaults[${selectedIdx}] safely returns ${values[selectedIdx]}.`}
      </div>
    </div>
  );
};

const LogicGateSim: React.FC = () => {
  const [level, setLevel] = useState(6);
  const [hasKey, setHasKey] = useState(false);
  const [operator, setOperator] = useState<'&&' | '||'>('&&');

  const condA = level >= 5;
  const condB = hasKey;
  const result = operator === '&&' ? condA && condB : condA || condB;

  return (
    <div className="rounded-xl border border-[#2C382E] bg-[#121814] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-[#EAE4D3]">
            Forked Truth Gate Evaluator
          </h4>
          <p className="text-xs text-[#A3B1A0]">
            Adjust adventurer level, key possession, and boolean operator to inspect gate behavior.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOperator('&&')}
            className={`px-3 py-1.5 text-xs font-mono rounded-lg border whitespace-nowrap shrink-0 ${
              operator === '&&'
                ? 'border-[#9FE870] bg-[#1D2D20] text-[#9FE870]'
                : 'border-[#2C382E] bg-[#161E18] text-[#A3B1A0]'
            }`}
          >
            AND (&amp;&amp;)
          </button>
          <button
            type="button"
            onClick={() => setOperator('||')}
            className={`px-3 py-1.5 text-xs font-mono rounded-lg border whitespace-nowrap shrink-0 ${
              operator === '||'
                ? 'border-[#E5A93C] bg-[#282012] text-[#E5A93C]'
                : 'border-[#2C382E] bg-[#161E18] text-[#A3B1A0]'
            }`}
          >
            OR (||)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <div className="rounded-lg border border-[#2C382E] bg-[#171F19] p-3">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-[#A3B1A0]">level &gt;= 5</span>
            <span className="font-mono text-[#EAE4D3] tabular-nums">level = {level}</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="w-full accent-[#9FE870]"
          />
          <div className={`mt-1 text-xs font-mono ${condA ? 'text-[#9FE870]' : 'text-[#D47B3E]'}`}>
            Evaluates: {String(condA)}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setHasKey((v) => !v)}
          className="rounded-lg border border-[#2C382E] bg-[#171F19] p-3 text-left hover:border-[#E5A93C]/50 transition-colors"
        >
          <div className="text-xs text-[#A3B1A0]">hasKey (Click to toggle)</div>
          <div className={`mt-2 font-mono text-sm font-semibold ${condB ? 'text-[#9FE870]' : 'text-[#D47B3E]'}`}>
            hasKey = {String(condB)}
          </div>
        </button>

        <div
          className={`rounded-lg border p-3 ${
            result
              ? 'border-[#9FE870]/60 bg-[#18281B] text-[#9FE870]'
              : 'border-[#D47B3E]/60 bg-[#251812] text-[#D47B3E]'
          }`}
        >
          <div className="text-xs opacity-80">Gate Outcome</div>
          <div className="mt-1 font-mono text-base font-bold">
            {result ? 'OPEN' : 'LOCKED'}
          </div>
          <div className="mt-0.5 text-[11px] font-mono opacity-85">
            {String(condA)} {operator} {String(condB)} = {String(result)}
          </div>
        </div>
      </div>
    </div>
  );
};

const FunctionForgeSim: React.FC = () => {
  const [base, setBase] = useState(4);
  const [mult, setMult] = useState(5);
  const [hasReturn, setHasReturn] = useState(true);

  return (
    <div className="rounded-xl border border-[#2C382E] bg-[#121814] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-[#EAE4D3]">
            Arcane Method Forging Machine
          </h4>
          <p className="text-xs text-[#A3B1A0]">
            Feed parameters into <code className="text-[#E5A93C]">forgePower(base, mult)</code> and see why <code className="text-[#9FE870]">return</code> is mandatory.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setHasReturn((v) => !v)}
          className={`px-3 py-1.5 text-xs font-mono rounded-lg border whitespace-nowrap shrink-0 ${
            hasReturn
              ? 'border-[#9FE870]/60 bg-[#18261B] text-[#9FE870]'
              : 'border-[#D47B3E]/60 bg-[#251812] text-[#D47B3E]'
          }`}
        >
          {hasReturn ? 'return total; Enabled' : 'return Statement Omitted'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
        <div className="rounded-lg border border-[#2C382E] bg-[#171F19] p-3 space-y-2">
          <div className="text-xs font-mono text-[#A3B1A0]">Inputs (Parameters)</div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-[#EAE4D3]">base: {base}</span>
            <input
              type="range"
              min={1}
              max={12}
              value={base}
              onChange={(e) => setBase(Number(e.target.value))}
              className="w-28 accent-[#E5A93C]"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-[#EAE4D3]">multiplier: {mult}</span>
            <input
              type="range"
              min={1}
              max={10}
              value={mult}
              onChange={(e) => setMult(Number(e.target.value))}
              className="w-28 accent-[#E5A93C]"
            />
          </div>
        </div>

        <div className="rounded-lg border border-[#E5A93C]/40 bg-[#1B1D16] p-3 text-center font-mono text-xs">
          <div className="text-[#E5A93C] mb-1">Method Conduit</div>
          <div className="text-[#EAE4D3]">int total = {base} * {mult};</div>
          <div className={`mt-1 ${hasReturn ? 'text-[#9FE870]' : 'text-[#D47B3E]'}`}>
            {hasReturn ? 'return total;' : '// missing return!'}
          </div>
        </div>

        <div
          className={`rounded-lg border p-3 text-center ${
            hasReturn
              ? 'border-[#9FE870]/50 bg-[#17241A] text-[#9FE870]'
              : 'border-[#D47B3E]/50 bg-[#251712] text-[#D47B3E]'
          }`}
        >
          <div className="text-xs opacity-80">Returned Value</div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums">
            {hasReturn ? base * mult : 'MissingReturnError'}
          </div>
        </div>
      </div>
    </div>
  );
};

const RecursionStairSim: React.FC = () => {
  const [nVal, setNVal] = useState(4);
  const [hasBaseCase, setHasBaseCase] = useState(true);

  const frames = hasBaseCase
    ? Array.from({ length: nVal }, (_, i) => nVal - i)
    : [nVal, nVal - 1, nVal - 2, nVal - 3, nVal - 4, nVal - 5];

  const factorial = (k: number): number => (k <= 1 ? 1 : k * factorial(k - 1));

  return (
    <div className="rounded-xl border border-[#2C382E] bg-[#121814] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-[#EAE4D3]">
            Call-Stack Spiral Staircase
          </h4>
          <p className="text-xs text-[#A3B1A0]">
            Trace how <code className="text-[#9FE870]">factorial(n)</code> pushes stack frames downward and unwinds upward at the base case.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setNVal((v) => (v >= 5 ? 2 : v + 1))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-lg border border-[#3B493D] bg-[#1A221C] text-[#EAE4D3] whitespace-nowrap shrink-0"
          >
            <Play className="h-3 w-3 text-[#9FE870]" />
            n = {nVal}
          </button>
          <button
            type="button"
            onClick={() => setHasBaseCase((v) => !v)}
            className={`px-3 py-1.5 text-xs font-mono rounded-lg border whitespace-nowrap shrink-0 ${
              hasBaseCase
                ? 'border-[#9FE870]/60 bg-[#18261B] text-[#9FE870]'
                : 'border-[#D47B3E]/60 bg-[#251812] text-[#D47B3E]'
            }`}
          >
            {hasBaseCase ? 'Base Case (n <= 1): ON' : 'Base Case: OFF'}
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        {frames.map((frameN, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between rounded-lg border border-[#2C382E] bg-[#172019] px-3.5 py-2 font-mono text-xs transition-all"
            style={{ marginLeft: `${Math.min(idx * 14, 70)}px` }}
          >
            <span className="text-[#EAE4D3]">
              Frame {idx + 1}: factorial({frameN})
            </span>
            {hasBaseCase ? (
              <span className="text-[#9FE870] tabular-nums">
                {frameN <= 1
                  ? 'Base case -> returns 1'
                  : `waits for ${frameN} * factorial(${frameN - 1}) = ${factorial(frameN)}`}
              </span>
            ) : (
              <span className="text-[#D47B3E]">
                never stops &rarr; calls factorial({frameN - 1})
              </span>
            )}
          </div>
        ))}
        {!hasBaseCase && (
          <div className="rounded-lg border border-[#D47B3E]/60 bg-[#261712] px-4 py-2 text-xs font-mono text-[#D47B3E]">
            StackOverflowError: Infinite descent — stack capacity exceeded!
          </div>
        )}
      </div>
    </div>
  );
};
