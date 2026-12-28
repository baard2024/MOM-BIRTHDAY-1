import type { CSSProperties } from 'react';

interface RoseProps {
  cx: number;
  cy: number;
  r: number;
  outer: string;
  mid: string;
  inner: string;
  delay: string;
}

function GardenRose({ cx, cy, r, outer, mid, inner, delay }: RoseProps) {
  const outerAngles = [0, 60, 120, 180, 240, 300];
  const midAngles = [30, 102, 174, 246, 318];
  const innerAngles = [15, 105, 195, 285];

  return (
    <g
      className="flower-bloom"
      style={{ '--bloom-delay': delay } as CSSProperties}
    >
      <g transform={`translate(${cx} ${cy})`}>
        {outerAngles.map((deg) => (
          <ellipse
            key={`o-${deg}`}
            cx={0}
            cy={-r * 0.56}
            rx={r * 0.56}
            ry={r * 0.62}
            fill={outer}
            transform={`rotate(${deg})`}
            opacity={0.96}
          />
        ))}
        {midAngles.map((deg) => (
          <ellipse
            key={`m-${deg}`}
            cx={0}
            cy={-r * 0.34}
            rx={r * 0.42}
            ry={r * 0.48}
            fill={mid}
            transform={`rotate(${deg})`}
          />
        ))}
        {innerAngles.map((deg) => (
          <ellipse
            key={`i-${deg}`}
            cx={0}
            cy={-r * 0.16}
            rx={r * 0.25}
            ry={r * 0.3}
            fill={inner}
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx={0} cy={0} r={r * 0.19} fill={outer} opacity={0.85} />
        <path
          d={`M ${-r * 0.1} ${-r * 0.04} C ${-r * 0.08} ${-r * 0.18}, ${r * 0.14} ${-r * 0.14}, ${r * 0.09} ${r * 0.03} C ${r * 0.04} ${r * 0.14}, ${-r * 0.12} ${r * 0.11}, ${-r * 0.04} ${r * 0.01}`}
          stroke="#fff7f3"
          strokeOpacity={0.62}
          strokeWidth={1.6}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </g>
  );
}

interface TulipProps {
  x: number;
  y: number;
  stemEndX: number;
  stemEndY: number;
  scale: number;
  tilt: number;
  colorMain: string;
  colorShade: string;
  colorLight: string;
  delay: string;
}

function TulipBloom({
  x,
  y,
  stemEndX,
  stemEndY,
  scale,
  tilt,
  colorMain,
  colorShade,
  colorLight,
  delay,
}: TulipProps) {
  const ctrlX = (x + stemEndX) / 2 + tilt * 0.8;
  const ctrlY = (y + stemEndY) / 2 + 12;

  return (
    <g className="tulip-sway" style={{ '--bloom-delay': delay } as CSSProperties}>
      <path
        d={`M ${stemEndX} ${stemEndY} Q ${ctrlX} ${ctrlY} ${x} ${y + 8}`}
        stroke="#5d8360"
        strokeWidth={4.2}
        strokeLinecap="round"
        fill="none"
      />
      <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
        {/* Center back petal */}
        <path
          d="M 0 -36 C -15 -22 -16 4 0 14 C 16 4 15 -22 0 -36Z"
          fill={colorShade}
        />
        {/* Left cup petal */}
        <path
          d="M -2 15 C -24 10 -24 -18 -10 -32 C -2 -22 2 -8 1 14Z"
          fill={colorMain}
        />
        {/* Right cup petal */}
        <path
          d="M 2 15 C 24 10 24 -18 10 -32 C 2 -22 -2 -8 -1 14Z"
          fill={colorMain}
        />
        {/* Inner highlight rim */}
        <path
          d="M -4 14 C -10 -2 -8 -18 0 -29 C 8 -18 10 -2 4 14Z"
          fill={colorLight}
          opacity={0.78}
        />
      </g>
    </g>
  );
}

interface DaisyProps {
  cx: number;
  cy: number;
  r: number;
  petalColor: string;
  centerColor: string;
  delay: string;
}

function OrnamentalBlossom({ cx, cy, r, petalColor, centerColor, delay }: DaisyProps) {
  const petals = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <g
      className="flower-bloom"
      style={{ '--bloom-delay': delay } as CSSProperties}
    >
      <g transform={`translate(${cx} ${cy})`}>
        {petals.map((deg) => (
          <ellipse
            key={deg}
            cx={0}
            cy={-r * 0.62}
            rx={r * 0.24}
            ry={r * 0.56}
            fill={petalColor}
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx={0} cy={0} r={r * 0.32} fill={centerColor} />
        <circle cx={-r * 0.08} cy={-r * 0.08} r={r * 0.1} fill="#fff7da" opacity={0.7} />
      </g>
    </g>
  );
}

export function BloomingBouquet() {
  return (
    <div className="bouquet-container" aria-hidden="true">
      <div className="bouquet-sway-wrap">
        <svg
          viewBox="0 0 360 320"
          className="w-full h-full overflow-visible drop-shadow-[0_14px_26px_rgba(122,42,66,0.22)]"
        >
          <defs>
            <linearGradient id="wrapPaperBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fffaf5" />
              <stop offset="100%" stopColor="#ebd3cc" />
            </linearGradient>
            <linearGradient id="leafSage" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#85ad8c" />
              <stop offset="100%" stopColor="#4c7455" />
            </linearGradient>
            <linearGradient id="leafDeep" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6b9671" />
              <stop offset="100%" stopColor="#3c6145" />
            </linearGradient>
            <radialGradient id="bouquetHalo" cx="50%" cy="48%" r="52%">
              <stop offset="0%" stopColor="#fff4cf" stopOpacity="0.82" />
              <stop offset="60%" stopColor="#f9d4dc" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#f9d4dc" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft inner halo behind blooms */}
          <circle cx="180" cy="148" r="136" fill="url(#bouquetHalo)" />

          {/* Tissue parchment collar peeking from box */}
          <g className="leaf-unfold" style={{ '--bloom-delay': '0.05s' } as CSSProperties}>
            <path d="M128 292 L62 192 Q108 176 144 218 Z" fill="url(#wrapPaperBack)" opacity="0.88" />
            <path d="M232 292 L298 192 Q252 176 216 218 Z" fill="url(#wrapPaperBack)" opacity="0.88" />
            <path d="M142 294 L180 186 L218 294 Z" fill="#fffaf4" opacity="0.6" />
          </g>

          {/* Foliage & Eucalyptus Sprays */}
          <g className="leaf-unfold" style={{ '--bloom-delay': '0.12s' } as CSSProperties}>
            <path d="M174 282 C136 226 88 186 42 162 C78 202 126 244 166 286Z" fill="url(#leafSage)" />
            <path d="M186 282 C224 226 272 186 318 162 C282 202 234 244 194 286Z" fill="url(#leafSage)" />
            <path d="M170 278 C126 202 82 142 56 102 C106 132 148 206 176 280Z" fill="url(#leafDeep)" />
            <path d="M190 278 C234 202 278 142 304 102 C254 132 212 206 184 280Z" fill="url(#leafDeep)" />
            <path d="M178 276 C158 194 148 118 144 62 C172 108 184 192 182 276Z" fill="url(#leafSage)" opacity="0.92" />
            <path d="M182 276 C202 194 212 118 216 62 C188 108 176 192 178 276Z" fill="url(#leafSage)" opacity="0.92" />

            {/* Delicate left & right eucalyptus oval leaves */}
            <ellipse cx="64" cy="148" rx="18" ry="10" transform="rotate(-38 64 148)" fill="#98bda0" />
            <ellipse cx="48" cy="186" rx="16" ry="9" transform="rotate(-24 48 186)" fill="#89b191" />
            <ellipse cx="296" cy="148" rx="18" ry="10" transform="rotate(38 296 148)" fill="#98bda0" />
            <ellipse cx="312" cy="186" rx="16" ry="9" transform="rotate(24 312 186)" fill="#89b191" />
            <ellipse cx="94" cy="106" rx="16" ry="9" transform="rotate(-50 94 106)" fill="#9fc2a7" />
            <ellipse cx="266" cy="106" rx="16" ry="9" transform="rotate(50 266 106)" fill="#9fc2a7" />
          </g>

          {/* Main Bouquet Stems converging neatly into the box */}
          <g stroke="#4f7556" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.88">
            <path d="M180 302 C178 250 176 210 180 154" />
            <path d="M174 302 C156 244 134 206 112 162" />
            <path d="M186 302 C204 244 226 206 248 162" />
            <path d="M170 302 C136 258 106 226 78 194" />
            <path d="M190 302 C224 258 254 226 282 194" />
          </g>

          {/* Tall Graceful Tulips (Colorful variety: berry-rose, buttercream, lilac, coral) */}
          <TulipBloom
            x={108}
            y={82}
            stemEndX={172}
            stemEndY={284}
            scale={0.96}
            tilt={-22}
            colorMain="#e06f95"
            colorShade="#ba4972"
            colorLight="#f6b5ca"
            delay="0.22s"
          />
          <TulipBloom
            x={152}
            y={54}
            stemEndX={178}
            stemEndY={286}
            scale={1.06}
            tilt={-8}
            colorMain="#f2c464"
            colorShade="#d69c34"
            colorLight="#fae3a8"
            delay="0.28s"
          />
          <TulipBloom
            x={214}
            y={56}
            stemEndX={184}
            stemEndY={286}
            scale={1.04}
            tilt={9}
            colorMain="#c88bc7"
            colorShade="#9d5da0"
            colorLight="#ebc8ec"
            delay="0.32s"
          />
          <TulipBloom
            x={256}
            y={88}
            stemEndX={192}
            stemEndY={284}
            scale={0.94}
            tilt={24}
            colorMain="#ee8d7c"
            colorShade="#cf5d4c"
            colorLight="#fbd0c7"
            delay="0.36s"
          />

          {/* Fluffy Back Layer Garden Roses */}
          <GardenRose
            cx={88}
            cy={168}
            r={31}
            outer="#e99eb0"
            mid="#f3bdca"
            inner="#fce2e8"
            delay="0.34s"
          />
          <GardenRose
            cx={272}
            cy={168}
            r={31}
            outer="#f1b49d"
            mid="#f6cfbf"
            inner="#fff0e8"
            delay="0.38s"
          />
          <GardenRose
            cx={126}
            cy={126}
            r={32}
            outer="#d85b7a"
            mid="#e88aa0"
            inner="#f8c8d4"
            delay="0.42s"
          />
          <GardenRose
            cx={236}
            cy={128}
            r={32}
            outer="#f5d999"
            mid="#fae8bd"
            inner="#fff9ea"
            delay="0.45s"
          />

          {/* Ornamental White Chamomile / Daisies & Accent Blossoms */}
          <OrnamentalBlossom
            cx={64}
            cy={128}
            r={16}
            petalColor="#fffaf5"
            centerColor="#eab94d"
            delay="0.52s"
          />
          <OrnamentalBlossom
            cx={298}
            cy={132}
            r={15}
            petalColor="#fffaf5"
            centerColor="#eab94d"
            delay="0.55s"
          />
          <OrnamentalBlossom
            cx={182}
            cy={96}
            r={18}
            petalColor="#fffaf6"
            centerColor="#e6b047"
            delay="0.48s"
          />
          <OrnamentalBlossom
            cx={122}
            cy={208}
            r={15}
            petalColor="#fde6ed"
            centerColor="#e8b85b"
            delay="0.6s"
          />
          <OrnamentalBlossom
            cx={242}
            cy={210}
            r={15}
            petalColor="#f6ecfa"
            centerColor="#e8b85b"
            delay="0.62s"
          />

          {/* Hero Front Focal Roses */}
          <GardenRose
            cx={180}
            cy={158}
            r={40}
            outer="#b83b5a"
            mid="#d96783"
            inner="#f4b7c7"
            delay="0.4s"
          />
          <GardenRose
            cx={134}
            cy={186}
            r={29}
            outer="#e58ca3"
            mid="#f3bcc9"
            inner="#fde8ee"
            delay="0.5s"
          />
          <GardenRose
            cx={226}
            cy={186}
            r={29}
            outer="#ea788d"
            mid="#f5aab7"
            inner="#fee3e8"
            delay="0.54s"
          />
          <GardenRose
            cx={180}
            cy={214}
            r={26}
            outer="#f2c9a6"
            mid="#f9e0c9"
            inner="#fff7ee"
            delay="0.58s"
          />

          {/* Airy Baby's Breath (Gypsophila) Clusters */}
          <g className="flower-bloom" style={{ '--bloom-delay': '0.64s' } as CSSProperties}>
            {[
              [84, 96], [96, 104], [78, 108],
              [274, 98], [264, 108], [282, 110],
              [162, 118], [198, 122], [174, 126],
              [104, 198], [94, 210], [260, 198], [270, 210],
              [152, 226], [208, 226],
            ].map(([bx, by], i) => (
              <circle
                key={i}
                cx={bx}
                cy={by}
                r={i % 2 === 0 ? 4.2 : 3.1}
                fill="#fffdf9"
                stroke="#f0dfe3"
                strokeWidth="0.9"
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
