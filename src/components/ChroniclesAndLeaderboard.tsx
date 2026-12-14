import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import { Crown, Shield, Swords, Flame, Target, Sparkles, BookOpen, Bug, GitBranch } from 'lucide-react';
import { DEMO_LEADERBOARD_HEROES, KINGDOMS } from '../data/gameWorld';
import { ALL_QUESTS } from '../data/multiLangQuests';
import { LIBRARY_LESSONS } from '../data/libraryCurriculum';
import { SKILL_TREE_NODES } from '../data/skillTreeData';
import { LANGUAGE_LIST } from '../engine/languageAdapters';
import { LeaderboardEntryDoc, PlayerProfileDoc } from '../firebase';
import { HorizontalScrollRail } from './HorizontalScrollRail';

export const AdventureChroniclesView: React.FC<{ profile: PlayerProfileDoc }> = ({
  profile,
}) => {
  const restoredKingdoms = KINGDOMS.filter((k) => {
    const kQuests = ALL_QUESTS.filter((q) => q.kingdomId === k.id);
    return kQuests.some((q) => profile.completedQuests.includes(q.id));
  }).length;

  const accuracy =
    profile.totalAttempts > 0
      ? Math.round((profile.successfulRuns / profile.totalAttempts) * 100)
      : 100;

  const kingdomMasteryData = KINGDOMS.map((k) => {
    const kQuests = ALL_QUESTS.filter((q) => q.kingdomId === k.id);
    const done = kQuests.filter((q) => profile.completedQuests.includes(q.id)).length;
    return {
      name: k.name,
      shortName: `K0${k.order}`,
      mastery: kQuests.length > 0 ? Math.round((done / kQuests.length) * 100) : 0,
      completed: done,
    };
  });

  const languageMasteryData = LANGUAGE_LIST.map((l) => {
    const lQuests = ALL_QUESTS.filter((q) => q.language === l.id);
    const done = lQuests.filter((q) => profile.completedQuests.includes(q.id)).length;
    return {
      language: l.name,
      mastery: lQuests.length > 0 ? Math.round((done / lQuests.length) * 100) : 0,
      xp: profile.languageXp?.[l.id] ?? 0,
    };
  });

  const weeklyActivityData = [
    { day: 'Mon', xp: Math.round(profile.xp * 0.1) },
    { day: 'Tue', xp: Math.round(profile.xp * 0.18) },
    { day: 'Wed', xp: Math.round(profile.xp * 0.34) },
    { day: 'Thu', xp: Math.round(profile.xp * 0.52) },
    { day: 'Fri', xp: Math.round(profile.xp * 0.68) },
    { day: 'Sat', xp: Math.round(profile.xp * 0.85) },
    { day: 'Today', xp: profile.xp },
  ];

  const errorEntries = [
    { key: 'syntax', label: 'Syntax Bugs', count: profile.errorCategoryCounts?.syntax ?? 0 },
    { key: 'runtime', label: 'Runtime Exceptions', count: profile.errorCategoryCounts?.runtime ?? 0 },
    { key: 'logical', label: 'Logical Errors', count: profile.errorCategoryCounts?.logical ?? 0 },
    { key: 'markup', label: 'HTML Markup Issues', count: profile.errorCategoryCounts?.markup ?? 0 },
    { key: 'style', label: 'CSS Layout Issues', count: profile.errorCategoryCounts?.style ?? 0 },
  ];
  const maxErrCount = Math.max(1, ...errorEntries.map((e) => e.count));

  const metrics = [
    { label: 'Kingdoms Explored', value: `${restoredKingdoms} / 6`, icon: Shield, color: 'text-[#9FE870]' },
    { label: 'Bosses Slain', value: `${(profile.defeatedBosses || []).length}`, icon: Crown, color: 'text-[#E5A93C]' },
    { label: 'Skills Awakened', value: `${(profile.unlockedSkills || []).length} / ${SKILL_TREE_NODES.length}`, icon: GitBranch, color: 'text-[#9FE870]' },
    { label: 'Quests Completed', value: `${profile.completedQuests.length} / ${ALL_QUESTS.length}`, icon: Sparkles, color: 'text-[#9FE870]' },
    { label: 'Library Lessons', value: `${profile.completedLessons.length} / ${LIBRARY_LESSONS.length}`, icon: BookOpen, color: 'text-[#9FE870]' },
    { label: 'Total XP Earned', value: `${profile.xp}`, icon: Swords, color: 'text-[#E5A93C]' },
    { label: 'Combat Accuracy', value: `${accuracy}%`, icon: Target, color: 'text-[#EAE4D3]' },
    { label: 'Learning Streak', value: `${profile.streak} days`, icon: Flame, color: 'text-[#D47B3E]' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="font-label text-xs font-semibold tracking-[0.22em] text-[#E5A93C] uppercase">
          Analytics &amp; Progression
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-[#EAE4D3]">
          Adventure Chronicles
        </h2>
        <p className="text-sm text-[#A3B1A0]">
          Your progress across all five programming languages, skill trees, kingdom bosses, library lessons, and error taxonomy diagnostics.
        </p>
      </div>

      {/* Metrics Row (Horizontal Rail) */}
      <HorizontalScrollRail
        ariaLabel="Adventure progress metrics"
        itemCount={metrics.length}
      >
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="w-[158px] shrink-0 snap-start rounded-xl border border-[#2C382E] bg-[#121814] p-4"
            >
              <Icon className={`h-4 w-4 ${m.color} mb-2`} />
              <div className="font-mono text-lg font-bold text-[#EAE4D3] tabular-nums">
                {m.value}
              </div>
              <div className="mt-1 text-xs text-[#A3B1A0]">{m.label}</div>
            </div>
          );
        })}
      </HorizontalScrollRail>

      {/* Error Taxonomy Breakdown (Horizontal Rail) */}
      <div className="rounded-2xl border border-[#2C382E] bg-[#121814] p-5">
        <HorizontalScrollRail
          ariaLabel="Error taxonomy breakdown"
          itemCount={errorEntries.length}
          title={
            <h3 className="inline-flex items-center gap-2 font-display text-base font-semibold text-[#EAE4D3]">
              <Bug className="h-4 w-4 text-[#D47B3E]" />
              <span>Error Taxonomy Breakdown</span>
            </h3>
          }
          headerRight={
            <span className="text-xs text-[#A3B1A0] whitespace-nowrap shrink-0">
              Logged when code runs hit a bug category
            </span>
          }
        >
          {errorEntries.map((err) => {
            const widthPct = err.count > 0 ? Math.max(8, Math.round((err.count / maxErrCount) * 100)) : 0;
            return (
              <div
                key={err.key}
                className="w-[215px] shrink-0 snap-start rounded-xl border border-[#253027] bg-[#0E1410] p-3.5"
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#EAE4D3] font-medium">{err.label}</span>
                  <span className="font-mono text-[#E5A93C] tabular-nums">{err.count}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#1C241E] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#D47B3E] transition-all duration-500"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </HorizontalScrollRail>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="min-w-0 rounded-2xl border border-[#2C382E] bg-[#121814] p-6">
          <h3 className="font-display text-lg font-semibold text-[#EAE4D3] mb-1">
            Language Mastery (%)
          </h3>
          <p className="text-xs text-[#A3B1A0] mb-5">
            Completion across Java, JS, Python, HTML, and CSS portals.
          </p>
          <div className="h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height={240} minWidth={0}>
              <BarChart data={languageMasteryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222D24" />
                <XAxis dataKey="language" stroke="#9AA898" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#9AA898" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121814',
                    borderColor: '#2E3B30',
                    color: '#EAE4D3',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="mastery" fill="#E5A93C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="min-w-0 rounded-2xl border border-[#2C382E] bg-[#121814] p-6">
          <h3 className="font-display text-lg font-semibold text-[#EAE4D3] mb-1">
            Realm Restoration (%)
          </h3>
          <p className="text-xs text-[#A3B1A0] mb-5">
            Progress across the six kingdoms (K01–K06).
          </p>
          <div className="h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height={240} minWidth={0}>
              <BarChart data={kingdomMasteryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222D24" />
                <XAxis dataKey="shortName" stroke="#9AA898" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#9AA898" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121814',
                    borderColor: '#2E3B30',
                    color: '#EAE4D3',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="mastery" fill="#9FE870" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="min-w-0 rounded-2xl border border-[#2C382E] bg-[#121814] p-6">
          <h3 className="font-display text-lg font-semibold text-[#EAE4D3] mb-1">
            Experience Chronicle (XP)
          </h3>
          <p className="text-xs text-[#A3B1A0] mb-5">
            Cumulative earned quest and trophy experience.
          </p>
          <div className="h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height={240} minWidth={0}>
              <AreaChart data={weeklyActivityData}>
                <defs>
                  <linearGradient id="xpFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E5A93C" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#E5A93C" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222D24" />
                <XAxis dataKey="day" stroke="#9AA898" fontSize={11} />
                <YAxis stroke="#9AA898" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121814',
                    borderColor: '#2E3B30',
                    color: '#EAE4D3',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="xp"
                  stroke="#E5A93C"
                  strokeWidth={2}
                  fill="url(#xpFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

interface LeaderboardRow {
  uid: string;
  displayName: string;
  title: string;
  level: number;
  xp: number;
  monstersDefeated: number;
  isDemo: boolean;
  isCurrentUser: boolean;
}

export const LeaderboardView: React.FC<{
  profile: PlayerProfileDoc;
  liveEntries: LeaderboardEntryDoc[];
}> = ({ profile, liveEntries }) => {
  const seen = new Set<string>();
  const rows: LeaderboardRow[] = [];

  for (const item of liveEntries) {
    seen.add(item.uid);
    rows.push({
      uid: item.uid,
      displayName: item.displayName,
      title: item.title,
      level: item.level,
      xp: item.xp,
      monstersDefeated: item.monstersDefeated,
      isDemo: false,
      isCurrentUser: item.uid === profile.uid,
    });
  }

  if (!seen.has(profile.uid)) {
    seen.add(profile.uid);
    rows.push({
      uid: profile.uid,
      displayName: profile.displayName,
      title: profile.title,
      level: profile.level,
      xp: profile.xp,
      monstersDefeated: profile.defeatedMonsters.length,
      isDemo: false,
      isCurrentUser: true,
    });
  }

  for (const demo of DEMO_LEADERBOARD_HEROES) {
    if (!seen.has(demo.uid)) {
      rows.push({
        ...demo,
        isCurrentUser: false,
      });
    }
  }

  const sorted = [...rows].sort((a, b) => b.xp - a.xp);
  const topThree = sorted.slice(0, 3);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#EAE4D3]">
            Heroes of the Codeverse
          </h2>
          <p className="text-sm text-[#A3B1A0]">
            Standings of Adventurer Debuggers. Sample guild champions are clearly labeled as demonstration data.
          </p>
        </div>
        <div className="text-xs text-[#E5A93C]">
          Note: Entries marked &ldquo;Demo Hero&rdquo; are sample demonstration profiles.
        </div>
      </div>

      {/* Illustrated Podium for Top 3 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end pt-2">
        {[topThree[1], topThree[0], topThree[2]].map((hero, visualIdx) => {
          if (!hero) return null;
          const rank = visualIdx === 1 ? 1 : visualIdx === 0 ? 2 : 3;
          const heightClass =
            rank === 1
              ? 'md:pb-10 border-[#E5A93C]/70 bg-gradient-to-b from-[#231F14] to-[#121814]'
              : rank === 2
              ? 'md:pb-6 border-[#8FA191]/50 bg-[#131915]'
              : 'md:pb-4 border-[#9C693F]/50 bg-[#151713]';

          return (
            <div
              key={hero.uid}
              className={`rounded-2xl border p-6 text-center transition-all ${heightClass}`}
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E5A93C]/50 bg-[#1B1D16] font-mono text-base font-bold text-[#E5A93C] mb-3 tabular-nums">
                #{rank}
              </div>
              <h3 className="font-display text-lg font-bold text-[#EAE4D3]">
                {hero.displayName}
              </h3>
              <p className="text-xs text-[#9FE870] mt-0.5">
                Lvl {hero.level} · {hero.title}
              </p>
              <div className="mt-3 font-mono text-xl font-bold text-[#EAE4D3] tabular-nums">
                {hero.xp} XP
              </div>
              <div className="mt-1 text-xs text-[#A3B1A0] tabular-nums">
                {hero.monstersDefeated} Monsters Slain ·{' '}
                {hero.isDemo ? 'Demo Hero' : hero.isCurrentUser ? 'You' : 'Verified Hero'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Leaderboard Table */}
      <div className="rounded-2xl border border-[#2C382E] bg-[#121814] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#242F26] bg-[#0F1410] text-xs text-[#A3B1A0]">
              <tr>
                <th className="px-5 py-3.5 font-medium">Rank</th>
                <th className="px-5 py-3.5 font-medium">Adventurer</th>
                <th className="px-5 py-3.5 font-medium">Title</th>
                <th className="px-5 py-3.5 font-medium text-right">Level</th>
                <th className="px-5 py-3.5 font-medium text-right">Monsters</th>
                <th className="px-5 py-3.5 font-medium text-right">XP</th>
                <th className="px-5 py-3.5 font-medium text-right">Record Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2720]">
              {sorted.map((row, idx) => (
                <tr
                  key={row.uid}
                  className={row.isCurrentUser ? 'bg-[#18261B]/60' : 'hover:bg-[#161D17]'}
                >
                  <td className="px-5 py-3.5 font-mono text-xs text-[#E5A93C] tabular-nums">
                    #{idx + 1}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#EAE4D3]">
                    {row.displayName} {row.isCurrentUser ? '(You)' : ''}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#A3B1A0]">{row.title}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-xs text-[#EAE4D3] tabular-nums">
                    {row.level}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-xs text-[#9FE870] tabular-nums">
                    {row.monstersDefeated}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-[#EAE4D3] tabular-nums">
                    {row.xp}
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs text-[#A3B1A0]">
                    {row.isDemo ? 'Demonstration Data' : 'Live Player'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
