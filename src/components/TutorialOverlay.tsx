import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { TutorialHintStatus, TutorialStep } from '../data/tutorial';

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface TutorialOverlayProps {
  step: TutorialStep | null;
  stepIndex: number;
  totalSteps: number;
  hintStatus: TutorialHintStatus | null;
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
}

const VIEWPORT_MARGIN = 12;
const CARD_GAP = 14;
const CARD_MAX_WIDTH = 360;

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({
  step,
  stepIndex,
  totalSteps,
  hintStatus,
  onNext,
  onBack,
  onSkip,
}) => {
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [cardSize, setCardSize] = useState<{ width: number; height: number }>({
    width: CARD_MAX_WIDTH,
    height: 220,
  });
  const [viewport, setViewport] = useState<{ width: number; height: number }>({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });
  const cardRef = useRef<HTMLDivElement>(null);
  const lastScrolledStepId = useRef<string | null>(null);

  const measureTarget = useCallback(
    (allowScroll: boolean) => {
      if (!step) {
        setRect(null);
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setViewport({ width: vw, height: vh });

      if (!step.targetSelector) {
        setRect(null);
        return;
      }

      const candidates = Array.from(
        document.querySelectorAll(step.targetSelector)
      ) as HTMLElement[];
      const el = candidates.find((node) => {
        const b = node.getBoundingClientRect();
        return b.width > 0 && b.height > 0;
      });
      if (!el) {
        setRect(null);
        return;
      }

      const box = el.getBoundingClientRect();

      if (allowScroll) {
        const isClippedTop = box.top < 78;
        const isClippedBottom = box.bottom > vh - 120;
        const isVeryTall = box.height > vh * 0.58;
        if (isClippedTop || isClippedBottom) {
          el.scrollIntoView({
            behavior: 'smooth',
            block: isVeryTall ? 'start' : 'center',
          });
        }
      }

      const updated = el.getBoundingClientRect();
      const pad = step.padding ?? 8;
      const top = Math.max(4, updated.top - pad);
      const left = Math.max(4, updated.left - pad);
      const right = Math.min(vw - 4, updated.right + pad);
      const bottom = Math.min(vh - 4, updated.bottom + pad);
      setRect({
        top,
        left,
        width: Math.max(0, right - left),
        height: Math.max(0, bottom - top),
      });
    },
    [step]
  );

  // Measure target when step changes (and retry briefly after tab switches)
  useEffect(() => {
    if (!step) {
      setRect(null);
      lastScrolledStepId.current = null;
      return;
    }

    const shouldScroll = lastScrolledStepId.current !== step.id;
    lastScrolledStepId.current = step.id;

    let rafId = 0;
    const t1 = window.setTimeout(() => measureTarget(shouldScroll), 60);
    const t2 = window.setTimeout(() => measureTarget(false), 260);
    const t3 = window.setTimeout(() => measureTarget(false), 520);

    rafId = window.requestAnimationFrame(() => measureTarget(shouldScroll));

    const handleSync = () => measureTarget(false);
    window.addEventListener('resize', handleSync);
    window.addEventListener('scroll', handleSync, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('resize', handleSync);
      window.removeEventListener('scroll', handleSync, true);
    };
  }, [step, measureTarget]);

  // Measure callout card height/width for non-overlapping placement
  useLayoutEffect(() => {
    if (!cardRef.current || !step) return;
    const box = cardRef.current.getBoundingClientRect();
    if (box.width > 0 && box.height > 0) {
      setCardSize({ width: box.width, height: box.height });
    }
  }, [step, hintStatus?.text, viewport.width]);

  // Allow Escape to skip tutorial cleanly
  useEffect(() => {
    if (!step) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSkip();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [step, onSkip]);

  if (!step) return null;

  const isMobile = viewport.width < 640;

  // Compute callout position so it avoids covering the spotlighted target
  const cardStyle: React.CSSProperties = (() => {
    const maxWidth = Math.min(CARD_MAX_WIDTH, viewport.width - VIEWPORT_MARGIN * 2);

    if (!rect) {
      return {
        top: Math.max(VIEWPORT_MARGIN, (viewport.height - cardSize.height) / 2),
        left: Math.max(VIEWPORT_MARGIN, (viewport.width - maxWidth) / 2),
        width: maxWidth,
      };
    }

    if (isMobile) {
      const targetCenterY = rect.top + rect.height / 2;
      const dockTop = targetCenterY > viewport.height * 0.54;
      return {
        left: VIEWPORT_MARGIN,
        right: VIEWPORT_MARGIN,
        ...(dockTop
          ? { top: Math.max(72, VIEWPORT_MARGIN) }
          : { bottom: VIEWPORT_MARGIN }),
      };
    }

    const spaceBelow = viewport.height - (rect.top + rect.height) - VIEWPORT_MARGIN;
    const spaceAbove = rect.top - VIEWPORT_MARGIN;
    const spaceRight = viewport.width - (rect.left + rect.width) - VIEWPORT_MARGIN;
    const spaceLeft = rect.left - VIEWPORT_MARGIN;

    const clampX = (x: number) =>
      Math.max(VIEWPORT_MARGIN, Math.min(viewport.width - maxWidth - VIEWPORT_MARGIN, x));
    const clampY = (y: number) =>
      Math.max(VIEWPORT_MARGIN, Math.min(viewport.height - cardSize.height - VIEWPORT_MARGIN, y));

    if (spaceBelow >= cardSize.height + CARD_GAP) {
      return {
        top: rect.top + rect.height + CARD_GAP,
        left: clampX(rect.left + rect.width / 2 - maxWidth / 2),
        width: maxWidth,
      };
    }
    if (spaceAbove >= cardSize.height + CARD_GAP) {
      return {
        top: Math.max(VIEWPORT_MARGIN, rect.top - cardSize.height - CARD_GAP),
        left: clampX(rect.left + rect.width / 2 - maxWidth / 2),
        width: maxWidth,
      };
    }
    if (spaceRight >= maxWidth + CARD_GAP) {
      return {
        top: clampY(rect.top + rect.height / 2 - cardSize.height / 2),
        left: rect.left + rect.width + CARD_GAP,
        width: maxWidth,
      };
    }
    if (spaceLeft >= maxWidth + CARD_GAP) {
      return {
        top: clampY(rect.top + rect.height / 2 - cardSize.height / 2),
        left: Math.max(VIEWPORT_MARGIN, rect.left - maxWidth - CARD_GAP),
        width: maxWidth,
      };
    }

    // Fallback when target fills most of the screen: pin cleanly at bottom-right
    return {
      bottom: VIEWPORT_MARGIN,
      right: VIEWPORT_MARGIN,
      width: maxWidth,
    };
  })();

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === totalSteps - 1;
  const nextText = step.nextLabel ?? (isLast ? 'Done' : 'Next');

  // Four dimmed regions create a true interactive hole around the spotlight target
  const backdropColor = 'rgba(12, 6, 10, 0.72)';

  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none"
      aria-live="polite"
    >
      {rect ? (
        <>
          {/* Top dim */}
          <div
            className="fixed left-0 right-0 top-0 pointer-events-auto transition-opacity duration-200"
            style={{
              height: Math.max(0, rect.top),
              backgroundColor: backdropColor,
            }}
          />
          {/* Bottom dim */}
          <div
            className="fixed left-0 right-0 bottom-0 pointer-events-auto transition-opacity duration-200"
            style={{
              top: rect.top + rect.height,
              backgroundColor: backdropColor,
            }}
          />
          {/* Left dim */}
          <div
            className="fixed left-0 pointer-events-auto transition-opacity duration-200"
            style={{
              top: rect.top,
              height: rect.height,
              width: Math.max(0, rect.left),
              backgroundColor: backdropColor,
            }}
          />
          {/* Right dim */}
          <div
            className="fixed right-0 pointer-events-auto transition-opacity duration-200"
            style={{
              top: rect.top,
              height: rect.height,
              left: rect.left + rect.width,
              backgroundColor: backdropColor,
            }}
          />
          {/* Crisp gold spotlight ring (never blocks clicks inside) */}
          <div
            aria-hidden="true"
            className="fixed rounded-2xl pointer-events-none border-2 border-[#F4C653] transition-[transform,opacity] duration-200"
            style={{
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
              boxShadow:
                '0 0 0 4px rgba(244, 198, 83, 0.22), 0 0 28px rgba(244, 198, 83, 0.35)',
            }}
          />
        </>
      ) : (
        <div
          className="fixed inset-0 pointer-events-auto"
          style={{ backgroundColor: backdropColor }}
        />
      )}

      {/* Floating Tutorial Callout Card */}
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby="tutorial-step-title"
        style={cardStyle}
        className="fixed pointer-events-auto rounded-2xl game-board-panel border-2 border-[#F4C653]/85 p-4 sm:p-5 shadow-2xl flex flex-col gap-3 transition-[opacity,transform] duration-200 vault-card-enter"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="text-xs text-[var(--theme-gold-text)] font-medium">
            <span className="font-mono-tabular font-semibold">
              Part {stepIndex + 1} of {totalSteps}
            </span>
            <span className="mx-1.5 opacity-60" aria-hidden="true">
              ·
            </span>
            <span>{step.chapterLabel}</span>
          </div>
          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip tutorial"
            className="p-1 -m-1 rounded-lg text-[var(--theme-text-muted)] hover:text-[var(--theme-heading)] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h3
            id="tutorial-step-title"
            className="font-display text-lg font-semibold text-[var(--theme-heading)] leading-snug"
          >
            {step.title}
          </h3>
          <p className="text-xs sm:text-[13px] text-[var(--theme-text-muted)] mt-1.5 leading-relaxed">
            {step.body}
          </p>
        </div>

        {hintStatus && (
          <div
            className={`text-xs leading-snug flex items-start gap-1.5 pt-2 border-t border-[var(--theme-divider)] ${
              hintStatus.done
                ? 'text-[var(--theme-gold-text)] font-semibold'
                : 'text-[var(--theme-text-soft)]'
            }`}
          >
            {hintStatus.done && <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />}
            <span>{hintStatus.text}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={onSkip}
            className="px-2 py-2 text-xs font-medium text-[var(--theme-text-soft)] hover:text-[var(--theme-heading)] transition-colors whitespace-nowrap shrink-0"
          >
            Skip
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {!isFirst && (
              <button
                type="button"
                onClick={onBack}
                className="min-h-[40px] sm:min-h-[36px] px-3 py-1.5 rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-xs font-semibold text-[var(--theme-text)] inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}
            <button
              type="button"
              onClick={onNext}
              className="min-h-[40px] sm:min-h-[36px] px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#D99B26] to-[#F4C653] hover:from-[#C08519] hover:to-[#E5B842] text-xs font-bold text-[#231412] inline-flex items-center gap-1 transition-colors shadow-md whitespace-nowrap shrink-0"
            >
              <span>{nextText}</span>
              {!isLast && <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
