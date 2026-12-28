import { useCallback, useEffect, useRef, useState } from 'react';
import { Gift, Heart, RotateCcw } from 'lucide-react';
import { BirthdayCakeSection } from './components/BirthdayCakeSection';
import { GiftBox3D } from './components/GiftBox3D';
import type { GiftStage } from './components/GiftBox3D';
import { GratitudeSection } from './components/GratitudeSection';
import { LoveLetterEnvelope } from './components/LoveLetterEnvelope';
import { MusicControl } from './components/MusicControl';
import { PetalCanvas } from './components/PetalCanvas';
import type { PetalBurstEvent } from './components/PetalCanvas';
import { musicEngine } from './utils/musicEngine';

const HERO_BACKDROP = './src/assets/images/hero_floral_backdrop_1798457817105.jpg';
const ROSE_GARLAND = './src/assets/images/rose_corner_garland_1798457817365.jpg';
const TULIP_SPRAY = './src/assets/images/floral_tulip_spray_1798457818018.jpg';

const PERSIAN_STEP = ['۰', '۱', '۲', '۳'];

export default function App() {
  const [giftStage, setGiftStage] = useState<GiftStage>(0);
  const [finaleRainActive, setFinaleRainActive] = useState(false);
  const [showFinalMessage, setShowFinalMessage] = useState(false);
  const [burst, setBurst] = useState<PetalBurstEvent | null>(null);
  const burstCounterRef = useRef(0);
  const finaleTimerRef = useRef<number | null>(null);
  const letterAnchorRef = useRef<HTMLDivElement | null>(null);
  const giftSectionRef = useRef<HTMLElement | null>(null);

  const clearFinaleTimer = () => {
    if (finaleTimerRef.current !== null) {
      window.clearTimeout(finaleTimerRef.current);
      finaleTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearFinaleTimer();
  }, []);

  const triggerBurst = useCallback(
    (kind: PetalBurstEvent['kind'], originX?: number, originY?: number) => {
      burstCounterRef.current += 1;
      setBurst({
        id: burstCounterRef.current,
        kind,
        originX,
        originY,
      });
    },
    []
  );

  const handleStartSurprise = () => {
    // Respect browser autoplay policy: begin music directly on user click
    void musicEngine.play();
    document.getElementById('gratitude')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    triggerBurst('soft', 0.5, 0.45);
  };

  const handleAdvanceGift = useCallback(
    (originX: number, originY: number) => {
      setGiftStage((prev) => {
        if (prev >= 3) return prev;
        const next = (prev + 1) as GiftStage;

        // Ensure soft music starts gently if not already playing on user tap
        if (!musicEngine.getState().isPlaying) {
          void musicEngine.play();
        }
        musicEngine.playStageChime(next as 1 | 2 | 3);

        if (next === 1) {
          triggerBurst('soft', originX, originY);
        } else if (next === 2) {
          triggerBurst('warm', originX, originY);
        } else if (next === 3) {
          triggerBurst('celebration', originX, originY);
          // Start the special pink/white/cream rose-petal rain & fade in final message
          // ONLY after the gift box opens and the bouquet blooms upward
          clearFinaleTimer();
          finaleTimerRef.current = window.setTimeout(() => {
            setFinaleRainActive(true);
            setShowFinalMessage(true);
          }, 950);
        }

        return next;
      });
    },
    [triggerBurst]
  );

  const handleReplay = () => {
    clearFinaleTimer();
    setFinaleRainActive(false);
    setShowFinalMessage(false);
    setGiftStage(0);
    window.setTimeout(() => {
      giftSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const stagePrompt =
    giftStage === 0
      ? 'برای باز کردن هدیه، روی جعبه بزن'
      : giftStage === 1
        ? 'یه تکان کوچک... دوباره روی جعبه بزن'
        : giftStage === 2
          ? 'روبان در حال باز شدن است — لمس آخر!'
          : 'هدیه‌ات شکوفا شد 💐';

  return (
    <div className="relative min-h-screen overflow-x-clip text-[#361c24]">
      {/* Subtle Ambient Rose & Champagne Glow */}
      <div
        aria-hidden="true"
        className="ambient-aura pointer-events-none fixed -top-32 right-[-10%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(241,196,208,0.42),transparent_70%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="ambient-aura pointer-events-none fixed bottom-[-120px] left-[-10%] h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(246,216,184,0.38),transparent_70%)] blur-3xl"
      />

      {/* Lightweight GPU-Friendly Floating Petals, Burst & Final Rose-Petal Rain */}
      <PetalCanvas burst={burst} finaleRainActive={finaleRainActive} />

      {/* Clean Compact Sticky Top Bar (≤ 56px mobile) */}
      <header className="sticky top-0 z-40 h-14 border-b border-[#e8cfd5]/75 bg-[#fcf9f5]/82 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display-fa text-2xl font-bold text-[#361c24] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
          >
            تولدت مبارک مامان
          </a>

          <nav
            aria-label="بخش‌های صفحه"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#68464f]"
          >
            <a
              href="#top"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#b84460]"
            >
              پیام تولد
            </a>
            <a
              href="#gratitude"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#b84460]"
            >
              قدردانی
            </a>
            <a
              href="#letter"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#b84460]"
            >
              نامه
            </a>
            <a
              href="#cake"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#b84460]"
            >
              کیک تولد
            </a>
            <a
              href="#gift"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#b84460]"
            >
              جعبه هدیه
            </a>
          </nav>

          <MusicControl />
        </div>
      </header>

      <main id="top" className="relative z-10">
        {/* ============================================================
            1. WELCOME & BIRTHDAY GREETING FOR SHABNAM SHOBEIRI
            ============================================================ */}
        <section className="relative isolate flex min-h-[calc(100svh-56px)] items-center justify-center overflow-hidden px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <img
              src={HERO_BACKDROP}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center opacity-82 sm:opacity-90"
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_78%_80%_at_50%_50%,rgba(252,249,245,0.92)_0%,rgba(252,249,245,0.72)_54%,rgba(252,249,245,0.34)_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#fbf4f2] to-transparent" />
          </div>

          <div className="mx-auto w-full max-w-3xl text-center">
            <p className="reveal-up reveal-delay-1 mb-4 text-sm font-medium text-[#962f49] sm:text-base">
              یک دنیا عشق برای تو
              <span aria-hidden="true" className="mx-1.5">
                ❤️
              </span>
            </p>

            <h1
              style={{ textWrap: 'balance' }}
              className="reveal-up reveal-delay-2 font-display-fa text-[clamp(2.5rem,6.6vw,4.8rem)] font-bold leading-[1.24] tracking-tight text-[#361c24]"
            >
              تولدت مبارک شبنم عزیزم
              <span aria-hidden="true" className="mr-2 inline-block align-baseline text-[0.72em]">
                ❤️
              </span>
            </h1>

            <div
              aria-hidden="true"
              className="reveal-up reveal-delay-3 mx-auto my-7 flex max-w-xs items-center justify-center gap-4"
            >
              <span className="h-px flex-1 bg-gradient-to-l from-[#c69a58]/70 to-transparent" />
              <Heart className="h-4 w-4 fill-[#e8b8c4] text-[#b84460]" />
              <span className="h-px flex-1 bg-gradient-to-r from-[#c69a58]/70 to-transparent" />
            </div>

            <div className="luxury-frame reveal-up reveal-delay-3 relative mx-auto max-w-2xl rounded-3xl bg-[#fffcfa]/84 px-6 py-8 shadow-[0_20px_54px_rgba(148,74,92,0.1)] backdrop-blur-sm sm:px-12 sm:py-10">
              <p className="font-body-fa text-[15.5px] leading-[2.15] text-[#4e2d36] sm:text-[17px]">
                مادرِ نازنینم، تو همان آرامشی هستی که با هر لبخندت، تمام جهان را نرم‌تر و روشن‌تر می‌کنی.
                مهربانیِ بی‌پایانت، صبوریِ بی‌منتت و قلبِ بزرگی که همیشه خانه‌ی امنِ ماست، گرانبهاترین هدیه‌ای است که زندگی به ما بخشیده.
              </p>
              <p className="mt-5 font-body-fa text-[15.5px] leading-[2.15] text-[#4e2d36] sm:text-[17px]">
                در این روزِ قشنگ، تنها آرزوی ما برای تو سلامتی، آرامش و روزهایی سرشار از خنده و شکوفه است؛
                زیرا هیچ گلی در تمام دنیا به لطافت و زیباییِ حضور تو نیست.
              </p>
              <p className="mt-6 font-display-fa text-2xl font-medium text-[#962f49]">
                با تمام قلبمان، دوستت داریم
              </p>
            </div>

            <div className="reveal-up reveal-delay-4 mt-10 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handleStartSurprise}
                className="inline-flex h-13 min-w-[216px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-l from-[#a33450] via-[#b84460] to-[#c95671] px-8 text-base font-semibold text-white shadow-[0_12px_28px_rgba(163,52,80,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(163,52,80,0.34)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#b84460] whitespace-nowrap cursor-pointer"
              >
                <Gift className="h-5 w-5" aria-hidden="true" />
                <span>شروع سورپرایز</span>
              </button>
              <span className="text-xs text-[#8c6a73]">
                با لمس دکمه، موسیقی آرام، نامه، کیک و هدیه تو آماده می‌شود
              </span>
            </div>
          </div>
        </section>

        {/* ============================================================
            1.5. HEARTFELT GRATITUDE TRIBUTE FOR ALL OF MOM'S SACRIFICES
            ============================================================ */}
        <GratitudeSection onSendLove={(ox, oy) => triggerBurst('warm', ox, oy)} />

        {/* ============================================================
            2. PERSONAL 3D LETTER ENVELOPE FROM BARAD
            ============================================================ */}
        <div ref={letterAnchorRef} className="scroll-mt-14">
          <LoveLetterEnvelope />
        </div>

        {/* ============================================================
            3. INTERACTIVE 3D BIRTHDAY CAKE & CANDLES
            ============================================================ */}
        <div className="scroll-mt-14">
          <BirthdayCakeSection />
        </div>

        {/* Subtle Editorial Botanical Transition Divider */}
        <div
          aria-hidden="true"
          className="relative mx-auto flex max-w-4xl items-center justify-center px-6 py-6"
        >
          <span className="h-px flex-1 bg-gradient-to-l from-[#dfbec6] to-transparent" />
          <div className="mx-5 h-16 w-24 overflow-hidden sm:h-20 sm:w-28">
            <img
              src={TULIP_SPRAY}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain mix-blend-multiply opacity-90"
            />
          </div>
          <span className="h-px flex-1 bg-gradient-to-r from-[#dfbec6] to-transparent" />
        </div>

        {/* ============================================================
            4 & 5. THREE-STAGE INTERACTIVE 3D GIFT BOX & FLOWER REVEAL
            ============================================================ */}
        <section
          id="gift"
          ref={giftSectionRef}
          className="relative mx-auto flex min-h-[82svh] max-w-5xl scroll-mt-14 flex-col items-center justify-center px-4 pb-16 pt-8 sm:px-6 lg:px-8"
        >
          <img
            src={ROSE_GARLAND}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="floral-drift pointer-events-none absolute -top-6 right-0 hidden w-48 mix-blend-multiply opacity-80 lg:block xl:w-56"
          />

          <div className="w-full max-w-2xl text-center">
            <p className="text-xs font-medium text-[#8c6a73] sm:text-sm">
              لحظه‌ی سورپرایز
              <span aria-hidden="true" className="mx-2 text-[#c69a58]">
                ·
              </span>
              هدیه‌ای کوچک از ته دل
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="mt-2 font-display-fa text-[clamp(2rem,4.5vw,3.15rem)] font-bold leading-tight text-[#361c24]"
            >
              {giftStage < 3 ? 'یک جعبه پر از عشق برایت داریم' : 'تولدت مبارک مامان عزیزم'}
            </h2>

            <div className="mx-auto mt-5 flex max-w-xs flex-col items-center gap-2.5">
              <div
                aria-live="polite"
                className="flex items-center gap-2 text-sm font-medium text-[#68464f]"
              >
                <span className="tabular-fa font-semibold text-[#962f49]">
                  {PERSIAN_STEP[giftStage]} از ۳
                </span>
                <span aria-hidden="true" className="text-[#cfa6b0]">
                  ·
                </span>
                <span>{stagePrompt}</span>
              </div>
              <div
                aria-hidden="true"
                className="h-1 w-full overflow-hidden rounded-full bg-[#ecd6dc]"
              >
                <div
                  className="step-progress-fill h-full w-full rounded-full bg-gradient-to-l from-[#c69a58] via-[#b84460] to-[#d96c87]"
                  style={{ transform: `scaleX(${giftStage / 3})` }}
                />
              </div>
            </div>
          </div>

          <div className="relative mt-1 flex w-full items-center justify-center sm:mt-2">
            <GiftBox3D stage={giftStage} onAdvance={handleAdvanceGift} />
          </div>

          {giftStage < 3 ? (
            <p className="mt-3 text-center text-xs text-[#8c6a73] sm:text-sm">
              {giftStage === 0
                ? 'با سه بار لمس یا کلیک، سورپرایز تو دقیقاً در همان لحظه باز می‌شود'
                : giftStage === 1
                  ? 'ادامه بده — دو لمس دیگر باقی مانده'
                  : 'همین الان لمس سوم را بزن تا گل‌ها شکوفا شوند'}
            </p>
          ) : (
            <div
              role="status"
              aria-live="assertive"
              className="luxury-frame reveal-message-card relative mt-4 w-full max-w-2xl rounded-3xl bg-[#fffcfa]/92 px-6 py-8 text-center shadow-[0_22px_58px_rgba(148,66,86,0.14)] backdrop-blur-md sm:px-12 sm:py-10"
            >
              <div
                aria-hidden="true"
                className="mx-auto mb-5 flex max-w-[180px] items-center justify-center gap-3"
              >
                <span className="h-px flex-1 bg-gradient-to-l from-[#c69a58]/80 to-transparent" />
                <Heart className="h-4 w-4 fill-[#e28fa4] text-[#b84460]" />
                <span className="h-px flex-1 bg-gradient-to-r from-[#c69a58]/80 to-transparent" />
              </div>

              <p className="font-display-fa text-[clamp(1.65rem,4vw,2.55rem)] font-bold leading-[1.55] text-[#361c24]">
                «مامان عزیزم، این گل‌ها فقط گوشه‌ای از عشق ما به تو هستند. تولدت مبارک! 💐»
              </p>

              <p className="mt-5 font-display-fa text-xl font-medium text-[#962f49] sm:text-2xl">
                از طرف <span dir="ltr">b&amp;b</span>
              </p>

              <div className="mt-7 flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-[#dfbcc4] bg-white/80 px-5 text-xs font-medium text-[#68464f] transition-colors hover:border-[#b84460]/50 hover:text-[#361c24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b84460] whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>بستن و باز کردن دوباره</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* ============================================================
            6 & 7. FINAL MESSAGE (FADES IN AFTER GIFT OPENS & PETAL RAIN)
            ============================================================ */}
        {showFinalMessage && (
          <section
            id="finale"
            aria-live="polite"
            className="finale-message-fade relative mx-auto max-w-3xl px-4 pb-20 pt-4 sm:px-6 lg:px-8"
          >
            <article className="luxury-frame letter-paper relative overflow-hidden rounded-3xl px-6 py-10 text-center sm:px-14 sm:py-14">
              <div
                aria-hidden="true"
                className="mx-auto mb-6 flex max-w-[160px] items-center justify-center gap-3"
              >
                <span className="h-px flex-1 bg-gradient-to-l from-[#c69a58]/75 to-transparent" />
                <Heart className="h-4 w-4 fill-[#e8b8c4] text-[#b84460]" />
                <span className="h-px flex-1 bg-gradient-to-r from-[#c69a58]/75 to-transparent" />
              </div>

              <div className="space-y-5 font-display-fa text-[clamp(1.45rem,3.6vw,2.05rem)] font-medium leading-[1.95] text-[#3a1f28]">
                <p className="font-bold text-[#962f49]">شبنم عزیزم،</p>
                <p>
                  تولدت مبارک!
                  <br />
                  امیدوارم همیشه سالم، شاد و خندان باشی.
                </p>
                <p>
                  ۱۲۰ سال زندگی پر از عشق، آرامش و خوشبختی برایت آرزو می‌کنم.
                </p>
                <p className="pt-2 font-semibold text-[#7d263d]">
                  دوستت دارم مامان
                  <span aria-hidden="true" className="mr-1.5 inline-block text-[0.86em]">
                    ❤️
                  </span>
                </p>
                <p className="pt-3 font-bold text-[#962f49]">
                  از طرف <span dir="ltr">b&amp;b</span>
                </p>
              </div>
            </article>
          </section>
        )}
      </main>

      {/* Final Closing Signature */}
      <footer className="relative z-10 border-t border-[#ebd3d9]/75 px-4 py-10 text-center">
        <p className="font-display-fa text-2xl font-medium leading-[1.9] text-[#5e2d3b] sm:text-[1.7rem]">
          با تمام عشق
          <span aria-hidden="true" className="mr-1.5 inline-block text-[0.82em]">
            ❤️
          </span>
          <br />
          <span className="font-bold text-[#962f49]">
            از طرف <span dir="ltr">b&amp;b</span>
          </span>
        </p>
      </footer>
    </div>
  );
}
