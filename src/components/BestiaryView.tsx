import React, { useState } from 'react';
import { Swords, CheckCircle2, ShieldAlert } from 'lucide-react';
import { KINGDOMS } from '../data/gameWorld';
import { ALL_QUESTS, MULTI_LANG_MONSTERS, MultiLangMonster } from '../data/multiLangQuests';
import { LANGUAGE_ADAPTERS, LANGUAGE_LIST } from '../engine/languageAdapters';
import { LanguageId } from '../engine/types';
import { MonsterArtwork } from './FantasyArt';
import { LanguageEmblem } from './LanguageEmblems';
import { HorizontalScrollRail } from './HorizontalScrollRail';

interface BestiaryViewProps {
  activeLanguage: LanguageId;
  defeatedMonsters: string[];
  onChallengeQuest: (questId: string) => void;
}

export const BestiaryView: React.FC<BestiaryViewProps> = ({
  activeLanguage,
  defeatedMonsters,
  onChallengeQuest,
}) => {
  const [langFilter, setLangFilter] = useState<'all' | LanguageId>('all');
  const [selectedLangPerMonster, setSelectedLangPerMonster] = useState<
    Record<string, LanguageId>
  >({});

  const filtered = MULTI_LANG_MONSTERS.filter(
    (m) => langFilter === 'all' || m.applicableLanguages.includes(langFilter),
  );

  const getMonsterExampleLang = (m: MultiLangMonster): LanguageId => {
    const chosen = selectedLangPerMonster[m.id];
    if (chosen && m.examplesByLanguage.some((ex) => ex.language === chosen)) {
      return chosen;
    }
    if (
      langFilter !== 'all' &&
      m.examplesByLanguage.some((ex) => ex.language === langFilter)
    ) {
      return langFilter;
    }
    if (m.examplesByLanguage.some((ex) => ex.language === activeLanguage)) {
      return activeLanguage;
    }
    return m.examplesByLanguage[0]?.language || 'java';
  };

  return (
    <div className="relative z-10 py-4 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="font-label text-xs font-semibold tracking-[0.22em] text-[#E5A93C] uppercase">
            Multi-Language Codeverse Bestiary
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
            Compendium of Corrupted Bugs
          </h2>
          <p className="mt-1.5 text-sm text-[#A3B1A0] max-w-2xl">
            Inspect how each programming monster manifests across Java, JavaScript, Python, HTML, and CSS — and study the exact counter-spell for your chosen language.
          </p>
        </div>

        {/* Language Filter Segmented Control */}
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#29352B] bg-[#111713] p-1">
          <button
            type="button"
            onClick={() => setLangFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              langFilter === 'all'
                ? 'bg-[#212E24] text-[#9FE870]'
                : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
            }`}
          >
            All Languages
          </button>
          {LANGUAGE_LIST.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLangFilter(l.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                langFilter === l.id
                  ? 'bg-[#212E24] text-[#9FE870]'
                  : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
              }`}
            >
              <LanguageEmblem language={l.id} className="h-4 w-4" />
              {l.name}
            </button>
          ))}
        </div>
      </div>

      <HorizontalScrollRail
        ariaLabel="Corrupted bug monsters compendium"
        itemCount={filtered.length}
        title={
          <span className="font-display text-base font-semibold text-[#EAE4D3]">
            Bug Monsters ({filtered.length})
          </span>
        }
      >
        {filtered.map((monster: MultiLangMonster) => {
          const isDefeated = defeatedMonsters.includes(monster.id);
          const kingdom = KINGDOMS.find((k) => k.id === monster.kingdomId);
          const exampleLang = getMonsterExampleLang(monster);
          const example =
            monster.examplesByLanguage.find((ex) => ex.language === exampleLang) ||
            monster.examplesByLanguage[0];
          const relatedQuests = ALL_QUESTS.filter((q) =>
            monster.relatedQuestIds.includes(q.id),
          );

          return (
            <article
              key={monster.id}
              className="w-[320px] sm:w-[440px] lg:w-[480px] shrink-0 snap-start rounded-2xl border border-[#2C382E] bg-[#121814] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="grid grid-cols-1 sm:grid-cols-5 items-stretch border-b border-[#222C24]">
                  <div className="sm:col-span-2">
                    <MonsterArtwork
                      monsterId={monster.id}
                      defeated={isDefeated}
                      className="h-52 sm:h-full w-full"
                    />
                  </div>
                  <div className="sm:col-span-3 p-5 flex flex-col justify-center">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#E5A93C]">
                        {monster.errorCategory} · {monster.difficulty}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                          isDefeated ? 'text-[#9FE870]' : 'text-[#D47B3E]'
                        }`}
                      >
                        {isDefeated ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Defeated
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="h-3.5 w-3.5" /> Active
                          </>
                        )}
                      </span>
                    </div>

                    <h2 className="mt-2 font-display text-2xl font-bold text-[#EAE4D3]">
                      {monster.name}
                    </h2>
                    <p className="text-xs text-[#9FE870] mt-0.5">
                      {monster.title} · {kingdom?.name}
                    </p>
                    <p className="mt-2 text-xs text-[#B5C0B2] leading-relaxed">
                      {monster.lore}
                    </p>
                  </div>
                </div>

                {/* Per-Language Bug & Fix Switcher */}
                <div className="p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#D47B3E]">
                      Language Manifestations
                    </span>
                    <div className="flex flex-wrap items-center gap-1 rounded-md border border-[#263128] bg-[#0D120F] p-0.5">
                      {monster.examplesByLanguage.map((ex) => (
                        <button
                          key={ex.language}
                          type="button"
                          onClick={() =>
                            setSelectedLangPerMonster((prev) => ({
                              ...prev,
                              [monster.id]: ex.language,
                            }))
                          }
                          className={`px-2 py-1 text-[11px] font-semibold rounded cursor-pointer transition-colors ${
                            exampleLang === ex.language
                              ? 'bg-[#212E24] text-[#9FE870]'
                              : 'text-[#94A392] hover:text-[#EAE4D3]'
                          }`}
                        >
                          {LANGUAGE_ADAPTERS[ex.language].name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {example && (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-1 gap-2">
                        <div className="rounded-lg border border-[#3B2820] bg-[#130D0B] p-3">
                          <div className="text-[11px] font-semibold text-[#D47B3E] mb-1">
                            Buggy {LANGUAGE_ADAPTERS[example.language].name} Code
                          </div>
                          <pre className="font-mono text-xs text-[#E7DED0] overflow-x-auto">
                            <code>{example.buggyCode}</code>
                          </pre>
                        </div>
                        <div className="rounded-lg border border-[#263D2A] bg-[#0C140E] p-3">
                          <div className="text-[11px] font-semibold text-[#9FE870] mb-1">
                            Counter-Spell Fix
                          </div>
                          <pre className="font-mono text-xs text-[#EAE4D3] overflow-x-auto">
                            <code>{example.correctedCode}</code>
                          </pre>
                        </div>
                      </div>
                      <p className="text-xs text-[#CBD3C4] leading-relaxed">
                        {example.explanation}
                      </p>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#1F2921]">
                    <div className="text-xs font-semibold text-[#9FE870] mb-1">
                      Core Weakness
                    </div>
                    <p className="text-xs text-[#D8D3C4] leading-relaxed">
                      {monster.weakness}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-[#222C24] bg-[#0F1410] flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#A3B1A0]">Battle Quests:</span>
                <div className="flex flex-wrap gap-2">
                  {relatedQuests.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => onChallengeQuest(q.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#324034] bg-[#18211A] px-2.5 py-1.5 text-xs font-semibold text-[#EAE4D3] hover:border-[#9FE870] hover:text-[#9FE870] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Swords className="h-3 w-3" />
                      {q.title} ({LANGUAGE_ADAPTERS[q.language].name})
                    </button>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </HorizontalScrollRail>
    </div>
  );
};
