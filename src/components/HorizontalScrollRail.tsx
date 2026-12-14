import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HorizontalScrollRailProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerRight?: React.ReactNode;
  ariaLabel: string;
  itemCount?: number;
  className?: string;
  trackClassName?: string;
  scrollStepRatio?: number;
  showScrollCue?: boolean;
  children: React.ReactNode;
}

export const HorizontalScrollRail: React.FC<HorizontalScrollRailProps> = ({
  title,
  subtitle,
  headerRight,
  ariaLabel,
  itemCount,
  className = '',
  trackClassName = '',
  scrollStepRatio = 0.78,
  showScrollCue = true,
  children,
}) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const suppressNextClickRef = useRef(false);

  const updateScrollBounds = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScroll - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    updateScrollBounds();
    const rafId = window.requestAnimationFrame(updateScrollBounds);

    const onScroll = () => updateScrollBounds();
    el.addEventListener('scroll', onScroll, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => updateScrollBounds());
      ro.observe(el);
    } else {
      window.addEventListener('resize', updateScrollBounds);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', onScroll);
      ro?.disconnect();
      window.removeEventListener('resize', updateScrollBounds);
    };
  }, [updateScrollBounds, itemCount]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const ds = dragStateRef.current;
      const el = scrollerRef.current;
      if (!ds.active || !el) return;

      const dx = e.clientX - ds.startX;
      if (!ds.moved && Math.abs(dx) > 6) {
        ds.moved = true;
        suppressNextClickRef.current = true;
        setIsDragging(true);
      }

      if (ds.moved) {
        e.preventDefault();
        el.scrollLeft = ds.startScrollLeft - dx;
      }
    };

    const onMouseUp = () => {
      if (!dragStateRef.current.active) return;
      const wasMoved = dragStateRef.current.moved;
      dragStateRef.current.active = false;
      dragStateRef.current.moved = false;
      setIsDragging(false);

      if (wasMoved) {
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 40);
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, option, [data-no-drag="true"]')) {
      return;
    }
    const el = scrollerRef.current;
    if (!el) return;

    suppressNextClickRef.current = false;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressNextClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressNextClickRef.current = false;
    }
  };

  const scrollByDirection = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(240, Math.round(el.clientWidth * scrollStepRatio));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const hasOverflow = canScrollLeft || canScrollRight;
  const hasHeaderContent = Boolean(title || subtitle || headerRight);

  return (
    <div className={`space-y-3.5 ${className}`}>
      {(hasHeaderContent || hasOverflow) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            {title}
            {subtitle}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 ml-auto">
            {headerRight}

            {hasOverflow && (
              <div className="flex items-center gap-1.5">
                {showScrollCue && (
                  <span className="hidden md:inline text-[11px] text-[#8E9B8C] mr-1">
                    Drag or scroll
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => scrollByDirection(-1)}
                  disabled={!canScrollLeft}
                  aria-label={`Scroll ${ariaLabel} left`}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                    canScrollLeft
                      ? 'border-[#334335] bg-[#131B15] text-[#EAE4D3] hover:border-[#9FE870] hover:text-[#9FE870] cursor-pointer'
                      : 'border-[#1E2720] bg-[#0E1310] text-[#4C594C] cursor-not-allowed'
                  }`}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByDirection(1)}
                  disabled={!canScrollRight}
                  aria-label={`Scroll ${ariaLabel} right`}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                    canScrollRight
                      ? 'border-[#334335] bg-[#131B15] text-[#EAE4D3] hover:border-[#E5A93C] hover:text-[#E5A93C] cursor-pointer'
                      : 'border-[#1E2720] bg-[#0E1310] text-[#4C594C] cursor-not-allowed'
                  }`}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="relative">
        {/* Soft edge fade cues indicating additional off-screen items */}
        {canScrollLeft && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#0B0F0D]/80 to-transparent"
          />
        )}
        {canScrollRight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#0B0F0D]/85 to-transparent"
          />
        )}

        <div
          ref={scrollerRef}
          role="region"
          aria-label={ariaLabel}
          onMouseDown={handleMouseDown}
          onClickCapture={handleClickCapture}
          className={`dq-horizontal-rail flex items-stretch gap-4 overflow-x-auto overflow-y-hidden pb-2.5 touch-pan-x ${
            isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
          } ${trackClassName}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
