import { useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { BloomingBouquet } from './BloomingBouquet';

export type GiftStage = 0 | 1 | 2 | 3;

interface GiftBox3DProps {
  stage: GiftStage;
  onAdvance: (originX: number, originY: number) => void;
}

const SPARKLE_MOTES: ReadonlyArray<{ x: string; y: string; size: number; dur: string; delay: string }> = [
  { x: '-78px', y: '-220px', size: 7, dur: '2.9s', delay: '0.1s' },
  { x: '68px', y: '-245px', size: 8, dur: '3.2s', delay: '0.25s' },
  { x: '-22px', y: '-268px', size: 6, dur: '2.6s', delay: '0.4s' },
  { x: '28px', y: '-252px', size: 9, dur: '3.4s', delay: '0.55s' },
  { x: '-104px', y: '-185px', size: 6, dur: '2.8s', delay: '0.7s' },
  { x: '102px', y: '-192px', size: 7, dur: '3.1s', delay: '0.85s' },
  { x: '-46px', y: '-240px', size: 5, dur: '2.5s', delay: '1.05s' },
  { x: '52px', y: '-214px', size: 6, dur: '2.9s', delay: '1.2s' },
];

export function GiftBox3D({ stage, onAdvance }: GiftBox3DProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const lockUntilRef = useRef<number>(0);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const [rippleKey, setRippleKey] = useState(0);

  const triggerAdvance = () => {
    if (stage >= 3) return;
    const now = performance.now();
    // Prevent accidental double-tap / fast Android touch glitches or broken animations
    if (now < lockUntilRef.current) return;
    lockUntilRef.current = now + 520;

    setRippleKey((k) => k + 1);

    const rect = buttonRef.current?.getBoundingClientRect();
    const ox = rect ? (rect.left + rect.width / 2) / window.innerWidth : 0.5;
    const oy = rect ? (rect.top + rect.height * 0.45) / window.innerHeight : 0.58;
    onAdvance(ox, oy);
  };

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (start) {
      const dx = Math.abs(e.clientX - start.x);
      const dy = Math.abs(e.clientY - start.y);
      if (dx > 14 || dy > 14) return;
    }
    triggerAdvance();
  };

  const handlePointerCancel = () => {
    pointerStartRef.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerAdvance();
    }
  };

  const ariaLabel =
    stage === 0
      ? 'جعبه هدیه — لمس اول از سه لمس برای باز کردن'
      : stage === 1
        ? 'جعبه هدیه — لمس دوم از سه لمس برای باز کردن روبان'
        : stage === 2
          ? 'جعبه هدیه — لمس آخر برای باز شدن کامل سورپرایز'
          : 'جعبه هدیه باز شده با دسته‌گل تولد';

  return (
    <div className={`gift-scene gift-stage-${stage}`}>
      {/* Volumetric light rays emanating behind/above the bouquet when open */}
      <div className="gift-light-rays" aria-hidden="true" />

      {/* Warm glowing inner seam */}
      <div className="gift-light-seam" aria-hidden="true" />

      {/* Rising golden motes on stage 3 */}
      {SPARKLE_MOTES.map((mote, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="gift-mote"
          style={
            {
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              '--mote-x': mote.x,
              '--mote-y': mote.y,
              '--mote-dur': mote.dur,
              '--mote-delay': mote.delay,
            } as CSSProperties
          }
        />
      ))}

      {/* Ripple feedback ring on taps 1 & 2 */}
      {rippleKey > 0 && stage < 3 && (
        <span key={rippleKey} aria-hidden="true" className="gift-ripple gift-ripple-active" />
      )}

      {/* Ground shadow beneath the 3D box */}
      <div className="gift-ground-shadow" aria-hidden="true" />

      {/* Grand colorful blooming bouquet emerging cleanly on stage 3 */}
      <BloomingBouquet />

      {/* Interactive 3D Gift Box button */}
      <button
        ref={buttonRef}
        type="button"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onKeyDown={handleKeyDown}
        aria-label={ariaLabel}
        aria-disabled={stage >= 3}
        className={`gift-stage-button ${stage >= 3 ? 'cursor-default' : ''}`}
      >
        <div className="gift-assembly">
          {/* Recessed warm velvet box cavity */}
          <div className="gift-cavity" />

          {/* Back, Left, Right, Bottom, Front faces */}
          <div className="gift-face gift-face-bottom" />
          <div className="gift-face gift-face-back">
            <span className="gift-ribbon-v" />
            <span className="gift-ribbon-h" />
          </div>
          <div className="gift-face gift-face-left">
            <span className="gift-ribbon-v" />
            <span className="gift-ribbon-h" />
          </div>
          <div className="gift-face gift-face-right">
            <span className="gift-ribbon-v" />
            <span className="gift-ribbon-h" />
          </div>
          <div className="gift-face gift-face-front">
            <span className="gift-ribbon-v" />
            <span className="gift-ribbon-h" />
            {/* Small delicate antique-gold wax seal with heart on front face */}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-[#a97c3e]/50 bg-gradient-to-br from-[#fff5dc] via-[#ebd097] to-[#c9974d] text-[#962f49] shadow-[0_3px_10px_rgba(122,74,28,0.28)]"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-[#b84460]/85" aria-hidden="true">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </span>
          </div>

          {/* 3D Hinged/Floating Lid with Satin Ribbons & Sculpted Bow */}
          <div className="gift-lid">
            <div className="lid-face lid-back">
              <span className="lid-ribbon-y" />
            </div>
            <div className="lid-face lid-left">
              <span className="lid-ribbon-y" />
            </div>
            <div className="lid-face lid-right">
              <span className="lid-ribbon-y" />
            </div>
            <div className="lid-face lid-front">
              <span className="lid-ribbon-y" />
            </div>
            <div className="lid-face lid-top">
              <span className="lid-ribbon-x" />
              <span className="lid-ribbon-y" />
              <div className="gift-bow">
                <span className="bow-tail bow-tail-left" />
                <span className="bow-tail bow-tail-right" />
                <span className="bow-loop bow-loop-left" />
                <span className="bow-loop bow-loop-right" />
                <span className="bow-knot" />
              </div>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}
