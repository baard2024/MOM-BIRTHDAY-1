import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import esbuild from 'esbuild';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'MOM-BIRTHDAY-FINAL');
const ASSETS = path.join(OUT, 'assets');
const IMAGES_OUT = path.join(ASSETS, 'images');
const FONTS_OUT = path.join(ASSETS, 'fonts');

async function downloadFonts() {
  const UA =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
  const cssUrl =
    'https://fonts.googleapis.com/css2?family=Markazi+Text:wght@400;500;600;700&family=Vazirmatn:wght@400;500;600;700&display=swap';

  const localFaceBlocks = [];
  const res = await fetch(cssUrl, { headers: { 'User-Agent': UA } });
  if (!res.ok) {
    throw new Error(`Font CSS fetch failed: ${res.status}`);
  }
  const cssText = await res.text();
  const blockRegex = /\/\*\s*([^*]+?)\s*\*\/\s*@font-face\s*\{([^}]+)\}/g;
  let match;
  let idx = 0;

  while ((match = blockRegex.exec(cssText)) !== null) {
    const subset = match[1].trim().toLowerCase();
    // Keep only Persian/Arabic & Latin subsets so bundle stays super lean
    if (subset !== 'arabic' && subset !== 'latin') continue;

    const body = match[2];
    const urlMatch = body.match(/url\((https:\/\/[^)]+\.woff2)\)/);
    if (!urlMatch) continue;

    const familyMatch = body.match(/font-family:\s*'([^']+)'/);
    const weightMatch = body.match(/font-weight:\s*(\d+)/);
    const family = (familyMatch?.[1] || 'font').toLowerCase().replace(/\s+/g, '-');
    const weight = weightMatch?.[1] || '400';

    const fileName = `${family}-${subset}-${weight}-${idx}.woff2`;
    idx += 1;

    const fontRes = await fetch(urlMatch[1], { headers: { 'User-Agent': UA } });
    if (!fontRes.ok) {
      throw new Error(`Font binary fetch failed for ${fileName}: ${fontRes.status}`);
    }
    const buf = Buffer.from(await fontRes.arrayBuffer());
    fs.writeFileSync(path.join(FONTS_OUT, fileName), buf);

    const rewritten = body.replace(
      /url\(https:\/\/[^)]+\.woff2\)/,
      `url('./fonts/${fileName}')`
    );
    localFaceBlocks.push(`@font-face {\n${rewritten.trim()}\n}`);
  }

  return localFaceBlocks.join('\n\n');
}

async function main() {
  // 1. Clean & prepare output folders
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(IMAGES_OUT, { recursive: true });
  fs.mkdirSync(FONTS_OUT, { recursive: true });

  // 2. Compile Vite build to generate clean production Tailwind v4 + custom 3D CSS
  console.log('Running vite build for production CSS...');
  execSync('npx vite build', { cwd: ROOT, stdio: 'inherit' });

  const distAssetsDir = path.join(ROOT, 'dist', 'assets');
  const cssFile = fs.readdirSync(distAssetsDir).find((f) => f.endsWith('.css'));
  if (!cssFile) {
    throw new Error('Could not find compiled CSS inside dist/assets');
  }
  const compiledCss = fs.readFileSync(path.join(distAssetsDir, cssFile), 'utf8');

  // 3. Bundle self-contained classic IIFE JS (works directly via file:/// without ES module CORS errors!)
  console.log('Bundling classic IIFE JavaScript with esbuild...');
  const buildResult = await esbuild.build({
    entryPoints: [path.join(ROOT, 'src', 'main.tsx')],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['chrome96', 'safari15', 'firefox95', 'edge96'],
    minify: true,
    write: false,
    jsx: 'automatic',
    outfile: path.join(ASSETS, 'app.js'),
    loader: {
      '.css': 'empty',
    },
    define: {
      'import.meta.env.PROD': 'true',
      'import.meta.env.DEV': 'false',
      'process.env.NODE_ENV': '"production"',
    },
  });

  let appJs = buildResult.outputFiles[0].text;
  // Rewrite image paths to clean local relative ./assets/images/
  appJs = appJs.replaceAll('./src/assets/images/', './assets/images/');
  appJs = appJs.replaceAll('/src/assets/images/', './assets/images/');
  fs.writeFileSync(path.join(ASSETS, 'app.js'), appJs, 'utf8');

  // 4. Download local .woff2 Persian fonts for 100% offline Windows/mobile rendering
  let localFontCss = '';
  try {
    console.log('Downloading local Persian woff2 fonts (Vazirmatn & Markazi Text)...');
    localFontCss = await downloadFonts();
    console.log(`Saved ${fs.readdirSync(FONTS_OUT).length} local font files.`);
  } catch (err) {
    console.warn('Could not bundle remote fonts; falling back cleanly to system Persian fonts.', err.message);
  }

  fs.writeFileSync(
    path.join(ASSETS, 'style.css'),
    `${localFontCss}\n\n${compiledCss}\n`,
    'utf8'
  );

  // 5. Copy all floral images
  const srcImagesDir = path.join(ROOT, 'src', 'assets', 'images');
  for (const file of fs.readdirSync(srcImagesDir)) {
    fs.copyFileSync(path.join(srcImagesDir, file), path.join(IMAGES_OUT, file));
  }

  // 6. Copy icon & add helper files + GitHub Pages .nojekyll
  fs.copyFileSync(path.join(ROOT, 'public', 'icon.svg'), path.join(ASSETS, 'icon.svg'));
  fs.writeFileSync(
    path.join(ASSETS, 'MUSIC_HERE.txt'),
    [
      'برای استفاده از موسیقی دلخواه:',
      '۱. فایل موسیقی خود را با نام music.mp3 داخل همین پوشه (assets) قرار دهید.',
      '۲. در حالت اجرای آنلاین یا GitHub Pages فایل به‌صورت خودکار پخش می‌شود.',
      '۳. در حالت اجرای مستقیم index.html روی ویندوز (file:///)، از منوی تنظیمات موسیقی بالای صفحه دکمه «انتخاب فایل موسیقی» را بزنید و فایل MP3 خود را انتخاب کنید؛ در غیاب فایل نیز ملودی آرام پیانو داخلی بدون هیچ خطایی پخش می‌شود.',
      '',
    ].join('\n'),
    'utf8'
  );
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '', 'utf8');

  // 7. Create clean static index.html (ZERO type="module", ZERO crossorigin, ZERO external URLs)
  const indexHtml = `<!doctype html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>تولدت مبارک شبنم عزیزم ❤️</title>
    <meta name="description" content="یک دنیا عشق برای تو — جشن تولد، نامه، قدردانی، کیک تولد و هدیه سورپرایزی شبنم عزیز" />
    <meta property="og:title" content="تولدت مبارک شبنم عزیزم ❤️" />
    <meta property="og:description" content="یک دنیا عشق برای تو — جشن تولد، نامه، قدردانی، کیک تولد و هدیه سورپرایزی شبنم عزیز" />
    <meta property="og:type" content="website" />
    <meta name="theme-color" content="#FCF9F5" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="تولدت مبارک مامان" />
    <link rel="icon" type="image/svg+xml" href="./assets/icon.svg" />
    <link rel="apple-touch-icon" href="./assets/images/birthday_app_icon_1798457818013.jpg" />
    <link rel="stylesheet" href="./assets/style.css" />
  </head>
  <body>
    <div id="root"></div>
    <script src="./assets/app.js" defer></script>
  </body>
</html>
`;
  fs.writeFileSync(path.join(OUT, 'index.html'), indexHtml, 'utf8');

  // 8. Add concise Persian usage note
  fs.writeFileSync(
    path.join(OUT, 'README.txt'),
    [
      'راهنمای اجرا و انتشار:',
      '',
      '۱. اجرای مستقیم روی ویندوز و آفلاین:',
      '   کافی است روی فایل index.html دوبار کلیک کنید تا مستقیماً در مرورگر (Chrome و سایر مرورگرها) باز شود.',
      '   هیچ نیازی به اینترنت، Node.js، npm یا سرور نیست.',
      '',
      '۲. انتشار روی GitHub Pages:',
      '   تمامی فایل‌ها و پوشه assets و فایل .nojekyll را دقیقاً به همین شکل در ریشه مخزن GitHub قرار دهید و GitHub Pages را روی همان شاخه فعال کنید.',
      '',
      '۳. موسیقی دلخواه:',
      '   فایل موسیقی را داخل پوشه assets با نام music.mp3 قرار دهید یا از داخل دکمه تنظیمات موسیقی بالای صفحه فایل MP3 خود را انتخاب کنید.',
      '',
    ].join('\n'),
    'utf8'
  );

  console.log('\nMOM-BIRTHDAY-FINAL build complete!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
