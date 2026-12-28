import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { Heart, MailOpen, X } from 'lucide-react';

function SmallRoseOrnament({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <path
        d="M32 42 C22 36 12 34 6 26 C15 24 24 29 32 42Z"
        fill="#a3bfa7"
        opacity="0.82"
      />
      <path
        d="M32 42 C42 36 52 34 58 26 C49 24 40 29 32 42Z"
        fill="#8fb094"
        opacity="0.82"
      />
      <circle cx="32" cy="26" r="16" fill="#efc1cd" />
      <circle cx="26" cy="22" r="9" fill="#e5a0b3" opacity="0.88" />
      <circle cx="38" cy="23" r="8.5" fill="#f5d4dc" opacity="0.92" />
      <circle cx="32" cy="27" r="7.5" fill="#d36884" />
      <path
        d="M29 26 C29 22 36 22 36 27 C36 31 28 31 29 25"
        stroke="#fff6f4"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.72"
      />
    </svg>
  );
}

export function LoveLetterEnvelope() {
  const [isOpen, setIsOpen] = useState(false);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const lockUntilRef = useRef<number>(0);

  const toggleOpen = () => {
    const now = performance.now();
    if (now < lockUntilRef.current) return;
    lockUntilRef.current = now + 380;
    setIsOpen((prev) => !prev);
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
    toggleOpen();
  };

  const handlePointerCancel = () => {
    pointerStartRef.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleOpen();
    }
  };

  return (
    <section
      id="letter"
      className="relative overflow-x-clip bg-gradient-to-b from-[#fbf5ee]/90 via-[#fdf8f2] to-[#fbf2f4]/90 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      {/* Subtle Top & Bottom Hairline Borders */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#e2c2ca] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#e2c2ca] to-transparent"
      />

      <div className="mx-auto max-w-3xl text-center">
        {/* Section Header */}
        <p className="text-xs font-medium text-[#8c6a73] sm:text-sm">
          از صمیم قلب
          <span aria-hidden="true" className="mx-2 text-[#c69a58]">
            ·
          </span>
          یک یادگاری ماندگار
        </p>

        <h2
          style={{ textWrap: 'balance' }}
          className="mt-2 font-display-fa text-[clamp(2rem,4.6vw,3.1rem)] font-bold leading-tight text-[#361c24]"
        >
          <span aria-hidden="true" className="ml-2 inline-block align-middle text-[0.78em]">
            💌
          </span>
          یک نامه از طرف <span dir="ltr">b&amp;b</span>
        </h2>

        <p className="mx-auto mt-3 max-w-md text-sm text-[#7a5861]">
          {isOpen
            ? 'نامه را می‌توانی ببندی و هر زمان دوست داشتی دوباره باز کنی.'
            : 'برای خواندن نامه، روی پاکت صورتی بزن.'}
        </p>

        {/* Interactive 3D Pink Envelope */}
        <div
          className={`envelope-scene mt-10 sm:mt-12 ${isOpen ? 'envelope-open' : ''}`}
        >
          <div className="envelope-shadow" aria-hidden="true" />

          <button
            type="button"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onKeyDown={handleKeyDown}
            aria-expanded={isOpen}
            aria-label={isOpen ? 'بستن پاکت نامه' : 'باز کردن پاکت نامه برای مامان عزیزم'}
            className="envelope-button"
          >
            {/* Inner back panel */}
            <span className="envelope-back" aria-hidden="true" />

            {/* Peek cream letter sliding out when flap opens */}
            <span className="envelope-peek-letter" aria-hidden="true">
              <SmallRoseOrnament className="h-8 w-8" />
              <span className="font-display-fa text-lg font-medium text-[#962f49]">
                مادر عزیزم...
              </span>
              <span className="h-0.5 w-20 rounded-full bg-[#e5ccd2]" />
              <span className="h-0.5 w-28 rounded-full bg-[#ead7dc]" />
            </span>

            {/* Folded envelope front triangles */}
            <span className="envelope-front-left" aria-hidden="true" />
            <span className="envelope-front-right" aria-hidden="true" />
            <span className="envelope-front-bottom" aria-hidden="true" />

            {/* Delicate satin gold ribbon band */}
            <span className="envelope-ribbon" aria-hidden="true" />

            {/* Text printed on the closed envelope */}
            <span className="envelope-front-label" aria-hidden="true">
              <span className="inline-flex items-center gap-1.5 font-display-fa text-2xl font-bold text-[#6e2438] sm:text-[1.7rem]">
                <span>برای مامان عزیزم</span>
                <Heart className="h-4 w-4 fill-[#c85673] text-[#b84460]" />
              </span>
            </span>

            {/* 3D hinged triangular top flap */}
            <span className="envelope-flap" aria-hidden="true">
              <span className="envelope-flap-face envelope-flap-front" />
              <span className="envelope-flap-face envelope-flap-back" />
            </span>

            {/* Heart wax seal */}
            <span className="envelope-seal" aria-hidden="true">
              <Heart className="h-6 w-6 fill-[#fff2ee] text-[#fff2ee]" />
            </span>
          </button>
        </div>

        {/* Emerging Handwritten Cream Stationery Letter */}
        <div
          className={`letter-sheet-wrapper mx-auto mt-6 max-w-2xl ${isOpen ? 'letter-sheet-open' : ''}`}
          aria-hidden={!isOpen}
        >
          <div className="letter-sheet-inner">
            <article
              dir="rtl"
              className="letter-paper relative mx-auto rounded-3xl px-6 py-9 text-right sm:px-12 sm:py-12"
            >
              {/* Small Rose Corners */}
              <SmallRoseOrnament className="pointer-events-none absolute left-4 top-4 h-10 w-10 opacity-90 sm:left-6 sm:top-6 sm:h-12 sm:w-12" />
              <SmallRoseOrnament className="pointer-events-none absolute bottom-4 right-4 h-9 w-9 opacity-75 sm:bottom-6 sm:right-6 sm:h-11 sm:w-11" />

              {/* Letter Heading */}
              <div className="mb-6 flex items-center justify-start gap-2.5">
                <MailOpen className="h-5 w-5 text-[#b84460]" aria-hidden="true" />
                <span className="font-display-fa text-2xl font-bold text-[#962f49] sm:text-3xl">
                  مادر عزیزم،
                </span>
              </div>

              {/* Handwritten-feeling Emotional Prose */}
              <div className="space-y-5 font-display-fa text-[1.4rem] font-normal leading-[2.05] text-[#3f2029] sm:text-[1.62rem] sm:leading-[2.1]">
                <p>
                  ممنونم بابت تمام زحماتت، تمام مهربانی‌هایت و تمام عشق بی‌پایانی که به من بخشیدی.
                </p>
                <p>
                  شاید هیچ کلمه‌ای نتواند تمام محبت‌ها و فداکاری‌هایت را جبران کند، اما می‌خواهم بدانی که چقدر برایم ارزشمندی.
                </p>
                <p>
                  امیدوارم همیشه سالم، شاد و خندان باشی و ایشالا ۱۲۰ سال دیگه هم کنارمون زندگی کنی.
                </p>
                <p className="pt-2 font-semibold text-[#7d263d]">
                  تولدت مبارک مامان جانم.
                  <br />
                  خیلی دوستت دارم
                  <span aria-hidden="true" className="mr-1.5 inline-block text-[0.88em]">
                    ❤️
                  </span>
                </p>
              </div>

              {/* Handwritten Signature */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#e7cfd5]/75 pt-6">
                <p className="font-display-fa text-2xl font-bold text-[#962f49] sm:text-[1.75rem]">
                  از طرف <span dir="ltr">b&amp;b</span>
                </p>

                <button
                  type="button"
                  onClick={toggleOpen}
                  tabIndex={isOpen ? 0 : -1}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#dfbcc4] bg-white/85 px-4 text-xs font-medium text-[#68464f] transition-colors hover:border-[#b84460]/50 hover:text-[#361c24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b84460] whitespace-nowrap cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>بستن نامه</span>
                </button>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
