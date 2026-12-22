import type { PostcardScene } from '../types/ichnaea';

export function CompassMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" stroke="var(--accent-denim)" strokeWidth="1.5" />
      <path
        d="M16 5.5L18.4 13.6L26.5 16L18.4 18.4L16 26.5L13.6 18.4L5.5 16L13.6 13.6Z"
        fill="var(--accent-denim)"
        fillOpacity="0.16"
        stroke="var(--accent-denim)"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="2.2" fill="var(--accent-vermilion)" />
      <path
        d="M7.5 24.5C11 22 12.5 21 14 19.5"
        stroke="var(--accent-vermilion)"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeDasharray="1.5 2.5"
      />
    </svg>
  );
}

export function WaxSeal({ size = 48, sealed = false }: { size?: number; sealed?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <path
        d="M28 4C33 4 36 7 40 8C44 9 48 13 48 18C48 22 52 25 51 30C50 35 46 38 45 42C43 46 39 49 34 49C30 49 27 52 22 51C17 50 14 46 10 44C6 42 5 37 6 32C7 28 4 24 6 19C8 14 12 11 16 9C20 7 23 4 28 4Z"
        fill={sealed ? 'var(--accent-vermilion)' : 'var(--accent-plum)'}
      />
      <circle cx="28" cy="28" r="15" stroke="rgba(255,253,248,0.48)" strokeWidth="1.2" />
      <path
        d="M28 18L30.2 25.8L38 28L30.2 30.2L28 38L25.8 30.2L18 28L25.8 25.8Z"
        fill="rgba(255,253,248,0.88)"
      />
    </svg>
  );
}

export function PostmarkStamp({ year }: { year: number }) {
  return (
    <svg width="82" height="50" viewBox="0 0 96 58" fill="none" aria-hidden="true">
      <circle cx="28" cy="29" r="24" stroke="var(--accent-vermilion)" strokeWidth="1.4" opacity="0.82" />
      <circle cx="28" cy="29" r="17" stroke="var(--accent-vermilion)" strokeWidth="1" strokeDasharray="2 2" opacity="0.7" />
      <text x="28" y="27" textAnchor="middle" fill="var(--accent-vermilion)" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="700" letterSpacing="0.8">
        ICHNAEA
      </text>
      <text x="28" y="36" textAnchor="middle" fill="var(--accent-vermilion)" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="600">
        {year}
      </text>
      <path
        d="M54 18 Q64 14 74 18 T94 18 M54 29 Q64 25 74 29 T94 29 M54 40 Q64 36 74 40 T94 40"
        stroke="var(--accent-vermilion)"
        strokeWidth="1.2"
        opacity="0.65"
      />
    </svg>
  );
}

export function PostcardArtwork({
  scene,
  year,
  themeTitle,
}: {
  scene: PostcardScene;
  year: number;
  themeTitle: string;
}) {
  const palettes: Record<
    PostcardScene,
    { skyTop: string; skyMid: string; skyBot: string; sun: string; ridge1: string; ridge2: string; ridge3: string; pine: string; ink: string; showStars: boolean }
  > = {
    dawn: {
      skyTop: '#2E527D',
      skyMid: '#7EA0B8',
      skyBot: '#F6DFC0',
      sun: '#F8E2A3',
      ridge1: '#5D7384',
      ridge2: '#46605B',
      ridge3: '#2E4639',
      pine: '#23372C',
      ink: '#FFF7E6',
      showStars: true,
    },
    dusk: {
      skyTop: '#2B223C',
      skyMid: '#754865',
      skyBot: '#E8A58D',
      sun: '#F9D6B0',
      ridge1: '#4D3D5A',
      ridge2: '#392F47',
      ridge3: '#241F30',
      pine: '#191421',
      ink: '#FFF3E8',
      showStars: true,
    },
    meadow: {
      skyTop: '#4A7BA0',
      skyMid: '#9CC0CE',
      skyBot: '#EFE8D0',
      sun: '#FFF0B8',
      ridge1: '#7B9985',
      ridge2: '#5B7C5E',
      ridge3: '#3E5E3E',
      pine: '#2E472E',
      ink: '#FFFFFF',
      showStars: false,
    },
  };

  const p = palettes[scene];
  const gradId = `ichnaea-sky-${scene}`;
  const glowId = `ichnaea-glow-${scene}`;

  return (
    <svg viewBox="0 0 800 470" width="100%" height="100%" role="img" aria-label={`Original ${scene} postcard horizon illustration for ${year}`}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="56%" stopColor={p.skyMid} />
          <stop offset="100%" stopColor={p.skyBot} />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={p.sun} stopOpacity="0.95" />
          <stop offset="55%" stopColor={p.sun} stopOpacity="0.38" />
          <stop offset="100%" stopColor={p.sun} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="470" fill={`url(#${gradId})`} />
      <ellipse cx="185" cy="128" rx="115" ry="16" fill="#FFFFFF" fillOpacity="0.18" />
      <ellipse cx="620" cy="108" rx="135" ry="18" fill="#FFFFFF" fillOpacity="0.14" />
      {p.showStars && (
        <g fill="#FFF7E2">
          <circle cx="118" cy="76" r="2.2" fillOpacity="0.82" />
          <circle cx="242" cy="58" r="1.6" fillOpacity="0.66" />
          <circle cx="688" cy="72" r="2.4" fillOpacity="0.82" />
          <circle cx="722" cy="118" r="1.4" fillOpacity="0.6" />
          <circle cx="388" cy="48" r="1.5" fillOpacity="0.7" />
        </g>
      )}
      <circle cx="515" cy="248" r="108" fill={`url(#${glowId})`} />
      <circle cx="515" cy="248" r="45" fill={p.sun} />
      <path d="M0 300 Q150 232 300 278 T600 262 T800 288 L800 470 L0 470 Z" fill={p.ridge1} />
      <path d="M0 338 Q190 282 390 326 T800 310 L800 470 L0 470 Z" fill={p.ridge2} />
      <path d="M0 388 Q220 342 470 382 T800 364 L800 470 L0 470 Z" fill={p.ridge3} />
      <g fill={p.pine}>
        <path d="M98 378 L112 332 L126 378 Z" />
        <path d="M104 358 L112 320 L120 358 Z" />
        <path d="M134 382 L145 344 L156 382 Z" />
        <path d="M640 374 L654 328 L668 374 Z" />
        <path d="M674 378 L692 318 L710 378 Z" />
        <path d="M718 372 L730 338 L742 372 Z" />
      </g>
      <path
        d="M275 470 C305 426 420 422 440 390 C456 364 490 344 508 318"
        stroke="#FFF4DA"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeDasharray="2 12"
        fill="none"
        opacity="0.88"
      />
      <text x="42" y="54" fill={p.ink} fontFamily="JetBrains Mono, monospace" fontSize="13" letterSpacing="3.5" opacity="0.92">
        GREETINGS FROM
      </text>
      <text x="42" y="96" fill={p.ink} fontFamily="Fraunces, Georgia, serif" fontSize="40" fontWeight="500">
        December {year}
      </text>
      {themeTitle && (
        <text x="42" y="124" fill={p.ink} fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontSize="18" opacity="0.92">
          {themeTitle}
        </text>
      )}
      <rect x="14" y="14" width="772" height="442" rx="6" fill="none" stroke={p.ink} strokeOpacity="0.3" strokeWidth="1" />
    </svg>
  );
}
