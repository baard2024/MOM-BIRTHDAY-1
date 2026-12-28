import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Music, Pause, Play, SlidersHorizontal, Upload, Volume2, VolumeX } from 'lucide-react';
import { musicEngine } from '../utils/musicEngine';
import type { MusicSourceKind } from '../utils/musicEngine';

function toPersianDigits(num: number): string {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(num).replace(/\d/g, (d) => digits[Number(d)]);
}

export function MusicControl() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [source, setSource] = useState<MusicSourceKind>('synth');
  const [fileName, setFileName] = useState<string | undefined>(undefined);
  const [panelOpen, setPanelOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return musicEngine.subscribe((snap) => {
      setIsPlaying(snap.isPlaying);
      setVolume(snap.volume);
      setSource(snap.source);
      setFileName(snap.fileName);
    });
  }, []);

  useEffect(() => {
    if (!panelOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPanelOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [panelOpen]);

  const handleTogglePlay = () => {
    void musicEngine.toggle();
  };

  const handleVolumeChange = (e: ChangeEvent<HTMLInputElement>) => {
    musicEngine.setVolume(Number(e.target.value));
  };

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void musicEngine.loadCustomFile(file);
    e.target.value = '';
  };

  const sourceLabel =
    source === 'local-file'
      ? 'فایل music.mp3'
      : source === 'custom-upload'
        ? fileName || 'فایل انتخاب‌شده'
        : 'ملودی پیانو آرام';

  return (
    <div ref={containerRef} className="relative flex items-center gap-1 shrink-0">
      <button
        type="button"
        onClick={handleTogglePlay}
        aria-label={isPlaying ? 'خاموش کردن موسیقی' : 'روشن کردن موسیقی'}
        className="inline-flex h-11 items-center gap-2 rounded-full border border-[#b84460]/25 bg-white/75 px-3.5 text-xs font-medium text-[#361c24] shadow-[0_2px_10px_rgba(140,68,86,0.08)] backdrop-blur-md transition-colors hover:border-[#b84460]/45 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b84460] whitespace-nowrap shrink-0 cursor-pointer"
      >
        {isPlaying ? (
          <Volume2 className="h-4 w-4 text-[#b84460]" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4 text-[#8c6a73]" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{isPlaying ? 'موسیقی روشن' : 'موسیقی'}</span>
      </button>

      <button
        type="button"
        onClick={() => setPanelOpen((open) => !open)}
        aria-label="تنظیمات صدا و موسیقی"
        aria-expanded={panelOpen}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#b84460]/20 bg-white/70 text-[#68464f] backdrop-blur-md transition-colors hover:border-[#b84460]/40 hover:bg-white hover:text-[#361c24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b84460] shrink-0 cursor-pointer"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>

      {panelOpen && (
        <div
          role="dialog"
          aria-label="تنظیمات موسیقی"
          className="absolute left-0 top-[calc(100%+10px)] z-50 w-72 rounded-2xl border border-[#e7cdd3] bg-[#fffcfa]/95 p-5 shadow-[0_18px_44px_rgba(92,38,52,0.14)] backdrop-blur-lg"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#361c24]">
              <Music className="h-4 w-4 text-[#b84460]" aria-hidden="true" />
              <span>موسیقی پس‌زمینه</span>
            </div>
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#b84460] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#962f49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b84460] whitespace-nowrap cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>توقف</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>پخش</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between text-xs text-[#68464f]">
              <span>میزان صدا</span>
              <span className="tabular-fa font-medium text-[#361c24]">
                {toPersianDigits(Math.round(volume * 100))}٪
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={volume}
              onChange={handleVolumeChange}
              aria-label="کنترل میزان صدای موسیقی"
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#f0d9df] accent-[#b84460]"
            />
          </div>

          <div className="mt-4 border-t border-[#f0dce0] pt-4">
            <div className="mb-3 flex items-center justify-between gap-2 text-xs text-[#68464f]">
              <span className="shrink-0">منبع صدا:</span>
              <span className="truncate font-medium text-[#361c24]" title={sourceLabel}>
                {sourceLabel}
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleFilePick}
              className="hidden"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#e3c2ca] bg-white px-3 text-xs font-medium text-[#361c24] transition-colors hover:border-[#b84460]/45 hover:bg-[#fcf3f5] whitespace-nowrap cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5 text-[#b84460]" aria-hidden="true" />
                <span>انتخاب فایل موسیقی</span>
              </button>
              {source === 'custom-upload' && (
                <button
                  type="button"
                  onClick={() => musicEngine.switchToDefaultSynth()}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-[#e3c2ca] bg-[#fcf5f7] px-3 text-xs font-medium text-[#68464f] transition-colors hover:text-[#361c24] whitespace-nowrap cursor-pointer"
                >
                  ملودی پیش‌فرض
                </button>
              )}
            </div>
            <p className="mt-2.5 text-[11px] leading-relaxed text-[#8c6a73]">
              می‌توانید فایل <span dir="ltr" className="font-medium">assets/music.mp3</span> را کنار صفحه بگذارید یا همین‌جا انتخاب کنید.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
