import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, Plus, Minus } from 'lucide-react';
import { VisualExplainerKind } from '../data/libraryCurriculum';
import { LanguageId } from '../engine/types';

export const VisualExplainerPanel: React.FC<{
  kind: VisualExplainerKind;
  language: LanguageId;
}> = ({ kind, language }) => {
  // Variables / Types state
  const [varType, setVarType] = useState<'int' | 'string' | 'bool'>('int');
  const [varVal, setVarVal] = useState('42');

  // Loop timeline state
  const [loopLimit, setLoopLimit] = useState(4);
  const [loopStep, setLoopStep] = useState(1);

  // Array / List indexer state
  const [selectedIndex, setSelectedIndex] = useState(2);
  const arrayData = [14, 28, 37, 52, 64];

  // Function machine state
  const [fnInput, setFnInput] = useState(6);

  // Recursion stack state
  const [recN, setRecN] = useState(4);

  // OOP factory state
  const [heroName, setHeroName] = useState('Lyra');
  const [heroShield, setHeroShield] = useState(35);

  // DOM tree state
  const [domIncludeNav, setDomIncludeNav] = useState(true);
  const [domIncludeFooter, setDomIncludeFooter] = useState(true);

  // CSS layout playground state
  const [cssJustify, setCssJustify] = useState<'flex-start' | 'center' | 'space-between'>('space-between');
  const [cssPadding, setCssPadding] = useState(14);

  // JS Events flow state
  const [clickLog, setClickLog] = useState<string[]>(['Mounted listener on #cast-btn']);

  if (kind === 'variables') {
    const typeLabel =
      language === 'python'
        ? varType === 'int'
          ? 'int (dynamic)'
          : varType === 'string'
          ? 'str'
          : 'bool'
        : language === 'javascript'
        ? varType === 'int'
          ? 'number (const)'
          : varType === 'string'
          ? 'string (const)'
          : 'boolean (const)'
        : varType === 'int'
        ? 'int'
        : varType === 'string'
        ? 'String'
        : 'boolean';

    const displayVal =
      varType === 'string' ? `"${varVal}"` : varType === 'bool' ? 'true' : varVal;

    return (
      <div className="rounded-xl border border-[#2C382E] bg-[#0E1410] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-[#E5A93C]">
              Interactive Memory Box Explorer
            </div>
            <p className="text-xs text-[#A3B1A0]">
              Select a data type and value to see how memory stores it cleanly.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-[#29352B] bg-[#131A15] p-1">
            {(['int', 'string', 'bool'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setVarType(t);
                  setVarVal(t === 'int' ? '42' : t === 'string' ? 'Codeverse' : 'true');
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                  varType === t ? 'bg-[#212E24] text-[#9FE870]' : 'text-[#A3B1A0]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div className="rounded-lg border border-[#344437] bg-[#141D16] p-4">
            <div className="text-[11px] text-[#A3B1A0]">Identifier</div>
            <div className="mt-1 font-mono text-base font-bold text-[#EAE4D3]">relicValue</div>
          </div>
          <div className="rounded-lg border border-[#3B4B3D] bg-[#162219] p-4 text-center">
            <div className="text-[11px] text-[#E5A93C]">{typeLabel}</div>
            <div className="mt-1 font-mono text-xl font-bold text-[#9FE870]">{displayVal}</div>
          </div>
          <div className="rounded-lg border border-[#29352B] bg-[#121814] p-4 text-xs text-[#B5C0B2]">
            {varType === 'int' && 'Supports arithmetic (+, -, *, /). Never wrap in quotes.'}
            {varType === 'string' && 'Stored as character sequence inside quotation marks.'}
            {varType === 'bool' && 'Binary truth value powering if/else branches.'}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'loop') {
    return (
      <div className="rounded-xl border border-[#2C382E] bg-[#0E1410] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-[#E5A93C]">
              Interactive Loop Execution Timeline
            </div>
            <p className="text-xs text-[#A3B1A0]">
              Step through each iteration and inspect the termination boundary.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLoopStep((s) => (s >= loopLimit + 1 ? 1 : s + 1))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#9FE870] px-3 py-1.5 text-xs font-bold text-[#0B0F0D] cursor-pointer"
            >
              <Play className="h-3 w-3" /> Step ({Math.min(loopStep, loopLimit)}/{loopLimit})
            </button>
            <button
              type="button"
              onClick={() => setLoopStep(1)}
              className="rounded-lg border border-[#2E3A2F] p-1.5 text-[#A3B1A0] hover:text-[#EAE4D3] cursor-pointer"
              aria-label="Reset loop timeline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[1, 2, 3, 4].map((i) => {
            const active = loopStep === i;
            const visited = loopStep > i;
            return (
              <div
                key={i}
                className={`rounded-lg border p-3 text-center transition-all ${
                  active
                    ? 'border-[#9FE870] bg-[#18291C] shadow-[0_0_16px_rgba(159,232,112,0.2)]'
                    : visited
                    ? 'border-[#334636] bg-[#131C15]'
                    : 'border-[#232D25] bg-[#111612] opacity-60'
                }`}
              >
                <div className="font-mono text-xs text-[#E5A93C]">i = {i}</div>
                <div className="mt-1 font-mono text-sm font-bold text-[#EAE4D3]">
                  {i <= loopLimit ? 'RUN' : 'STOP'}
                </div>
              </div>
            );
          })}
          <div
            className={`rounded-lg border p-3 text-center ${
              loopStep > loopLimit
                ? 'border-[#E5A93C] bg-[#241E12]'
                : 'border-[#232D25] bg-[#111612] opacity-55'
            }`}
          >
            <div className="font-mono text-xs text-[#D47B3E]">i = 5</div>
            <div className="mt-1 font-mono text-sm font-bold text-[#D47B3E]">EXIT</div>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-[#A3B1A0]">
          <span>Condition: i &lt;= {loopLimit}</span>
          <span className="font-mono text-[#9FE870]">
            {loopStep > loopLimit
              ? 'Condition false — loop exited cleanly!'
              : `Executing iteration #${loopStep}`}
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'array') {
    const outOfBounds = selectedIndex >= arrayData.length;
    return (
      <div className="rounded-xl border border-[#2C382E] bg-[#0E1410] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-[#E5A93C]">
              Interactive Zero-Indexed Array / List Vault
            </div>
            <p className="text-xs text-[#A3B1A0]">
              Click any slot—including the dangerous slot [length]—to inspect bounds.
            </p>
          </div>
          <span className="font-mono text-xs text-[#9FE870]">
            length = {arrayData.length}
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {arrayData.map((val, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`rounded-lg border p-3 text-center transition-colors cursor-pointer ${
                selectedIndex === idx
                  ? 'border-[#9FE870] bg-[#18291C]'
                  : 'border-[#2B372D] bg-[#131915] hover:border-[#E5A93C]'
              }`}
            >
              <div className="font-mono text-[11px] text-[#A3B1A0]">[{idx}]</div>
              <div className="mt-1 font-mono text-base font-bold text-[#EAE4D3]">{val}</div>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSelectedIndex(arrayData.length)}
            className={`rounded-lg border border-dashed p-3 text-center transition-colors cursor-pointer ${
              outOfBounds
                ? 'border-[#D47B3E] bg-[#281712]'
                : 'border-[#4D362B] bg-[#191210] hover:border-[#D47B3E]'
            }`}
          >
            <div className="font-mono text-[11px] text-[#D47B3E]">[{arrayData.length}]</div>
            <div className="mt-1 font-mono text-xs font-bold text-[#D47B3E]">BOUNDS!</div>
          </button>
        </div>

        <div
          className={`rounded-lg border px-4 py-2.5 text-xs ${
            outOfBounds
              ? 'border-[#D47B3E]/60 bg-[#251511] text-[#EAE4D3]'
              : 'border-[#9FE870]/45 bg-[#142217] text-[#9FE870]'
          }`}
        >
          {outOfBounds
            ? `Index ${selectedIndex} is >= length (${arrayData.length}) -> Triggers ${
                language === 'python'
                  ? 'IndexError'
                  : language === 'javascript'
                  ? 'undefined (NaN in math)'
                  : 'ArrayIndexOutOfBoundsException'
              }!`
            : `Valid access: items[${selectedIndex}] returns ${arrayData[selectedIndex]}.`}
        </div>
      </div>
    );
  }

  if (kind === 'function') {
    return (
      <div className="rounded-xl border border-[#2C382E] bg-[#0E1410] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-[#E5A93C]">
              Interactive Function Input -&gt; Return Machine
            </div>
            <p className="text-xs text-[#A3B1A0]">
              Adjust the input argument and trace how the parameter maps to the return value.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFnInput((v) => Math.max(1, v - 1))}
              className="rounded border border-[#2E3A2F] p-1.5 text-[#EAE4D3] cursor-pointer"
              aria-label="Decrease input"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono text-sm text-[#9FE870] tabular-nums w-8 text-center">
              {fnInput}
            </span>
            <button
              type="button"
              onClick={() => setFnInput((v) => Math.min(20, v + 1))}
              className="rounded border border-[#2E3A2F] p-1.5 text-[#EAE4D3] cursor-pointer"
              aria-label="Increase input"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div className="rounded-lg border border-[#2E3A30] bg-[#131915] p-3.5 text-center">
            <div className="text-[11px] text-[#A3B1A0]">Argument Passed</div>
            <div className="mt-1 font-mono text-base font-bold text-[#E5A93C]">x = {fnInput}</div>
          </div>
          <div className="rounded-lg border border-[#3B4C3D] bg-[#17231A] p-3.5 text-center">
            <div className="text-[11px] text-[#9FE870]">Function Body</div>
            <div className="mt-1 font-mono text-sm text-[#EAE4D3]">return x * 3 + 5</div>
          </div>
          <div className="rounded-lg border border-[#9FE870]/50 bg-[#142418] p-3.5 text-center">
            <div className="text-[11px] text-[#A3B1A0]">Returned Output</div>
            <div className="mt-1 font-mono text-lg font-bold text-[#9FE870]">
              {fnInput * 3 + 5}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'recursion') {
    const frames = Array.from({ length: recN }, (_, idx) => recN - idx);
    return (
      <div className="rounded-xl border border-[#2C382E] bg-[#0E1410] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-[#E5A93C]">
              Interactive Recursion Call Stack Visualizer
            </div>
            <p className="text-xs text-[#A3B1A0]">
              Watch how factorial({recN}) pushes stack frames down until base case n == 1 unwinds.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {[2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRecN(n)}
                className={`px-2.5 py-1 rounded text-xs font-mono font-semibold cursor-pointer ${
                  recN === n ? 'bg-[#9FE870] text-[#0B0F0D]' : 'bg-[#161E18] text-[#A3B1A0]'
                }`}
              >
                n={n}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {frames.map((frameN, i) => {
            const subResult = frames
              .slice(i)
              .reduce((acc, v) => acc * v, 1);
            return (
              <motion.div
                key={frameN}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`flex items-center justify-between rounded-lg border px-4 py-2 text-xs font-mono ${
                  frameN === 1
                    ? 'border-[#9FE870]/60 bg-[#17281B] text-[#9FE870]'
                    : 'border-[#2E3A2F] bg-[#141A15] text-[#EAE4D3]'
                }`}
              >
                <span>
                  Frame #{i + 1}: factorial({frameN})
                </span>
                <span>
                  {frameN === 1
                    ? 'Base Case -> returns 1'
                    : `${frameN} * factorial(${frameN - 1}) -> unwinds ${subResult}`}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  if (kind === 'oop') {
    return (
      <div className="rounded-xl border border-[#2C382E] bg-[#0E1410] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#E5A93C]">
              Class Blueprint -&gt; Live Object Instance
            </div>
            <p className="text-xs text-[#A3B1A0]">
              Edit constructor inputs to inspect an instantiated Hero object in memory.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={heroName}
              onChange={(e) => setHeroName(e.target.value.slice(0, 14) || 'Hero')}
              aria-label="Hero name"
              className="w-24 rounded border border-[#2F3D31] bg-[#131A15] px-2.5 py-1 text-xs text-[#EAE4D3]"
            />
            <input
              type="range"
              min={10}
              max={100}
              value={heroShield}
              onChange={(e) => setHeroShield(Number(e.target.value))}
              aria-label="Hero shield"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="rounded-lg border border-[#2D382F] bg-[#131915] p-4">
            <div className="text-[#E5A93C] mb-1.5">Blueprint: class Hero</div>
            <div className="text-[#B5C0B2]">String name;</div>
            <div className="text-[#B5C0B2]">int shield;</div>
            <div className="text-[#9FE870] mt-2">Hero(name, shield)</div>
          </div>
          <div className="rounded-lg border border-[#9FE870]/50 bg-[#142218] p-4">
            <div className="text-[#9FE870] mb-1.5">Instance: new Hero(...)</div>
            <div className="text-[#EAE4D3]">name = &quot;{heroName}&quot;</div>
            <div className="text-[#EAE4D3]">shield = {heroShield}</div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'dom-tree') {
    return (
      <div className="rounded-xl border border-[#2C382E] bg-[#0E1410] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-[#E5A93C]">
              Interactive Semantic DOM Tree Builder
            </div>
            <p className="text-xs text-[#A3B1A0]">
              Toggle landmarks to see how clean HTML nesting organizes the document tree.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setDomIncludeNav((v) => !v)}
              className={`rounded border px-2.5 py-1 cursor-pointer ${
                domIncludeNav ? 'border-[#9FE870] text-[#9FE870] bg-[#162319]' : 'border-[#2E3A2F] text-[#A3B1A0]'
              }`}
            >
              &lt;nav&gt;
            </button>
            <button
              type="button"
              onClick={() => setDomIncludeFooter((v) => !v)}
              className={`rounded border px-2.5 py-1 cursor-pointer ${
                domIncludeFooter ? 'border-[#9FE870] text-[#9FE870] bg-[#162319]' : 'border-[#2E3A2F] text-[#A3B1A0]'
              }`}
            >
              &lt;footer&gt;
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-[#29352B] bg-[#121814] p-4 font-mono text-xs space-y-1.5">
          <div className="text-[#E5A93C]">&lt;body&gt;</div>
          {domIncludeNav && (
            <div className="pl-5 text-[#9FE870]">&lt;header&gt;&lt;nav&gt;...&lt;/nav&gt;&lt;/header&gt;</div>
          )}
          <div className="pl-5 text-[#EAE4D3]">&lt;main&gt;</div>
          <div className="pl-10 text-[#B5C0B2]">&lt;article&gt;&lt;h1&gt;Title&lt;/h1&gt;&lt;/article&gt;</div>
          <div className="pl-5 text-[#EAE4D3]">&lt;/main&gt;</div>
          {domIncludeFooter && <div className="pl-5 text-[#E5A93C]">&lt;footer&gt;...&lt;/footer&gt;</div>}
          <div className="text-[#E5A93C]">&lt;/body&gt;</div>
        </div>
      </div>
    );
  }

  if (kind === 'css-layout') {
    return (
      <div className="rounded-xl border border-[#2C382E] bg-[#0E1410] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#E5A93C]">
              Interactive Box Model &amp; Flexbox Live Playground
            </div>
            <p className="text-xs text-[#A3B1A0]">
              Adjust justify-content and container padding to watch layout respond immediately.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(['flex-start', 'center', 'space-between'] as const).map((j) => (
              <button
                key={j}
                type="button"
                onClick={() => setCssJustify(j)}
                className={`rounded px-2.5 py-1 font-mono cursor-pointer ${
                  cssJustify === j ? 'bg-[#9FE870] text-[#0B0F0D] font-bold' : 'bg-[#161E18] text-[#A3B1A0]'
                }`}
              >
                {j}
              </button>
            ))}
            <label className="inline-flex items-center gap-1.5 text-[#A3B1A0] ml-2">
              pad:{cssPadding}px
              <input
                type="range"
                min={6}
                max={28}
                value={cssPadding}
                onChange={(e) => setCssPadding(Number(e.target.value))}
              />
            </label>
          </div>
        </div>

        <div
          className="rounded-lg border border-[#344437] bg-[#141D16] flex items-center gap-3 transition-all"
          style={{ justifyContent: cssJustify, padding: `${cssPadding}px` }}
        >
          {['Rune 1', 'Rune 2', 'Rune 3'].map((item) => (
            <div
              key={item}
              className="rounded-md border border-[#9FE870]/55 bg-[#1D2D20] px-3 py-2 font-mono text-xs text-[#9FE870]"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // js-events
  return (
    <div className="rounded-xl border border-[#2C382E] bg-[#0E1410] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#E5A93C]">
            Interactive Event Dispatch &amp; DOM Update Trace
          </div>
          <p className="text-xs text-[#A3B1A0]">
            Trigger simulated user actions to watch listener callbacks fire in sequence.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setClickLog((prev) => [
              `Event #${prev.length}: click -> updated badge.textContent`,
              ...prev.slice(0, 3),
            ])
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#9FE870] px-3.5 py-1.5 text-xs font-bold text-[#0B0F0D] cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" /> Dispatch Click Event
        </button>
      </div>

      <div className="rounded-lg border border-[#283329] bg-[#121814] p-3.5 font-mono text-xs space-y-1">
        {clickLog.map((line, i) => (
          <div key={i} className={i === 0 ? 'text-[#9FE870]' : 'text-[#9AA898]'}>
            &gt; {line}
          </div>
        ))}
      </div>
    </div>
  );
};
