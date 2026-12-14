import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock,
  CheckCircle2,
  Compass,
  Swords,
  BookOpen,
  Unlock,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Crown,
  X,
  ArrowRight,
  Sparkles,
  Map as MapIcon,
} from 'lucide-react';
import { ART_ASSETS, KINGDOMS, Kingdom, KingdomId } from '../data/gameWorld';
import { ALL_QUESTS } from '../data/multiLangQuests';
import { getBossByKingdom, getBossLanguageProgress } from '../data/bossBattles';
import { LANGUAGE_ADAPTERS, LANGUAGE_LIST } from '../engine/languageAdapters';
import { LanguageId } from '../engine/types';
import { KingdomArtwork } from './FantasyArt';
import {
  AnimatedCompassRose,
  KingdomCrestIcon,
  KingdomLandmarkMarker,
  LeySegment,
  MapBiomeAtmosphereLayer,
  MapPathwaysLayer,
} from './WorldMapLayers';

interface WorldMapViewProps {
  activeLanguage: LanguageId;
  onChangeLanguage: (lang: LanguageId) => void;
  completedQuests: string[];
  completedBossStages?: string[];
  onEnterKingdomQuests: (kingdomId: KingdomId) => void;
  onLaunchQuestBattle: (questId: string) => void;
  onLaunchBossBattle?: (kingdomId: KingdomId, lang?: LanguageId) => void;
}

const WORLD_WIDTH = 1600;
const WORLD_HEIGHT = 1000;
const MIN_ZOOM_FACTOR = 0.88;
const MAX_ZOOM_FACTOR = 2.85;

export const WorldMapView: React.FC<WorldMapViewProps> = ({
  activeLanguage,
  onChangeLanguage,
  completedQuests,
  completedBossStages = [],
  onEnterKingdomQuests,
  onLaunchQuestBattle,
  onLaunchBossBattle,
}) => {
  const [selectedId, setSelectedId] = useState<KingdomId>('syntax-forest');
  const [hoveredId, setHoveredId] = useState<KingdomId | null>(null);
  const [freeExplore, setFreeExplore] = useState(false);
  const [realmModalOpen, setRealmModalOpen] = useState(false);
  const [portalTransitioning, setPortalTransitioning] = useState(false);
  const [wheelZoomEnabled, setWheelZoomEnabled] = useState(false);
  const [showMobileMiniMap, setShowMobileMiniMap] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });

  // Compute optimal overview fit scale so 100% of the continent fits cleanly
  const fitScale = useMemo(() => {
    const { width, height } = viewportSize;
    if (width <= 0 || height <= 0) return 0.65;
    return Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT) * 0.96;
  }, [viewportSize]);

  const [camera, setCamera] = useState<{ x: number; y: number; zoom: number }>({
    x: 0,
    y: 0,
    zoom: 0.65,
  });
  const cameraRef = useRef(camera);
  cameraRef.current = camera;

  const hasAutoFittedRef = useRef(false);
  const fitScaleRef = useRef(fitScale);
  fitScaleRef.current = fitScale;

  // Measure viewport dimensions with ResizeObserver
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewportSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) {
            setViewportSize({ width, height });
          }
        }
      });
      ro.observe(el);
      return () => ro.disconnect();
    }

    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Automatically calibrate overview zoom on first real DOM measurement & keep zoom within bounds on resize
  useEffect(() => {
    if (viewportSize.width <= 0 || viewportSize.height <= 0) return;
    if (!hasAutoFittedRef.current) {
      hasAutoFittedRef.current = true;
      setCamera({ x: 0, y: 0, zoom: fitScale });
      return;
    }
    const minZ = fitScale * MIN_ZOOM_FACTOR;
    const maxZ = fitScale * MAX_ZOOM_FACTOR;
    setCamera((prev) => {
      const nextZoom = Math.max(minZ, Math.min(maxZ, prev.zoom));
      if (Math.abs(nextZoom - prev.zoom) > 0.001) {
        return { ...prev, zoom: nextZoom };
      }
      return prev;
    });
  }, [fitScale, viewportSize.width, viewportSize.height]);

  const langConfig = LANGUAGE_ADAPTERS[activeLanguage];

  const getKingdomStats = useCallback(
    (kingdomId: KingdomId) => {
      const kQuests = ALL_QUESTS.filter(
        (q) => q.kingdomId === kingdomId && q.language === activeLanguage,
      );
      const done = kQuests.filter((q) => completedQuests.includes(q.id)).length;
      const pct = kQuests.length > 0 ? Math.round((done / kQuests.length) * 100) : 100;
      const hasBoss = kQuests.some((q) => q.isBoss);
      const bossQuest = kQuests.find((q) => q.isBoss);
      return { total: kQuests.length, done, pct, quests: kQuests, hasBoss, bossQuest };
    },
    [activeLanguage, completedQuests],
  );

  const getPrerequisiteInfo = useCallback(
    (kingdom: Kingdom): { unlocked: boolean; requirementText: string } => {
      if (freeExplore || kingdom.order === 1) {
        return { unlocked: true, requirementText: 'Entry Realm — Always Open' };
      }
      const prevKingdom = KINGDOMS.find((k) => k.order === kingdom.order - 1);
      if (!prevKingdom) {
        return { unlocked: true, requirementText: '' };
      }
      const prevStats = getKingdomStats(prevKingdom.id);
      if (prevStats.total === 0) {
        return {
          unlocked: true,
          requirementText: `Open (${langConfig.name} skips ${prevKingdom.name})`,
        };
      }
      const unlocked = prevStats.done >= 1;
      return {
        unlocked,
        requirementText: unlocked
          ? `Unlocked via ${prevKingdom.name}`
          : `Complete 1 ${langConfig.name} mission in ${prevKingdom.name} (or enable Free Explore)`,
      };
    },
    [freeExplore, getKingdomStats, langConfig.name],
  );

  const frontierKingdom = useMemo(() => {
    const firstIncomplete = KINGDOMS.find((k) => {
      const s = getKingdomStats(k.id);
      const { unlocked } = getPrerequisiteInfo(k);
      return unlocked && s.total > 0 && s.done < s.total;
    });
    return firstIncomplete || KINGDOMS[0];
  }, [getKingdomStats, getPrerequisiteInfo]);

  const selectedKingdom = KINGDOMS.find((k) => k.id === selectedId) || KINGDOMS[0];
  const selectedStats = getKingdomStats(selectedKingdom.id);
  const selectedPrereq = getPrerequisiteInfo(selectedKingdom);
  const selectedBoss = getBossByKingdom(selectedKingdom.id);
  const selectedBossProg = getBossLanguageProgress(
    selectedBoss.id,
    activeLanguage,
    completedBossStages,
  );

  const leyPaths: LeySegment[] = useMemo(
    () =>
      KINGDOMS.slice(0, -1).map((k, idx) => {
        const next = KINGDOMS[idx + 1];
        const stats = getKingdomStats(k.id);
        const nextPrereq = getPrerequisiteInfo(next);
        return {
          from: k.mapPosition,
          to: next.mapPosition,
          restored: stats.total === 0 || stats.done >= stats.total,
          unlocked: nextPrereq.unlocked,
        };
      }),
    [getKingdomStats, getPrerequisiteInfo],
  );

  // Clamp pan cleanly so the continent never vanishes off-screen
  const clampCameraPan = useCallback(
    (rawX: number, rawY: number, zoom: number) => {
      const scaledW = WORLD_WIDTH * zoom;
      const scaledH = WORLD_HEIGHT * zoom;
      const { width: vw, height: vh } = viewportSize;
      const overflowX = Math.max(0, (scaledW - vw) / 2);
      const overflowY = Math.max(0, (scaledH - vh) / 2);
      const maxX = overflowX + 48;
      const maxY = overflowY + 36;
      return {
        x: Math.max(-maxX, Math.min(maxX, rawX)),
        y: Math.max(-maxY, Math.min(maxY, rawY)),
      };
    },
    [viewportSize],
  );

  const zoomAtViewportPoint = useCallback(
    (targetZoom: number, clientX?: number, clientY?: number) => {
      const el = viewportRef.current;
      const minZ = fitScaleRef.current * MIN_ZOOM_FACTOR;
      const maxZ = fitScaleRef.current * MAX_ZOOM_FACTOR;
      const clampedZoom = Math.max(minZ, Math.min(maxZ, targetZoom));

      setCamera((prev) => {
        if (Math.abs(clampedZoom - prev.zoom) < 0.0005) return prev;
        let anchorX = 0;
        let anchorY = 0;

        if (el && clientX !== undefined && clientY !== undefined) {
          const rect = el.getBoundingClientRect();
          anchorX = clientX - rect.left - rect.width / 2;
          anchorY = clientY - rect.top - rect.height / 2;
        }

        const ratio = clampedZoom / prev.zoom;
        const nextRawX = anchorX - (anchorX - prev.x) * ratio;
        const nextRawY = anchorY - (anchorY - prev.y) * ratio;
        const clamped = clampCameraPan(nextRawX, nextRawY, clampedZoom);
        return { x: clamped.x, y: clamped.y, zoom: clampedZoom };
      });
    },
    [clampCameraPan],
  );

  const adjustZoomFactor = useCallback(
    (multiplier: number) => {
      setWheelZoomEnabled(true);
      zoomAtViewportPoint(cameraRef.current.zoom * multiplier);
    },
    [zoomAtViewportPoint],
  );

  const fitToScreen = useCallback(() => {
    setCamera({ x: 0, y: 0, zoom: fitScaleRef.current });
  }, []);

  const resetCamera = useCallback(() => {
    setCamera({ x: 0, y: 0, zoom: fitScaleRef.current });
  }, []);

  const centerOnWorldPercent = useCallback(
    (pctX: number, pctY: number, desiredZoom?: number) => {
      const targetZoom = desiredZoom ?? cameraRef.current.zoom;
      const minZ = fitScaleRef.current * MIN_ZOOM_FACTOR;
      const maxZ = fitScaleRef.current * MAX_ZOOM_FACTOR;
      const z = Math.max(minZ, Math.min(maxZ, targetZoom));

      const worldOffsetX = ((50 - pctX) / 100) * WORLD_WIDTH * z;
      const worldOffsetY = ((50 - pctY) / 100) * WORLD_HEIGHT * z;
      const clamped = clampCameraPan(worldOffsetX, worldOffsetY, z);
      setCamera({ x: clamped.x, y: clamped.y, zoom: z });
    },
    [clampCameraPan],
  );

  const focusKingdom = useCallback(
    (kingdom: Kingdom) => {
      setSelectedId(kingdom.id);
      setWheelZoomEnabled(true);
      const focusZoom = Math.max(cameraRef.current.zoom, fitScaleRef.current * 1.38);
      centerOnWorldPercent(kingdom.mapPosition.x, kingdom.mapPosition.y, focusZoom);
    },
    [centerOnWorldPercent],
  );

  const triggerCinematicEnterKingdom = (kingdom?: Kingdom) => {
    const target = kingdom || selectedKingdom;
    focusKingdom(target);
    setPortalTransitioning(true);
    setTimeout(() => {
      setPortalTransitioning(false);
      setRealmModalOpen(true);
    }, 340);
  };

  // Non-passive Wheel listener: supports pinch-to-zoom (ctrlKey) at all times and mouse-wheel zoom when map is active
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      const isPinch = e.ctrlKey || e.metaKey;
      if (!isPinch && !wheelZoomEnabled) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();

      if (isPinch || Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
        const zoomStep = isPinch
          ? Math.exp(-e.deltaY * 0.01)
          : e.deltaY < 0
          ? 1.12
          : 0.89;
        zoomAtViewportPoint(cameraRef.current.zoom * zoomStep, e.clientX, e.clientY);
      } else if (Math.abs(e.deltaX) > 2) {
        setCamera((prev) => {
          const clamped = clampCameraPan(prev.x - e.deltaX, prev.y - e.deltaY, prev.zoom);
          return { ...prev, x: clamped.x, y: clamped.y };
        });
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [wheelZoomEnabled, zoomAtViewportPoint, clampCameraPan]);

  // Multi-pointer drag & touch pinch-to-zoom tracking
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const gestureStartRef = useRef<{
    mode: 'none' | 'pan' | 'pinch';
    startX: number;
    startY: number;
    origCamX: number;
    origCamY: number;
    origZoom: number;
    origDist: number;
  }>({
    mode: 'none',
    startX: 0,
    startY: 0,
    origCamX: 0,
    origCamY: 0,
    origZoom: 1,
    origDist: 0,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setWheelZoomEnabled(true);
    if ((e.target as HTMLElement).closest('button')) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 1) {
      setIsDragging(true);
      gestureStartRef.current = {
        mode: 'pan',
        startX: e.clientX,
        startY: e.clientY,
        origCamX: cameraRef.current.x,
        origCamY: cameraRef.current.y,
        origZoom: cameraRef.current.zoom,
        origDist: 0,
      };
    } else if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      setIsDragging(true);
      gestureStartRef.current = {
        mode: 'pinch',
        startX: midX,
        startY: midY,
        origCamX: cameraRef.current.x,
        origCamY: cameraRef.current.y,
        origZoom: cameraRef.current.zoom,
        origDist: Math.max(10, dist),
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const gesture = gestureStartRef.current;
    if (gesture.mode === 'pan' && activePointersRef.current.size === 1) {
      const dx = e.clientX - gesture.startX;
      const dy = e.clientY - gesture.startY;
      const clamped = clampCameraPan(
        gesture.origCamX + dx,
        gesture.origCamY + dy,
        cameraRef.current.zoom,
      );
      setCamera((prev) => ({ ...prev, x: clamped.x, y: clamped.y }));
    } else if (gesture.mode === 'pinch' && activePointersRef.current.size >= 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;

      const minZ = fitScaleRef.current * MIN_ZOOM_FACTOR;
      const maxZ = fitScaleRef.current * MAX_ZOOM_FACTOR;
      const nextZoom = Math.max(
        minZ,
        Math.min(maxZ, gesture.origZoom * (dist / gesture.origDist)),
      );

      const el = viewportRef.current;
      let anchorX = 0;
      let anchorY = 0;
      if (el) {
        const rect = el.getBoundingClientRect();
        anchorX = midX - rect.left - rect.width / 2;
        anchorY = midY - rect.top - rect.height / 2;
      }

      const ratio = nextZoom / gesture.origZoom;
      const nextRawX = anchorX - (anchorX - gesture.origCamX) * ratio;
      const nextRawY = anchorY - (anchorY - gesture.origCamY) * ratio;
      const clamped = clampCameraPan(nextRawX, nextRawY, nextZoom);
      setCamera({ x: clamped.x, y: clamped.y, zoom: nextZoom });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size === 0) {
      setIsDragging(false);
      gestureStartRef.current.mode = 'none';
    }
  };

  // Compute live viewport rectangle percentage for Mini-Map
  const miniMapViewportRect = useMemo(() => {
    if (viewportSize.width <= 0 || viewportSize.height <= 0) {
      return { left: 0, top: 0, width: 100, height: 100 };
    }
    const visibleW = viewportSize.width / Math.max(0.05, camera.zoom);
    const visibleH = viewportSize.height / Math.max(0.05, camera.zoom);
    const centerWorldX = WORLD_WIDTH / 2 - camera.x / Math.max(0.05, camera.zoom);
    const centerWorldY = WORLD_HEIGHT / 2 - camera.y / Math.max(0.05, camera.zoom);

    const leftPct = ((centerWorldX - visibleW / 2) / WORLD_WIDTH) * 100;
    const topPct = ((centerWorldY - visibleH / 2) / WORLD_HEIGHT) * 100;
    const widthPct = (visibleW / WORLD_WIDTH) * 100;
    const heightPct = (visibleH / WORLD_HEIGHT) * 100;

    return {
      left: Math.max(0, Math.min(96, leftPct)),
      top: Math.max(0, Math.min(96, topPct)),
      width: Math.max(8, Math.min(100 - Math.max(0, leftPct), widthPct)),
      height: Math.max(8, Math.min(100 - Math.max(0, topPct), heightPct)),
    };
  }, [camera, viewportSize]);

  const handleMiniMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const clickPctX = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
    const clickPctY = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    const targetZoom = Math.max(cameraRef.current.zoom, fitScaleRef.current * 1.25);
    centerOnWorldPercent(clickPctX, clickPctY, targetZoom);
  };

  const displayZoomPct =
    viewportSize.width <= 0
      ? 100
      : Math.round((camera.zoom / Math.max(0.05, fitScale)) * 100);

  return (
    <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 py-7 space-y-5 xl:pr-14">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="font-label text-xs font-semibold tracking-[0.22em] text-[#E5A93C] uppercase">
            Interactive Fantasy Cartography · {langConfig.name} ({langConfig.realmTitle})
          </p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
            World Map of the Six Kingdoms
          </h2>
          <p className="mt-1.5 text-sm text-[#A3B1A0] max-w-2xl">
            Survey the entire Codeverse continent, zoom into ancient landmarks, or click any kingdom crest to inspect its trials and awaken its portal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Filter map progress by language"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-[#2C382E] bg-[#111713] p-1"
          >
            {LANGUAGE_LIST.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onChangeLanguage(l.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeLanguage === l.id
                    ? 'bg-[#212E24] text-[#9FE870]'
                    : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setFreeExplore((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              freeExplore
                ? 'border-[#9FE870]/60 bg-[#18261B] text-[#9FE870]'
                : 'border-[#2E3A2F] bg-[#141A15] text-[#A3B1A0] hover:text-[#EAE4D3]'
            }`}
          >
            <Unlock className="h-3.5 w-3.5" />
            {freeExplore ? 'All Realms Open' : 'Free Explore'}
          </button>
        </div>
      </div>

      {/* Quick 6-Kingdom Continent Bar (Horizontal Rail on mobile/tablet, 6-col on desktop) */}
      <div className="dq-horizontal-rail flex lg:grid lg:grid-cols-6 gap-2.5 overflow-x-auto pb-1.5 lg:pb-0 touch-pan-x">
        {KINGDOMS.map((k) => {
          const s = getKingdomStats(k.id);
          const { unlocked } = getPrerequisiteInfo(k);
          const active = selectedId === k.id;
          const restored = s.total > 0 && s.pct === 100;
          return (
            <button
              key={k.id}
              type="button"
              onClick={() => focusKingdom(k)}
              className={`min-w-[168px] lg:min-w-0 shrink-0 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                active
                  ? 'border-[#9FE870] bg-[#162319] shadow-[0_0_16px_rgba(159,232,112,0.16)]'
                  : restored
                  ? 'border-[#36503A] bg-[#121D15] hover:border-[#9FE870]/70'
                  : 'border-[#283329] bg-[#111713] hover:border-[#E5A93C]/60'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] text-[#E5A93C] tabular-nums">
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <KingdomCrestIcon kingdomId={k.id} className="h-3.5 w-3.5" />
                  0{k.order}
                </span>
                {restored ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#9FE870]" />
                ) : !unlocked ? (
                  <Lock className="h-3 w-3 text-[#7D8A7C]" />
                ) : (
                  <span className="text-[#9FE870] font-mono">{s.done}/{s.total}</span>
                )}
              </div>
              <div className="mt-1 font-display text-xs font-bold text-[#EAE4D3] truncate">
                {k.name}
              </div>
              <div className="text-[10px] text-[#95A494] truncate">
                {s.total === 0 ? 'Concept Realm' : `${s.pct}% Restored`}
              </div>
            </button>
          );
        })}
      </div>

      {/* FULL-WIDTH PANORAMIC FANTASY CONTINENT MAP STAGE */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          setWheelZoomEnabled(false);
          setIsDragging(false);
          activePointersRef.current.clear();
          gestureStartRef.current.mode = 'none';
        }}
        className="relative w-full h-[400px] sm:h-[520px] lg:h-[600px] xl:h-[640px] rounded-2xl border-2 border-[#384537] bg-[#090D0B] overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.65)] select-none touch-none cursor-grab active:cursor-grabbing"
      >
        {/* Ornamental Antique Gold & Emerald Cartographic Corner Brackets */}
        <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
          <div className="absolute inset-2 rounded-xl border border-[#E5A93C]/20" />
          <svg viewBox="0 0 40 40" className="absolute top-1.5 left-1.5 h-6 w-6 text-[#E5A93C]/55">
            <path d="M2 24V2H24M6 16V6H16" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <svg viewBox="0 0 40 40" className="absolute top-1.5 right-1.5 h-6 w-6 text-[#E5A93C]/55">
            <path d="M38 24V2H16M34 16V6H24" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <svg viewBox="0 0 40 40" className="absolute bottom-1.5 left-1.5 h-6 w-6 text-[#E5A93C]/55">
            <path d="M2 16V38H24M6 24V34H16" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <svg viewBox="0 0 40 40" className="absolute bottom-1.5 right-1.5 h-6 w-6 text-[#E5A93C]/55">
            <path d="M38 16V38H16M34 24V34H24" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>

        {/* Top-Left Precision Camera Controls */}
        <div className="absolute top-3.5 left-3.5 z-30 flex flex-wrap items-center gap-1 rounded-xl border border-[#344235] bg-[#0B0F0D]/92 p-1.5 backdrop-blur-md shadow-xl">
          <button
            type="button"
            onClick={() => adjustZoomFactor(1.22)}
            aria-label="Zoom in map"
            title="Zoom In"
            className="p-2 rounded-lg text-[#EAE4D3] hover:bg-[#1C251E] hover:text-[#9FE870] transition-colors cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => adjustZoomFactor(0.82)}
            aria-label="Zoom out map"
            title="Zoom Out"
            className="p-2 rounded-lg text-[#EAE4D3] hover:bg-[#1C251E] hover:text-[#9FE870] transition-colors cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={fitToScreen}
            aria-label="Fit entire world to screen"
            title="Fit Entire World"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#EAE4D3] hover:bg-[#1C251E] hover:text-[#9FE870] transition-colors cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5 text-[#9FE870]" />
            <span className="hidden sm:inline">Fit World</span>
          </button>
          <button
            type="button"
            onClick={resetCamera}
            aria-label="Reset zoom and center map"
            title="Reset Overview"
            className="p-2 rounded-lg text-[#EAE4D3] hover:bg-[#1C251E] hover:text-[#E5A93C] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <span className="px-2 font-mono text-[11px] font-semibold text-[#E5A93C] tabular-nums border-l border-[#263127]">
            {displayZoomPct}%
          </span>
        </div>

        {/* Top-Right Animated Cartographic Compass Rose */}
        <div className="absolute top-3.5 right-3.5 z-30 flex items-center gap-2.5">
          <div className="hidden md:block rounded-lg border border-[#2C382E] bg-[#0B0F0D]/88 px-3 py-1.5 text-[11px] text-[#A3B1A0] backdrop-blur-sm">
            {wheelZoomEnabled
              ? 'Scroll or pinch to zoom · Drag to pan'
              : 'Click map to enable wheel zoom · Drag to pan'}
          </div>
          <AnimatedCompassRose onResetNorth={resetCamera} />
        </div>

        {/* Bottom-Left Map Legend */}
        <div className="absolute bottom-3.5 left-3.5 z-30 hidden sm:flex items-center gap-4 rounded-xl border border-[#2D3A2E] bg-[#0B0F0D]/90 px-3.5 py-2 text-[11px] text-[#B5C0B2] backdrop-blur-md">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#9FE870]" />
            Restored
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E5A93C]" />
            Unlocked
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3 w-3 text-[#7D8A7C]" />
            Locked
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Crown className="h-3 w-3 text-[#D47B3E]" />
            Boss
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-[#9FE870] bg-[#16271A]" />
            Your Hero
          </span>
        </div>

        {/* Mobile Mini-Map Toggle Button */}
        <button
          type="button"
          onClick={() => setShowMobileMiniMap((v) => !v)}
          aria-label="Toggle mini-map"
          className="sm:hidden absolute bottom-3.5 right-3.5 z-30 inline-flex items-center gap-1.5 rounded-lg border border-[#344235] bg-[#0B0F0D]/92 px-3 py-2 text-xs font-semibold text-[#EAE4D3]"
        >
          <MapIcon className="h-3.5 w-3.5 text-[#E5A93C]" />
          Mini-Map
        </button>

        {/* Bottom-Right Responsive Interactive Mini-Map (Never Cropped Outside Viewport) */}
        <div
          className={`${
            showMobileMiniMap ? 'block' : 'hidden sm:block'
          } absolute bottom-14 sm:bottom-3.5 right-3.5 z-30 w-40 md:w-48 max-w-[calc(100%-1.75rem)] rounded-xl border border-[#3B4A3C] bg-[#090D0B]/94 p-2.5 backdrop-blur-md shadow-2xl`}
        >
          <div className="flex items-center justify-between text-[10px] font-label tracking-[0.14em] uppercase text-[#E5A93C] mb-1.5">
            <span>Continent Radar</span>
            <button
              type="button"
              onClick={fitToScreen}
              className="text-[9px] font-sans tracking-normal normal-case text-[#9FE870] hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div
            onClick={handleMiniMapClick}
            role="presentation"
            className="relative aspect-[16/10] w-full rounded-lg bg-[#111913] border border-[#283529] overflow-hidden cursor-crosshair"
          >
            <img
              src={ART_ASSETS.worldMap}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover opacity-35 pointer-events-none"
            />

            {/* Mini-Map Kingdom Route Connections */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {leyPaths.map((seg, i) => (
                <line
                  key={i}
                  x1={seg.from.x}
                  y1={seg.from.y}
                  x2={seg.to.x}
                  y2={seg.to.y}
                  stroke={seg.restored ? '#9FE870' : '#E5A93C'}
                  strokeWidth="1.2"
                  strokeOpacity={seg.restored ? 0.7 : 0.35}
                />
              ))}
            </svg>

            {/* Live Camera Viewport Rectangle */}
            <div
              className="pointer-events-none absolute border border-[#E5A93C]/90 bg-[#E5A93C]/10 rounded-[2px] transition-all duration-150"
              style={{
                left: `${miniMapViewportRect.left}%`,
                top: `${miniMapViewportRect.top}%`,
                width: `${miniMapViewportRect.width}%`,
                height: `${miniMapViewportRect.height}%`,
              }}
            />

            {/* Mini-Map Kingdom Nodes */}
            {KINGDOMS.map((k) => {
              const s = getKingdomStats(k.id);
              const { unlocked } = getPrerequisiteInfo(k);
              const restored = s.total > 0 && s.pct === 100;
              const active = selectedId === k.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    focusKingdom(k);
                  }}
                  title={k.name}
                  style={{ left: `${k.mapPosition.x}%`, top: `${k.mapPosition.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform cursor-pointer ${
                    active ? 'h-3 w-3 ring-2 ring-[#EAE4D3] z-10' : 'h-2.5 w-2.5 hover:scale-125'
                  } ${
                    restored ? 'bg-[#9FE870]' : unlocked ? 'bg-[#E5A93C]' : 'bg-[#566357]'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Portal Transition Flash when Entering Kingdom */}
        <AnimatePresence>
          {portalTransitioning && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              style={{
                background:
                  'radial-gradient(circle at center, rgba(159,232,112,0.34) 0%, rgba(11,15,13,0.84) 55%, #0B0F0D 100%)',
              }}
              className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center"
            >
              <div className="text-center">
                <p className="font-label text-xs tracking-[0.26em] text-[#E5A93C] uppercase">
                  Opening Realm Portal
                </p>
                <div className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
                  {selectedKingdom.name}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CENTERED CANONICAL 1600x1000 WORLD STAGE */}
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
          <div
            style={{
              width: `${WORLD_WIDTH}px`,
              height: `${WORLD_HEIGHT}px`,
              transform: `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.zoom})`,
              transformOrigin: 'center center',
              transition: isDragging
                ? 'none'
                : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="relative shrink-0 will-change-transform"
          >
            {/* Layer 1: High-Detail Fantasy Continent Base Artwork */}
            <img
              src={ART_ASSETS.worldMap}
              alt="Hand-painted fantasy continent of the six kingdoms of the Codeverse"
              referrerPolicy="no-referrer"
              draggable={false}
              className="h-full w-full object-cover pointer-events-none"
            />

            {/* Layer 2 & 3: Independent Animated Environmental Layers */}
            <MapBiomeAtmosphereLayer hoveredId={hoveredId} selectedId={selectedId} />

            {/* Layer 4: Glowing Carved Progression Pathways */}
            <MapPathwaysLayer leyPaths={leyPaths} />

            {/* Layer 5: Current Player Position Avatar Marker */}
            <div
              style={{
                left: `${Math.min(93, frontierKingdom.mapPosition.x + 5.2)}%`,
                top: `${Math.max(9, frontierKingdom.mapPosition.y - 7.2)}%`,
              }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center animate-float-slow"
            >
              <div className="h-9 w-9 rounded-full border-2 border-[#9FE870] overflow-hidden bg-[#101612] shadow-[0_0_20px_rgba(159,232,112,0.75)]">
                <img
                  src={ART_ASSETS.debuggerAvatar}
                  alt="Your Debugger position"
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="mt-0.5 rounded bg-[#0B0F0D]/92 px-2 py-0.5 font-mono text-[10px] font-bold text-[#9FE870] border border-[#9FE870]/50 whitespace-nowrap shadow">
                You
              </span>
            </div>

            {/* Layer 6: Interactive Fantasy RPG Kingdom Markers */}
            {KINGDOMS.map((kingdom) => {
              const stats = getKingdomStats(kingdom.id);
              const { unlocked, requirementText } = getPrerequisiteInfo(kingdom);
              const boss = getBossByKingdom(kingdom.id);
              const bossProg = getBossLanguageProgress(
                boss.id,
                activeLanguage,
                completedBossStages,
              );

              return (
                <KingdomLandmarkMarker
                  key={kingdom.id}
                  kingdom={kingdom}
                  done={stats.done}
                  total={stats.total}
                  langName={langConfig.name}
                  unlocked={unlocked}
                  requirementText={requirementText}
                  hasBoss={stats.hasBoss || bossProg.totalCount > 0}
                  bossDefeated={bossProg.defeated}
                  isSelected={selectedId === kingdom.id}
                  isHovered={hoveredId === kingdom.id}
                  onSelect={() => {
                    if (selectedId === kingdom.id) {
                      triggerCinematicEnterKingdom(kingdom);
                    } else {
                      focusKingdom(kingdom);
                    }
                  }}
                  onEnterModal={() => triggerCinematicEnterKingdom(kingdom)}
                  onHoverChange={(hovered) =>
                    setHoveredId(hovered ? kingdom.id : (cur) => (cur === kingdom.id ? null : cur))
                  }
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* SELECTED KINGDOM CHRONICLE & MISSION DISPATCH DECK (Zero Empty Space Below Map) */}
      <div className="rounded-2xl border border-[#2C382E] bg-[#111713] overflow-hidden shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Column: Selected Biome Artwork & Lore */}
          <div className="lg:col-span-5 relative min-h-[260px] flex flex-col justify-end overflow-hidden border-b lg:border-b-0 lg:border-r border-[#242F26]">
            <KingdomArtwork
              kingdomId={selectedKingdom.id}
              restored={selectedStats.total > 0 && selectedStats.pct === 100}
              className="absolute inset-0 h-full w-full"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(11,15,13,0.18) 0%, rgba(11,15,13,0.62) 46%, rgba(11,15,13,0.96) 100%)',
              }}
            />

            <div className="relative z-10 p-6 sm:p-7 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#E5A93C]">
                <span className="font-semibold">
                  {selectedKingdom.subtitle} · {selectedKingdom.difficulty}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#CBD6C8]">{selectedKingdom.atmosphere}</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
                {selectedKingdom.name}
              </h3>
              <p className="text-xs font-semibold text-[#9FE870]">{selectedKingdom.topic}</p>
              <p className="text-sm text-[#C3CEBF] leading-relaxed">{selectedKingdom.lore}</p>

              <div className="pt-3 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => triggerCinematicEnterKingdom(selectedKingdom)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-4 py-2.5 text-xs font-bold text-[#0B0F0D] hover:bg-[#f2b84c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  Enter Kingdom
                </button>
                <button
                  type="button"
                  onClick={() => onEnterKingdomQuests(selectedKingdom.id)}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#3A4A3C] bg-[#141D16]/90 px-4 py-2.5 text-xs font-semibold text-[#EAE4D3] hover:border-[#9FE870] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="h-4 w-4 text-[#9FE870]" />
                  Kingdom Missions
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Missions, Boss Encounter & Restoration Meter */}
          <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              {!selectedPrereq.unlocked && (
                <div className="rounded-xl border border-[#D47B3E]/45 bg-[#201611] p-3.5 text-xs text-[#EAE4D3]">
                  <span className="font-semibold text-[#D47B3E] block mb-0.5">
                    Kingdom Sealed
                  </span>
                  {selectedPrereq.requirementText}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                  <span className="text-[#A3B1A0]">
                    {langConfig.name} Realm Restoration Progress
                  </span>
                  <span className="font-mono font-bold text-[#9FE870]">
                    {selectedStats.done}/{selectedStats.total} Quests ({selectedStats.pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#1C241E] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6EAE49] to-[#9FE870] transition-all duration-500"
                    style={{ width: `${selectedStats.pct}%` }}
                  />
                </div>
              </div>

              {selectedStats.quests.length === 0 ? (
                <div className="rounded-xl border border-[#2B372D] bg-[#161E18] p-4 text-xs text-[#B5C0B2] leading-relaxed">
                  {langConfig.name} focuses on semantic markup, styling, and layouts rather than{' '}
                  {selectedKingdom.topic.toLowerCase()}. Switch to Java, JavaScript, or Python above to battle in this kingdom.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedStats.quests.map((q) => {
                    const done = completedQuests.includes(q.id);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        disabled={!selectedPrereq.unlocked}
                        onClick={() => onLaunchQuestBattle(q.id)}
                        className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                          selectedPrereq.unlocked
                            ? 'border-[#29352B] bg-[#161E18] hover:border-[#E5A93C]/70 cursor-pointer'
                            : 'border-[#212822] bg-[#111512] opacity-55 cursor-not-allowed'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs text-[#E5A93C]">
                            <span>{q.codeName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-[#9FE870] tabular-nums">
                              {q.xpReward} XP
                            </span>
                            {q.isBoss && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#D47B3E] font-semibold">Boss</span>
                              </>
                            )}
                          </div>
                          <div className="mt-0.5 text-sm font-semibold text-[#EAE4D3] truncate">
                            {q.title}
                          </div>
                        </div>
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-[#9FE870] shrink-0" />
                        ) : (
                          <Swords className="h-4 w-4 text-[#E5A93C] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#222D24] flex flex-wrap items-center gap-3">
              {selectedStats.quests.length > 0 && (
                <button
                  type="button"
                  disabled={!selectedPrereq.unlocked}
                  onClick={() => onLaunchQuestBattle(selectedStats.quests[0].id)}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    selectedPrereq.unlocked
                      ? 'bg-[#9FE870] text-[#0B0F0D] hover:bg-[#b1f087] cursor-pointer'
                      : 'bg-[#222A23] text-[#6E7A6D] cursor-not-allowed'
                  }`}
                >
                  <Compass className="h-4 w-4" />
                  Launch {selectedKingdom.name} Battle
                </button>
              )}

              {onLaunchBossBattle && (
                <button
                  type="button"
                  onClick={() => onLaunchBossBattle(selectedKingdom.id, activeLanguage)}
                  className={`inline-flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedBossProg.defeated
                      ? 'border-[#9FE870]/50 bg-[#132217] text-[#9FE870] hover:bg-[#192D1E]'
                      : 'border-[#E5A93C]/65 bg-[#201A10] text-[#E5A93C] hover:bg-[#2A2214]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Crown className="h-4 w-4 shrink-0" />
                    <span>Boss: {selectedBoss.name}</span>
                  </span>
                  <span className="font-mono text-[11px] tabular-nums">
                    {selectedBossProg.defeated ? 'Restored' : `${selectedBossProg.bossHp}% HP`}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Kingdom Detail Entry Modal */}
      <AnimatePresence>
        {realmModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-sm"
            onClick={() => setRealmModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#334235] bg-[#111713] shadow-2xl"
            >
              <div className="relative">
                <KingdomArtwork
                  kingdomId={selectedKingdom.id}
                  restored={selectedStats.total > 0 && selectedStats.pct === 100}
                  className="h-60 w-full"
                />
                <button
                  type="button"
                  onClick={() => setRealmModalOpen(false)}
                  aria-label="Close kingdom details"
                  className="absolute top-4 right-4 rounded-lg border border-[#39473A] bg-[#0B0F0D]/85 p-2 text-[#EAE4D3] hover:text-[#9FE870] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-4 left-6 right-6">
                  <div className="text-xs font-label tracking-[0.2em] uppercase text-[#E5A93C]">
                    {selectedKingdom.subtitle} · {selectedKingdom.atmosphere}
                  </div>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
                    {selectedKingdom.name}
                  </h2>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <p className="text-sm text-[#CBD4C6] leading-relaxed">{selectedKingdom.lore}</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-[#232E25] py-4 text-xs">
                  <div>
                    <div className="text-[#A3B1A0]">Core Discipline</div>
                    <div className="mt-1 font-semibold text-[#9FE870]">{selectedKingdom.topic}</div>
                  </div>
                  <div>
                    <div className="text-[#A3B1A0]">Realm Difficulty</div>
                    <div className="mt-1 font-semibold text-[#EAE4D3]">
                      {selectedKingdom.difficulty}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#A3B1A0]">{langConfig.name} Restoration</div>
                    <div className="mt-1 font-mono font-semibold text-[#E5A93C] tabular-nums">
                      {selectedStats.done}/{selectedStats.total} Missions ({selectedStats.pct}%)
                    </div>
                  </div>
                </div>

                {selectedStats.quests.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-display text-lg font-semibold text-[#EAE4D3]">
                      {langConfig.name} Missions &amp; Guardians
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedStats.quests.map((q) => {
                        const done = completedQuests.includes(q.id);
                        return (
                          <div
                            key={q.id}
                            className="rounded-xl border border-[#28342A] bg-[#161E18] p-4 flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-center justify-between text-xs text-[#E5A93C]">
                                <span>
                                  {q.codeName} ·{' '}
                                  <span className="font-mono text-[#9FE870] tabular-nums">
                                    {q.xpReward} XP
                                  </span>
                                </span>
                                <span className={done ? 'text-[#9FE870]' : 'text-[#A3B1A0]'}>
                                  {done
                                    ? 'Completed'
                                    : q.isBoss
                                    ? 'Boss Battle'
                                    : q.difficulty}
                                </span>
                              </div>
                              <div className="mt-1 font-display text-base font-bold text-[#EAE4D3]">
                                {q.title}
                              </div>
                              <p className="mt-1 text-xs text-[#A3B1A0] line-clamp-2">
                                {q.objective}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={!selectedPrereq.unlocked}
                              onClick={() => {
                                setRealmModalOpen(false);
                                onLaunchQuestBattle(q.id);
                              }}
                              className={`mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
                                selectedPrereq.unlocked
                                  ? 'bg-[#9FE870] text-[#0B0F0D] hover:bg-[#b2f088] cursor-pointer'
                                  : 'bg-[#212822] text-[#788477] cursor-not-allowed'
                              }`}
                            >
                              {done ? 'Replay Mission' : 'Enter Battle'}
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  {onLaunchBossBattle && (
                    <button
                      type="button"
                      onClick={() => {
                        setRealmModalOpen(false);
                        onLaunchBossBattle(selectedKingdom.id, activeLanguage);
                      }}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#E5A93C]/65 bg-[#211B11] px-4 py-2 text-xs font-semibold text-[#E5A93C] hover:bg-[#2B2214] cursor-pointer"
                    >
                      <Crown className="h-4 w-4" />
                      Challenge {selectedBoss.name} ({selectedBossProg.clearedCount}/4)
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setRealmModalOpen(false);
                      onEnterKingdomQuests(selectedKingdom.id);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#344437] bg-[#18211A] px-4 py-2 text-xs font-semibold text-[#EAE4D3] hover:border-[#9FE870] cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4 text-[#9FE870]" />
                    Open Concept Study Path
                  </button>
                  <button
                    type="button"
                    onClick={() => setRealmModalOpen(false)}
                    className="rounded-lg bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#0B0F0D] hover:bg-[#f2b84c] cursor-pointer"
                  >
                    Return to Map
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
