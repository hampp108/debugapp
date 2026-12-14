import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  getDoc,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { LanguageId, LanguageCounts } from './engine/types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

export function createZeroLanguageMap(): LanguageCounts {
  return {
    java: 0,
    javascript: 0,
    python: 0,
    html: 0,
    css: 0,
  };
}

export type ErrorCategoryCounts = {
  syntax: number;
  runtime: number;
  logical: number;
  markup: number;
  style: number;
};

export function createZeroErrorMap(): ErrorCategoryCounts {
  return {
    syntax: 0,
    runtime: 0,
    logical: 0,
    markup: 0,
    style: 0,
  };
}

export interface PlayerProfileDoc {
  uid: string;
  displayName: string;
  email: string;
  title: string;
  activeLanguage: LanguageId;
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: string;
  completedQuests: string[];
  defeatedMonsters: string[];
  unlockedAchievements: string[];
  completedLessons: string[];
  bookmarkedLessons: string[];
  recentLessons: string[];
  completedPracticeIds: string[];
  activeDays: string[];
  unlockedSkills: string[];
  masteredSkills: string[];
  completedBossStages: string[];
  defeatedBosses: string[];
  totalAttempts: number;
  successfulRuns: number;
  dailyMissionCompleted: boolean;
  languageXp: LanguageCounts;
  languageAttempts: LanguageCounts;
  languageSuccesses: LanguageCounts;
  errorCategoryCounts: ErrorCategoryCounts;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface JournalEntryDoc {
  id?: string;
  userId: string;
  language: LanguageId;
  topic: string;
  questId: string;
  kingdomId: string;
  monsterId: string;
  monsterName: string;
  errorCategory: 'syntax' | 'runtime' | 'logical' | 'markup' | 'style';
  buggyCode: string;
  correctedCode: string;
  explanation: string;
  lessonLearned: string;
  personalNote: string;
  status: 'victory' | 'study' | 'example';
  createdAt?: Timestamp | string;
}

export interface LeaderboardEntryDoc {
  uid: string;
  displayName: string;
  title: string;
  level: number;
  xp: number;
  monstersDefeated: number;
  updatedAt?: Timestamp | unknown;
}

export async function signInAdventurer(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdventurer(): Promise<void> {
  await signOut(auth);
}

export function subscribeAuth(cb: (user: User | null) => void) {
  return onAuthStateChanged(auth, cb);
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function computeLevelAndTitle(xp: number): { level: number; title: string } {
  const level = Math.max(1, Math.floor(xp / 250) + 1);
  if (level >= 10) return { level, title: 'Codeverse Sovereign' };
  if (level >= 7) return { level, title: 'Grand Warden of Logic' };
  if (level >= 5) return { level, title: 'Knight of the Stack' };
  if (level >= 3) return { level, title: 'Runic Debugger' };
  return { level, title: 'Apprentice Debugger' };
}

export function computeLanguageLevel(langXp: number): number {
  return Math.max(1, Math.floor(langXp / 150) + 1);
}

export function computeEarnedSkillPoints(profile: {
  completedLessons: string[];
  completedQuests: string[];
  completedPracticeIds: string[];
  defeatedBosses: string[];
  xp: number;
}): {
  fromLessons: number;
  fromQuests: number;
  fromPractice: number;
  fromBosses: number;
  fromXp: number;
  totalEarned: number;
} {
  const fromLessons = profile.completedLessons.length;
  const fromQuests = profile.completedQuests.length;
  const fromPractice = Math.floor(profile.completedPracticeIds.length / 2);
  const bossKills = profile.defeatedBosses.filter((id) => id.includes(':')).length;
  const fromBosses = bossKills * 2;
  const fromXp = Math.floor(profile.xp / 200);
  return {
    fromLessons,
    fromQuests,
    fromPractice,
    fromBosses,
    fromXp,
    totalEarned: fromLessons + fromQuests + fromPractice + fromBosses + fromXp,
  };
}

function normalizeLanguageMap(input?: Partial<LanguageCounts>): LanguageCounts {
  return {
    java: Math.max(0, Math.min(500000, Math.round(input?.java ?? 0))),
    javascript: Math.max(0, Math.min(500000, Math.round(input?.javascript ?? 0))),
    python: Math.max(0, Math.min(500000, Math.round(input?.python ?? 0))),
    html: Math.max(0, Math.min(500000, Math.round(input?.html ?? 0))),
    css: Math.max(0, Math.min(500000, Math.round(input?.css ?? 0))),
  };
}

function normalizeErrorMap(input?: Partial<ErrorCategoryCounts>): ErrorCategoryCounts {
  return {
    syntax: Math.max(0, Math.min(100000, Math.round(input?.syntax ?? 0))),
    runtime: Math.max(0, Math.min(100000, Math.round(input?.runtime ?? 0))),
    logical: Math.max(0, Math.min(100000, Math.round(input?.logical ?? 0))),
    markup: Math.max(0, Math.min(100000, Math.round(input?.markup ?? 0))),
    style: Math.max(0, Math.min(100000, Math.round(input?.style ?? 0))),
  };
}

function sanitizeStringArray(arr: unknown, maxLen: number): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item): item is string => typeof item === 'string' && item.length > 0)
    .map((item) => item.slice(0, 64))
    .slice(0, maxLen);
}

export async function loadOrCreatePlayerProfile(user: User): Promise<PlayerProfileDoc> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const today = getTodayIsoDate();
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const raw = snap.data() as Partial<PlayerProfileDoc>;
      const activeDays = sanitizeStringArray(raw.activeDays, 90);
      if (!activeDays.includes(today)) {
        activeDays.push(today);
      }
      const normalizedDisplayName = (raw.displayName || user.displayName || '').trim().slice(0, 60) || 'Adventurer';
      const normalizedTitle = (raw.title || '').trim().slice(0, 60) || 'Apprentice Debugger';
      const normalized: PlayerProfileDoc = {
        uid: raw.uid || user.uid,
        displayName: normalizedDisplayName,
        email: (raw.email || user.email || '').slice(0, 120),
        title: normalizedTitle,
        activeLanguage: raw.activeLanguage || 'java',
        xp: Math.max(0, Math.min(1000000, Math.round(raw.xp ?? 0))),
        level: Math.max(1, Math.min(100, Math.round(raw.level ?? 1))),
        streak: Math.max(0, Math.min(3650, Math.round(raw.streak ?? 1))),
        lastActiveDate: today,
        completedQuests: sanitizeStringArray(raw.completedQuests, 80),
        defeatedMonsters: sanitizeStringArray(raw.defeatedMonsters, 40),
        unlockedAchievements: sanitizeStringArray(raw.unlockedAchievements, 40),
        completedLessons: sanitizeStringArray(raw.completedLessons, 200),
        bookmarkedLessons: sanitizeStringArray(raw.bookmarkedLessons, 100),
        recentLessons: sanitizeStringArray(raw.recentLessons, 20),
        completedPracticeIds: sanitizeStringArray(raw.completedPracticeIds, 200),
        activeDays: activeDays.slice(-90),
        unlockedSkills: sanitizeStringArray(raw.unlockedSkills, 100),
        masteredSkills: sanitizeStringArray(raw.masteredSkills, 100),
        completedBossStages: sanitizeStringArray(raw.completedBossStages, 200),
        defeatedBosses: sanitizeStringArray(raw.defeatedBosses, 60),
        totalAttempts: Math.max(0, Math.round(raw.totalAttempts ?? 0)),
        successfulRuns: Math.max(0, Math.round(raw.successfulRuns ?? 0)),
        dailyMissionCompleted: Boolean(raw.dailyMissionCompleted),
        languageXp: normalizeLanguageMap(raw.languageXp),
        languageAttempts: normalizeLanguageMap(raw.languageAttempts),
        languageSuccesses: normalizeLanguageMap(raw.languageSuccesses),
        errorCategoryCounts: normalizeErrorMap(raw.errorCategoryCounts),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      };
      if (
        !raw.completedLessons ||
        !raw.errorCategoryCounts ||
        !raw.unlockedSkills ||
        !raw.completedBossStages ||
        !raw.activeDays?.includes(today)
      ) {
        await savePlayerProfileUpdate(user.uid, normalized);
      }
      return normalized;
    }

    const initial: PlayerProfileDoc = {
      uid: user.uid,
      displayName: (user.displayName || '').trim().slice(0, 60) || 'Adventurer',
      email: (user.email || '').slice(0, 120),
      title: 'Apprentice Debugger',
      activeLanguage: 'java',
      xp: 0,
      level: 1,
      streak: 1,
      lastActiveDate: today,
      completedQuests: [],
      defeatedMonsters: [],
      unlockedAchievements: [],
      completedLessons: [],
      bookmarkedLessons: [],
      recentLessons: [],
      completedPracticeIds: [],
      activeDays: [today],
      unlockedSkills: [],
      masteredSkills: [],
      completedBossStages: [],
      defeatedBosses: [],
      totalAttempts: 0,
      successfulRuns: 0,
      dailyMissionCompleted: false,
      languageXp: createZeroLanguageMap(),
      languageAttempts: createZeroLanguageMap(),
      languageSuccesses: createZeroLanguageMap(),
      errorCategoryCounts: createZeroErrorMap(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, initial);
    await syncLeaderboardEntry(initial);
    return initial;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function savePlayerProfileUpdate(
  uid: string,
  profile: PlayerProfileDoc,
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    await updateDoc(ref, {
      displayName: (profile.displayName || '').trim().slice(0, 60) || 'Adventurer',
      title: (profile.title || '').trim().slice(0, 60) || 'Apprentice Debugger',
      activeLanguage: profile.activeLanguage,
      xp: Math.max(0, Math.min(1000000, Math.round(profile.xp))),
      level: Math.max(1, Math.min(100, Math.round(profile.level))),
      streak: Math.max(0, Math.min(3650, Math.round(profile.streak))),
      lastActiveDate: profile.lastActiveDate.slice(0, 20),
      completedQuests: sanitizeStringArray(profile.completedQuests, 80),
      defeatedMonsters: sanitizeStringArray(profile.defeatedMonsters, 40),
      unlockedAchievements: sanitizeStringArray(profile.unlockedAchievements, 40),
      completedLessons: sanitizeStringArray(profile.completedLessons, 200),
      bookmarkedLessons: sanitizeStringArray(profile.bookmarkedLessons, 100),
      recentLessons: sanitizeStringArray(profile.recentLessons, 20),
      completedPracticeIds: sanitizeStringArray(profile.completedPracticeIds, 200),
      activeDays: sanitizeStringArray(profile.activeDays, 90),
      unlockedSkills: sanitizeStringArray(profile.unlockedSkills, 100),
      masteredSkills: sanitizeStringArray(profile.masteredSkills, 100),
      completedBossStages: sanitizeStringArray(profile.completedBossStages, 200),
      defeatedBosses: sanitizeStringArray(profile.defeatedBosses, 60),
      totalAttempts: Math.max(0, Math.round(profile.totalAttempts)),
      successfulRuns: Math.max(0, Math.round(profile.successfulRuns)),
      dailyMissionCompleted: Boolean(profile.dailyMissionCompleted),
      languageXp: normalizeLanguageMap(profile.languageXp),
      languageAttempts: normalizeLanguageMap(profile.languageAttempts),
      languageSuccesses: normalizeLanguageMap(profile.languageSuccesses),
      errorCategoryCounts: normalizeErrorMap(profile.errorCategoryCounts),
      updatedAt: serverTimestamp(),
    });
    await syncLeaderboardEntry(profile);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncLeaderboardEntry(profile: PlayerProfileDoc): Promise<void> {
  const path = `leaderboard/${profile.uid}`;
  const ref = doc(db, 'leaderboard', profile.uid);
  try {
    const existing = await getDoc(ref);
    const payload = {
      uid: profile.uid,
      displayName: (profile.displayName || '').trim().slice(0, 60) || 'Adventurer',
      title: (profile.title || '').trim().slice(0, 60) || 'Apprentice Debugger',
      level: Math.max(1, Math.min(100, Math.round(profile.level))),
      xp: Math.max(0, Math.min(1000000, Math.round(profile.xp))),
      monstersDefeated: Math.max(0, Math.min(100, profile.defeatedMonsters.length)),
      updatedAt: serverTimestamp(),
    };
    if (existing.exists()) {
      await updateDoc(ref, {
        displayName: payload.displayName,
        title: payload.title,
        level: payload.level,
        xp: payload.xp,
        monstersDefeated: payload.monstersDefeated,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function toSortableMillis(value: Timestamp | string | unknown): number {
  if (!value) return 0;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (typeof value === 'object' && value !== null) {
    const maybeTs = value as { toMillis?: () => number; seconds?: number };
    if (typeof maybeTs.toMillis === 'function') {
      return maybeTs.toMillis();
    }
    if (typeof maybeTs.seconds === 'number') {
      return maybeTs.seconds * 1000;
    }
  }
  return 0;
}

function sanitizeSafeId(raw: string | undefined, fallback: string): string {
  const cleaned = (raw || '').replace(/[^a-zA-Z0-9_-]/g, '-').replace(/^-+|-+$/g, '').slice(0, 64);
  return cleaned || fallback;
}

export async function loadJournalEntries(uid: string): Promise<JournalEntryDoc[]> {
  const path = `users/${uid}/journal`;
  try {
    // Query only on userId (matching security rules) without orderBy to avoid requiring a composite index
    const q = query(
      collection(db, 'users', uid, 'journal'),
      where('userId', '==', uid),
      limit(100),
    );
    const snap = await getDocs(q);
    const entries = snap.docs.map((d) => {
      const raw = d.data() as Partial<JournalEntryDoc>;
      return {
        id: d.id,
        userId: raw.userId || uid,
        language: raw.language || 'java',
        topic: raw.topic || 'General Debugging',
        questId: raw.questId || 'general',
        kingdomId: raw.kingdomId || 'syntax-forest',
        monsterId: raw.monsterId || 'syntax-goblin',
        monsterName: raw.monsterName || 'Bug Encounter',
        errorCategory: raw.errorCategory || 'syntax',
        buggyCode: raw.buggyCode || '',
        correctedCode: raw.correctedCode || '',
        explanation: raw.explanation || '',
        lessonLearned: raw.lessonLearned || '',
        personalNote: raw.personalNote || '',
        status: raw.status || 'study',
        createdAt: raw.createdAt,
      };
    });
    entries.sort((a, b) => toSortableMillis(b.createdAt) - toSortableMillis(a.createdAt));
    return entries.slice(0, 50);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addJournalEntry(
  uid: string,
  entry: Omit<JournalEntryDoc, 'id' | 'userId' | 'createdAt'>,
): Promise<string> {
  const path = `users/${uid}/journal`;
  try {
    const docRef = await addDoc(collection(db, 'users', uid, 'journal'), {
      userId: uid,
      language: entry.language,
      topic: (entry.topic || '').trim().slice(0, 80) || 'General Debugging',
      questId: sanitizeSafeId(entry.questId, 'general'),
      kingdomId: sanitizeSafeId(entry.kingdomId, 'syntax-forest'),
      monsterId: sanitizeSafeId(entry.monsterId, 'syntax-goblin'),
      monsterName: (entry.monsterName || '').trim().slice(0, 80) || 'Bug Encounter',
      errorCategory: entry.errorCategory,
      buggyCode: (entry.buggyCode || '').trim().slice(0, 8000) || '// saved example',
      correctedCode: (entry.correctedCode || '').trim().slice(0, 8000) || '// saved example',
      explanation: (entry.explanation || '').trim().slice(0, 1000) || 'Saved study entry',
      lessonLearned: (entry.lessonLearned || '').trim().slice(0, 1000) || 'Key programming concept',
      personalNote: (entry.personalNote || '').slice(0, 1000),
      status: entry.status,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteJournalEntry(uid: string, entryId: string): Promise<void> {
  const path = `users/${uid}/journal/${entryId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'journal', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadLeaderboardEntries(): Promise<LeaderboardEntryDoc[]> {
  const path = 'leaderboard';
  try {
    const q = query(
      collection(db, 'leaderboard'),
      where('xp', '>=', 0),
      orderBy('xp', 'desc'),
      limit(20),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LeaderboardEntryDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
