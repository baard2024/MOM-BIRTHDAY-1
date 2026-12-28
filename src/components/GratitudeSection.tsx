import { useState } from 'react';
import { Heart } from 'lucide-react';

interface GratitudeItem {
  num: string;
  title: string;
  body: string;
}

const GRATITUDE_ITEMS: ReadonlyArray<GratitudeItem> = [
  {
    num: '۰۱',
    title: 'بیداری‌ها و مراقبت‌های بی‌پایانت',
    body: 'بابت تمام شب‌هایی که با دلسوزی و عشق بیدار ماندی تا ما با آرامش و دل‌گرمی بخوابیم و هیچ نگرانی نداشته باشیم.',
  },
  {
    num: '۰۲',
    title: 'دست‌های پرمهر و همیشه پرتلاشت',
    body: 'بابت تمام زحمت‌های بی‌سروصدایی که هر روز برای ما کشیدی و خستگی‌هایت را همیشه پشت یک لبخندِ مهربان پنهان کردی.',
  },
  {
    num: '۰۳',
    title: 'صبوری و گذشتِ بی‌منتت',
    body: 'بابت بارها و بارهایی که از آسایش و خواسته‌های خودت گذشتی تا مسیرِ زندگی و دلِ ما روشن‌تر و آرام‌تر باشد.',
  },
  {
    num: '۰۴',
    title: 'گرمی و امنیتِ خانه با حضور تو',
    body: 'بابت اینکه فقط یک مادر نیستی؛ بلکه قلبِ تپنده‌ی خانه و امن‌ترین پناهگاهِ تمام لحظه‌های خوب و سختِ ما هستی.',
  },
  {
    num: '۰۵',
    title: 'امید، دعا و تکیه‌گاهِ همیشگی',
    body: 'بابت تمام دلگرمی‌ها و دعاهای خیرت که هر بار خسته شدیم، دوباره قدرت و لبخند را به زندگی ما برگرداند.',
  },
  {
    num: '۰۶',
    title: 'عشقِ بی‌پایان و قلبِ بزرگت',
    body: 'هیچ کلمه و هدیه‌ای در تمام دنیا نمی‌تواند حتی گوشه‌ای از بزرگیِ دل، فداکاری‌ها و زیباییِ وجود تو را جبران کند.',
  },
];

const THANK_YOU_WHISPERS: ReadonlyArray<string> = [
  'ممنونم که هستی، شبنم عزیزم ❤️',
  'همیشه قدردانِ تک‌تک زحماتت هستم ❤️',
  'تو زیباترین نعمت و بهترین مادرِ دنیایی ❤️',
  'افتخارِ همیشگیِ من تویی مامان جان ❤️',
];

export function GratitudeSection({
  onSendLove,
}: {
  onSendLove: (originX: number, originY: number) => void;
}) {
  const [whisperIndex, setWhisperIndex] = useState(0);
  const [sentCount, setSentCount] = useState(0);

  const handleSendGratitude = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / window.innerWidth;
    const oy = (rect.top + rect.height / 2) / window.innerHeight;
    setSentCount((c) => c + 1);
    setWhisperIndex((i) => (i + 1) % THANK_YOU_WHISPERS.length);
    onSendLove(ox, oy);
  };

  return (
    <section
      id="gratitude"
      className="relative overflow-x-clip px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      {/* Subtle Background Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(244,212,221,0.38)_0%,rgba(249,232,216,0.2)_45%,transparent_72%)] blur-2xl"
      />

      <div className="relative mx-auto max-w-5xl">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium text-[#8c6a73] sm:text-sm">
            سپاس از صمیم قلب
            <span aria-hidden="true" className="mx-2 text-[#c69a58]">
              ·
            </span>
            برای یک عمر فداکاری
          </p>

          <h2
            style={{ textWrap: 'balance' }}
            className="mt-2 font-display-fa text-[clamp(2.1rem,4.8vw,3.35rem)] font-bold leading-tight text-[#361c24]"
          >
            قدردانِ تمام زحماتت هستم، شبنم عزیزم
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[2] text-[#68464f] sm:text-base">
            پشتِ هر لبخند و هر آرامشِ امروزِ من، سال‌ها عشق، صبوری و زحمتِ بی‌چشم‌داشتِ تو پنهان است.
          </p>

          <div
            aria-hidden="true"
            className="mx-auto mt-7 flex max-w-[200px] items-center justify-center gap-3"
          >
            <span className="h-px flex-1 bg-gradient-to-l from-[#c69a58]/80 to-transparent" />
            <Heart className="h-3.5 w-3.5 fill-[#e6a6b6] text-[#b84460]" />
            <span className="h-px flex-1 bg-gradient-to-r from-[#c69a58]/80 to-transparent" />
          </div>
        </div>

        {/* Luxury Editorial Tribute Grid (clean single-elevation surface, zero pill clutter) */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {GRATITUDE_ITEMS.map((item) => (
            <article
              key={item.num}
              className="gratitude-card group relative flex flex-col rounded-3xl border border-[#e9cfd6]/80 bg-[#fffcfa]/86 p-7 shadow-[0_14px_38px_rgba(148,74,92,0.07)] backdrop-blur-sm transition-transform duration-300 hover:-translate-y-1 sm:p-8"
            >
              <span className="font-display-fa text-3xl font-bold leading-none text-[#c69a58]">
                {item.num}
              </span>

              <div
                aria-hidden="true"
                className="my-4 h-px w-12 bg-gradient-to-l from-[#d9aab6] to-transparent transition-all duration-300 group-hover:w-20"
              />

              <h3 className="font-display-fa text-[1.55rem] font-bold leading-snug text-[#361c24]">
                {item.title}
              </h3>

              <p className="mt-3 text-[14.5px] leading-[2] text-[#64424b]">
                {item.body}
              </p>
            </article>
          ))}
        </div>

        {/* Luminous Interactive Appreciation Keepsake Frame */}
        <div className="luxury-frame relative mx-auto mt-12 max-w-2xl rounded-3xl bg-gradient-to-b from-[#fffdf9]/95 via-[#fdf5f3]/92 to-[#faeef0]/92 px-6 py-9 text-center shadow-[0_22px_54px_rgba(148,74,92,0.11)] sm:px-12 sm:py-11">
          <p className="font-display-fa text-[clamp(1.6rem,3.6vw,2.2rem)] font-bold leading-[1.6] text-[#5e2334]">
            «هر چه دارم و هر کجا که هستم، از مهر، دعا و دست‌های پرزحمتِ توست.»
          </p>

          <p
            key={sentCount}
            aria-live="polite"
            className={`mt-4 text-sm font-medium text-[#962f49] sm:text-base ${sentCount > 0 ? 'whisper-pop' : ''}`}
          >
            {sentCount === 0
              ? 'با تمام وجودم، دست‌های مهربانت را می‌بوسم'
              : THANK_YOU_WHISPERS[whisperIndex]}
          </p>

          <div className="mt-7 flex items-center justify-center">
            <button
              type="button"
              onClick={handleSendGratitude}
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-gradient-to-l from-[#a33450] via-[#b84460] to-[#c95671] px-7 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(163,52,80,0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(163,52,80,0.32)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b84460] whitespace-nowrap cursor-pointer"
            >
              <Heart className="h-4 w-4 fill-white" aria-hidden="true" />
              <span>مرسی بابت همه‌چیز مامان</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
