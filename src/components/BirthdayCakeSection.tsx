import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Flame, RotateCcw, Wind } from 'lucide-react';
import { musicEngine } from '../utils/musicEngine';

type CakeState = 'lit' | 'blowing' | 'blown';

const CANDLE_POSITIONS: ReadonlyArray<{ x: number; y: number; height: number; stripe: string; delay: number }> = [
  { x: 108, y: 80, height: 38, stripe: '#f2b8c7', delay: 0 },
  { x: 142, y: 69, height: 42, stripe: '#e59fb2', delay: 110 },
  { x: 180, y: 64, height: 46, stripe: '#d97f97', delay: 220 },
  { x: 218, y: 69, height: 42, stripe: '#e59fb2', delay: 330 },
  { x: 252, y: 80, height: 38, stripe: '#f2b8c7', delay: 440 },
];

export function BirthdayCakeSection() {
  const [cakeState, setCakeState] = useState<CakeState>('lit');
  const [extinguished, setExtinguished] = useState<boolean[]>([false, false, false, false, false]);
  const [smokeVisible, setSmokeVisible] = useState<boolean[]>([false, false, false, false, false]);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleBlowOut = () => {
    if (cakeState !== 'lit') return;
    clearTimers();
    setCakeState('blowing');

    CANDLE_POSITIONS.forEach((candle, idx) => {
      const tOut = window.setTimeout(() => {
        setExtinguished((prev) => {
          const next = [...prev];
          next[idx] = true;
          return next;
        });
        setSmokeVisible((prev) => {
          const next = [...prev];
          next[idx] = true;
          return next;
        });

        // Gently clear smoke wisp after rising briefly
        const tSmoke = window.setTimeout(() => {
          setSmokeVisible((prev) => {
            const next = [...prev];
            next[idx] = false;
            return next;
          });
        }, 1650);
        timersRef.current.push(tSmoke);
      }, candle.delay);
      timersRef.current.push(tOut);
    });

    const tDone = window.setTimeout(() => {
      setCakeState('blown');
      musicEngine.playWishChime();
    }, 820);
    timersRef.current.push(tDone);
  };

  const handleRelight = () => {
    if (cakeState === 'blowing') return;
    clearTimers();
    setSmokeVisible([false, false, false, false, false]);
    setExtinguished([false, false, false, false, false]);
    setCakeState('lit');
  };

  return (
    <section
      id="cake"
      className="relative overflow-x-clip bg-gradient-to-b from-[#fbf2f4]/80 via-[#fdf8f5] to-[#fcf9f5] px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#e2c2ca] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#e2c2ca] to-transparent"
      />

      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-medium text-[#8c6a73] sm:text-sm">
          یک لحظه شیرین
          <span aria-hidden="true" className="mx-2 text-[#c69a58]">
            ·
          </span>
          آرزوی تولد
        </p>

        <h2
          style={{ textWrap: 'balance' }}
          className="mt-2 font-display-fa text-[clamp(2rem,4.6vw,3.15rem)] font-bold leading-tight text-[#361c24]"
        >
          یک آرزوی قشنگ برای مامان
        </h2>

        {/* Real Procedural 3D SVG/CSS Birthday Cake */}
        <div
          className={`cake-stage mx-auto mt-8 sm:mt-10 ${cakeState === 'lit' ? 'cake-is-lit' : cakeState === 'blowing' ? 'cake-is-blowing' : 'cake-is-blown'}`}
        >
          {/* Warm soft halo cast by the glowing candles */}
          <div className="cake-candlelight-halo" aria-hidden="true" />

          <svg
            viewBox="0 0 360 300"
            role="img"
            aria-label={
              cakeState === 'blown'
                ? 'کیک تولد صورتی و کرم با شمع‌های خاموش‌شده'
                : 'کیک تولد صورتی و کرم با پنج شمع روشن'
            }
            className="relative z-10 mx-auto h-auto w-full max-w-[360px] overflow-visible drop-shadow-[0_18px_32px_rgba(132,62,82,0.14)]"
          >
            <defs>
              <linearGradient id="plateGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fffdf9" />
                <stop offset="65%" stopColor="#f3e6e1" />
                <stop offset="100%" stopColor="#e2cdd0" />
              </linearGradient>
              <linearGradient id="plateRim" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#e6c8ce" />
                <stop offset="50%" stopColor="#fffaf5" />
                <stop offset="100%" stopColor="#d8aeb8" />
              </linearGradient>
              <linearGradient id="tierBottomBody" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#e2a5b5" />
                <stop offset="28%" stopColor="#f6cdd7" />
                <stop offset="60%" stopColor="#f9dde4" />
                <stop offset="100%" stopColor="#d691a4" />
              </linearGradient>
              <linearGradient id="tierBottomTop" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff8f4" />
                <stop offset="100%" stopColor="#f3d6dd" />
              </linearGradient>
              <linearGradient id="tierTopBody" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#eedfd3" />
                <stop offset="30%" stopColor="#fffaf3" />
                <stop offset="66%" stopColor="#fffdf9" />
                <stop offset="100%" stopColor="#e5cec4" />
              </linearGradient>
              <linearGradient id="tierTopTop" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fffef9" />
                <stop offset="100%" stopColor="#f7e3e7" />
              </linearGradient>
              <linearGradient id="dripCream" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fffef9" />
                <stop offset="100%" stopColor="#f5e6e0" />
              </linearGradient>
              <linearGradient id="dripPink" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f9dce3" />
                <stop offset="100%" stopColor="#e7a5b6" />
              </linearGradient>
              <linearGradient id="pedestalGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#e4cdd2" />
                <stop offset="45%" stopColor="#fffaf6" />
                <stop offset="100%" stopColor="#d8bcc3" />
              </linearGradient>
              <radialGradient id="flameGlow" cx="50%" cy="55%" r="55%">
                <stop offset="0%" stopColor="#fff6c7" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#ffbe64" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#ff9b54" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Ground shadow under pedestal */}
            <ellipse cx="180" cy="279" rx="118" ry="12" fill="rgba(128,62,80,0.16)" />

            {/* Pedestal Foot & Stem */}
            <ellipse cx="180" cy="272" rx="64" ry="11" fill="url(#pedestalGrad)" stroke="#dfc4ca" strokeWidth="1" />
            <path d="M164 242 C164 256 154 264 146 270 L214 270 C206 264 196 256 196 242 Z" fill="url(#pedestalGrad)" />

            {/* Porcelain Cake Plate */}
            <ellipse cx="180" cy="240" rx="142" ry="26" fill="url(#plateGrad)" stroke="url(#plateRim)" strokeWidth="2.5" />
            <ellipse cx="180" cy="236" rx="134" ry="21" fill="none" stroke="rgba(198,154,88,0.36)" strokeWidth="1" />

            {/* ================= BOTTOM TIER (Blush Pink) ================= */}
            <path
              d="M66 168 L66 226 A114 22 0 0 0 294 226 L294 168 Z"
              fill="url(#tierBottomBody)"
            />
            <ellipse cx="180" cy="168" rx="114" ry="22" fill="url(#tierBottomTop)" />

            {/* Cream Icing Drips around bottom tier */}
            <path
              d="M66 168 C68 188 80 198 84 198 C90 198 92 182 100 183 C108 184 108 206 117 206 C125 206 126 186 135 186 C144 186 146 200 155 200 C163 200 166 188 176 188 C185 188 188 212 197 212 C206 212 208 189 217 189 C226 189 228 203 236 203 C244 203 247 186 256 186 C264 186 268 198 276 198 C284 198 292 182 294 168 A114 22 0 0 1 66 168Z"
              fill="url(#dripCream)"
            />

            {/* Soft pearl frosting border along bottom base */}
            {Array.from({ length: 19 }).map((_, i) => {
              const angle = (Math.PI * i) / 18;
              const px = 180 - Math.cos(angle) * 110;
              const py = 225 + Math.sin(angle) * 20;
              return (
                <circle
                  key={`bpearl-${i}`}
                  cx={px}
                  cy={py}
                  r="5.2"
                  fill="#fffaf5"
                  stroke="#edd2d8"
                  strokeWidth="0.7"
                />
              );
            })}

            {/* Delicate small embossed hearts on bottom tier */}
            {[114, 180, 246].map((hx, i) => (
              <path
                key={`heart-${i}`}
                d={`M${hx} ${i === 1 ? 228 : 221} c-3-4 -9-3 -9 2 c0 5 9 9 9 9 c0 0 9-4 9-9 c0-5 -6-6 -9-2z`}
                fill="#c85371"
                opacity="0.88"
                transform={`translate(0 ${i === 1 ? -11 : -10}) scale(0.9)`}
                style={{ transformOrigin: `${hx}px ${i === 1 ? 220 : 213}px` }}
              />
            ))}

            {/* Small sculpted pink roses resting on bottom tier rim */}
            {[
              { x: 84, y: 171, c1: '#e48ba2', c2: '#f6cad6' },
              { x: 274, y: 170, c1: '#e48ba2', c2: '#f6cad6' },
              { x: 102, y: 180, c1: '#f5d999', c2: '#fff6de' },
              { x: 256, y: 179, c1: '#d86c88', c2: '#f5b8c8' },
            ].map((rose, i) => (
              <g key={`brose-${i}`} transform={`translate(${rose.x} ${rose.y})`}>
                <ellipse cx="-8" cy="3" rx="6" ry="3.2" transform="rotate(-24 -8 3)" fill="#89ad8f" />
                <ellipse cx="8" cy="3" rx="6" ry="3.2" transform="rotate(24 8 3)" fill="#7ca282" />
                <circle cx="0" cy="0" r="8.2" fill={rose.c1} />
                <circle cx="-2.5" cy="-1.5" r="4.5" fill={rose.c2} opacity="0.88" />
                <circle cx="2.5" cy="1.2" r="3.6" fill={rose.c1} />
                <path d="M-2.2 -0.5 C-1 -3.4 3.4 -2.2 2 1.2" stroke="#fff8f6" strokeWidth="1" fill="none" strokeLinecap="round" />
              </g>
            ))}

            {/* ================= TOP TIER (Warm Ivory Cream) ================= */}
            <path
              d="M96 98 L96 154 A84 18 0 0 0 264 154 L264 98 Z"
              fill="url(#tierTopBody)"
            />
            <ellipse cx="180" cy="98" rx="84" ry="18" fill="url(#tierTopTop)" />

            {/* Soft Blush Icing Drips around top tier */}
            <path
              d="M96 98 C98 114 108 124 114 124 C121 124 122 110 130 110 C138 110 140 128 148 128 C156 128 159 112 168 112 C177 112 180 132 188 132 C196 132 199 114 208 114 C216 114 218 126 226 126 C234 126 237 112 246 112 C254 112 260 118 264 98 A84 18 0 0 1 96 98Z"
              fill="url(#dripPink)"
            />

            {/* Cream pearl piping between tiers */}
            {Array.from({ length: 15 }).map((_, i) => {
              const angle = (Math.PI * i) / 14;
              const px = 180 - Math.cos(angle) * 82;
              const py = 154 + Math.sin(angle) * 16;
              return (
                <circle
                  key={`tpearl-${i}`}
                  cx={px}
                  cy={py}
                  r="4.2"
                  fill="#fffaf5"
                  stroke="#edd2d8"
                  strokeWidth="0.65"
                />
              );
            })}

            {/* Centerpiece front rose cluster & delicate heart on top tier */}
            <g transform="translate(180 156)">
              <ellipse cx="-14" cy="2" rx="7" ry="3.5" transform="rotate(-18 -14 2)" fill="#89ad8f" />
              <ellipse cx="14" cy="2" rx="7" ry="3.5" transform="rotate(18 14 2)" fill="#7ca282" />
              <circle cx="-10" cy="0" r="6.8" fill="#f3bfd0" />
              <circle cx="10" cy="0" r="6.8" fill="#f7d59f" />
              <circle cx="0" cy="-2" r="8.8" fill="#cf5674" />
              <circle cx="-2.2" cy="-3.5" r="4.5" fill="#f5b8c8" opacity="0.88" />
              <circle cx="1.8" cy="-1.2" r="3.2" fill="#b83e5d" />
            </g>

            {/* ================= CANDLES, FLAMES & SMOKE ================= */}
            {CANDLE_POSITIONS.map((c, idx) => {
              const topY = c.y - c.height;
              const isOut = extinguished[idx];
              const showSmoke = smokeVisible[idx];

              return (
                <g key={`candle-${idx}`}>
                  {/* Soft wax holder ring */}
                  <ellipse cx={c.x} cy={c.y + 1.5} rx="6.5" ry="2.6" fill="#f4d8df" />

                  {/* Striped blush & ivory candle shaft */}
                  <rect
                    x={c.x - 4.8}
                    y={topY}
                    width="9.6"
                    height={c.height}
                    rx="3"
                    fill="#fffaf5"
                    stroke="#ead2d8"
                    strokeWidth="0.6"
                  />
                  {/* Delicate diagonal blush stripes */}
                  <g fill={c.stripe} opacity="0.85">
                    <path d={`M${c.x - 4.5} ${topY + 8} L${c.x + 4.5} ${topY + 3} L${c.x + 4.5} ${topY + 8} L${c.x - 4.5} ${topY + 13} Z`} />
                    <path d={`M${c.x - 4.5} ${topY + 20} L${c.x + 4.5} ${topY + 15} L${c.x + 4.5} ${topY + 20} L${c.x - 4.5} ${topY + 25} Z`} />
                    {c.height > 40 && (
                      <path d={`M${c.x - 4.5} ${topY + 32} L${c.x + 4.5} ${topY + 27} L${c.x + 4.5} ${topY + 32} L${c.x - 4.5} ${topY + 37} Z`} />
                    )}
                  </g>

                  {/* Tiny wick */}
                  <line
                    x1={c.x}
                    y1={topY}
                    x2={c.x}
                    y2={topY - 6}
                    stroke={isOut ? '#4e3b3f' : '#6c4936'}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />

                  {/* Glowing Flame */}
                  <g
                    className={`candle-flame-group ${isOut ? 'candle-flame-out' : 'candle-flame-live'}`}
                    style={
                      {
                        transformOrigin: `${c.x}px ${topY - 5}px`,
                        '--flicker-delay': `${idx * 0.19}s`,
                      } as CSSProperties
                    }
                  >
                    <circle cx={c.x} cy={topY - 14} r="18" fill="url(#flameGlow)" />
                    <path
                      d={`M${c.x} ${topY - 26} C${c.x + 7.2} ${topY - 16} ${c.x + 6.5} ${topY - 6} ${c.x} ${topY - 5} C${c.x - 6.5} ${topY - 6} ${c.x - 7.2} ${topY - 16} ${c.x} ${topY - 26} Z`}
                      fill="#ffaa42"
                    />
                    <path
                      d={`M${c.x} ${topY - 21} C${c.x + 4} ${topY - 14} ${c.x + 3.6} ${topY - 7.5} ${c.x} ${topY - 6.5} C${c.x - 3.6} ${topY - 7.5} ${c.x - 4} ${topY - 14} ${c.x} ${topY - 21} Z`}
                      fill="#fff6c2"
                    />
                  </g>

                  {/* Short delicate smoke wisp rising on extinguish */}
                  {showSmoke && (
                    <g className="candle-smoke-wisp" style={{ transformOrigin: `${c.x}px ${topY - 6}px` }}>
                      <path
                        d={`M${c.x} ${topY - 6} C${c.x - 6} ${topY - 18} ${c.x + 7} ${topY - 30} ${c.x - 3} ${topY - 46}`}
                        fill="none"
                        stroke="rgba(166, 152, 156, 0.72)"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      <circle cx={c.x + 2} cy={topY - 32} r="4" fill="rgba(186, 174, 178, 0.45)" />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Prompt Below Cake */}
        <p className="mt-4 font-display-fa text-2xl font-medium text-[#5e2d3b] sm:text-[1.7rem]">
          {cakeState === 'blown' ? 'آرزویت بدرخشد، مادر نازنینم' : 'مامان جان، وقت آرزو کردنه!'}
        </p>

        {/* Interactive Blow-Out / Relight Button */}
        <div className="mt-6 flex flex-col items-center gap-4">
          {cakeState !== 'blown' ? (
            <button
              type="button"
              onClick={handleBlowOut}
              disabled={cakeState === 'blowing'}
              className="inline-flex h-12 min-w-[216px] items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#a33450] via-[#b84460] to-[#c95671] px-7 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(163,52,80,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(163,52,80,0.32)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b84460] whitespace-nowrap cursor-pointer"
            >
              <Wind className="h-4 w-4" aria-hidden="true" />
              <span>{cakeState === 'blowing' ? 'در حال خاموش شدن...' : 'خاموش کردن شمع‌ها'}</span>
            </button>
          ) : (
            <div
              role="status"
              aria-live="polite"
              className="reveal-message-card w-full max-w-xl rounded-3xl bg-[#fffcfa]/92 px-6 py-7 shadow-[0_18px_46px_rgba(148,66,86,0.12)] backdrop-blur-sm sm:px-10 sm:py-8"
            >
              <div className="mb-3 flex items-center justify-center text-[#c69a58]" aria-hidden="true">
                <Flame className="h-5 w-5 opacity-60" />
              </div>
              <p className="font-display-fa text-[clamp(1.6rem,3.8vw,2.25rem)] font-bold leading-[1.6] text-[#361c24]">
                امیدوارم تمام آرزوهای قشنگت به حقیقت تبدیل بشن.
                <span aria-hidden="true" className="mr-1.5 inline-block text-[0.86em]">
                  ❤️
                </span>
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleRelight}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#dfbcc4] bg-white/85 px-4 text-xs font-medium text-[#68464f] transition-colors hover:border-[#b84460]/50 hover:text-[#361c24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b84460] whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>روشن کردن دوباره شمع‌ها</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
