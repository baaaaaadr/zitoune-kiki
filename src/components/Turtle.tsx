import type { CSSProperties } from 'react';

export type Mood = 'happy' | 'sleep' | 'cheer' | 'think' | 'eat';

const PAL = {
  zitoune: { shell: '#6E8B2E', shellDark: '#4F6B1C', plate: '#8FAE45', rim: '#C9A45C', skin: '#9CCB6B', skinDark: '#6E9E44' },
  kiki: { shell: '#5FBFA8', shellDark: '#3E9581', plate: '#FFB3C7', rim: '#F7D774', skin: '#A8DE8A', skinDark: '#78B95C' },
};

export default function Turtle({
  who,
  mood = 'happy',
  size = 160,
  flip = false,
  className = '',
  style,
  onClick,
}: {
  who: 'zitoune' | 'kiki';
  mood?: Mood;
  size?: number;
  flip?: boolean;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
}) {
  const p = PAL[who];
  const closed = mood === 'sleep';
  return (
    <svg
      viewBox="0 0 220 160"
      width={size}
      height={(size * 160) / 220}
      className={`turtle ${className} mood-${mood}`}
      style={{ transform: flip ? 'scaleX(-1)' : undefined, ...style }}
      onClick={onClick}
      role="img"
      aria-label={who === 'zitoune' ? 'Zitoune' : 'Kiki'}
    >
      {/* shadow */}
      <ellipse cx="105" cy="146" rx="80" ry="8" fill="rgba(0,0,0,0.12)" />
      {/* tail */}
      <path d="M26 112 L6 120 L28 122 Z" fill={p.skin} stroke={p.skinDark} strokeWidth="3" strokeLinejoin="round" />
      {/* legs */}
      <g className="legs">
        <rect className="leg leg-b" x="40" y="110" width="26" height="32" rx="12" fill={p.skin} stroke={p.skinDark} strokeWidth="3" />
        <rect className="leg leg-f" x="128" y="110" width="26" height="32" rx="12" fill={p.skin} stroke={p.skinDark} strokeWidth="3" />
      </g>
      {/* head + neck */}
      <g className="head">
        <path d="M150 104 Q168 92 172 78" stroke={p.skinDark} strokeWidth="26" strokeLinecap="round" fill="none" />
        <path d="M150 104 Q168 92 172 78" stroke={p.skin} strokeWidth="20" strokeLinecap="round" fill="none" />
        <ellipse cx="182" cy="70" rx="30" ry="26" fill={p.skin} stroke={p.skinDark} strokeWidth="3" />
        {/* eye */}
        {closed ? (
          <path d="M178 64 Q187 71 196 64" stroke="#2b2b2b" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        ) : (
          <g className="eye">
            <ellipse cx="188" cy="62" rx="10" ry="11" fill="#fff" stroke="#2b2b2b" strokeWidth="2" />
            <circle cx="191" cy="63" r="6.5" fill="#2b2b2b" />
            <circle cx="193.5" cy="60" r="2.4" fill="#fff" />
            {who === 'kiki' && <path d="M180 52 L176 47 M185 50 L183 45 M190 50 L191 45" stroke="#2b2b2b" strokeWidth="2" strokeLinecap="round" />}
          </g>
        )}
        {/* cheek */}
        <ellipse cx="196" cy="80" rx="7" ry="4.5" fill="#FF8FAB" opacity="0.75" />
        {/* mouth */}
        {mood === 'cheer' ? (
          <path d="M184 84 Q197 98 208 82 Z" fill="#B23A48" stroke="#2b2b2b" strokeWidth="2.5" strokeLinejoin="round" />
        ) : mood === 'eat' ? (
          <ellipse cx="203" cy="84" rx="5" ry="6" fill="#B23A48" stroke="#2b2b2b" strokeWidth="2.5" />
        ) : mood === 'think' ? (
          <path d="M190 86 L205 84" stroke="#2b2b2b" strokeWidth="3" strokeLinecap="round" />
        ) : (
          <path d="M186 84 Q197 93 208 83" stroke="#2b2b2b" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
        {/* accessory */}
        {who === 'kiki' ? (
          <g className="crown">
            <path d="M166 48 L170 30 L178 40 L184 24 L190 40 L198 30 L200 48 Z" fill="#FFD23F" stroke="#C9962B" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="184" cy="38" r="3" fill="#FF5C8A" />
            <circle cx="172" cy="42" r="2.2" fill="#4D96FF" />
            <circle cx="196" cy="42" r="2.2" fill="#4D96FF" />
          </g>
        ) : (
          <g className="leaf">
            <path d="M170 46 Q176 30 194 30 Q188 46 170 46 Z" fill="#8FAE45" stroke="#4F6B1C" strokeWidth="2.5" />
            <path d="M172 45 Q182 38 192 32" stroke="#4F6B1C" strokeWidth="1.8" fill="none" />
            <ellipse cx="166" cy="50" rx="6" ry="8" fill="#3F4A1A" stroke="#2b2b2b" strokeWidth="1.5" transform="rotate(-20 166 50)" />
          </g>
        )}
      </g>
      {/* shell */}
      <g className="shell">
        <path d="M22 116 Q20 30 98 24 Q170 26 168 116 Z" fill={p.shell} stroke={p.shellDark} strokeWidth="4" strokeLinejoin="round" />
        <polygon points="78,52 118,52 132,80 118,106 78,106 64,80" fill={p.plate} stroke={p.shellDark} strokeWidth="3" strokeLinejoin="round" />
        <path d="M64 80 L34 76 M78 52 L62 34 M118 52 L132 36 M132 80 L162 80 M78 106 L56 112 M118 106 L140 112" stroke={p.shellDark} strokeWidth="3" strokeLinecap="round" />
        <path d="M38 100 Q36 68 52 50" stroke={p.plate} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.8" />
        <path d="M150 100 Q156 74 146 54" stroke={p.plate} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.8" />
        <ellipse cx="80" cy="42" rx="18" ry="7" fill="#fff" opacity="0.22" transform="rotate(-12 80 42)" />
        <rect x="16" y="108" width="158" height="14" rx="7" fill={p.rim} stroke={p.shellDark} strokeWidth="3" />
        {who === 'kiki' && (
          <g>
            <circle cx="98" cy="79" r="6" fill="#fff" opacity="0.7" />
            <circle cx="45" cy="92" r="4" fill={p.plate} />
            <circle cx="150" cy="92" r="4" fill={p.plate} />
          </g>
        )}
      </g>
      {mood === 'sleep' && (
        <g className="zzz" fill="#5b6bbf" fontFamily="Baloo 2, sans-serif" fontWeight="800">
          <text x="200" y="36" fontSize="18">z</text>
          <text x="208" y="20" fontSize="14">z</text>
        </g>
      )}
      {mood === 'cheer' && (
        <g className="sparkles" fill="#FFD23F">
          <path d="M14 30 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" />
          <path d="M150 6 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 z" />
        </g>
      )}
    </svg>
  );
}
