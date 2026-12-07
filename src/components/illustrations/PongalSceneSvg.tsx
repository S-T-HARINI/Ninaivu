import React from 'react';

/**
 * Culturally familiar Tamil Pongal festival courtyard scene containing:
 * 1. Sun (rising sun with rays)
 * 2. Sugarcane stalks (bundled on left & right)
 * 3. Overflowing clay Pongal pot on firewood stove
 * 4. Traditional kolam on courtyard floor
 * 5. Decorated Pongal cow (right side)
 */
export const PongalSceneSvg: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 360 240"
      className={`w-full h-auto rounded-2xl border border-[#D6CFC2] ${className}`}
      role="img"
      aria-label="Tamil Pongal scene with rising sun, sugarcane, overflowing Pongal pot, kolam, and decorated cow"
    >
      {/* Warm sky & courtyard ground */}
      <rect width="360" height="150" fill="#FDF3DC" />
      <rect y="150" width="360" height="90" fill="#E8D8BE" />
      <line x1="0" y1="150" x2="360" y2="150" stroke="#C9B79C" strokeWidth="2" />

      {/* 1. Rising Sun */}
      <g>
        <circle cx="295" cy="52" r="24" fill="#F59E0B" />
        <circle cx="295" cy="52" r="18" fill="#FBBF24" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <line
              key={deg}
              x1={295 + Math.cos(rad) * 28}
              y1={52 + Math.sin(rad) * 28}
              x2={295 + Math.cos(rad) * 36}
              y2={52 + Math.sin(rad) * 36}
              stroke="#D97706"
              strokeWidth="3"
              strokeLinecap="round"
            />
          );
        })}
      </g>

      {/* 2. Sugarcane stalks */}
      <g>
        {/* Left sugarcane pair */}
        <line x1="48" y1="158" x2="66" y2="30" stroke="#4D7C0F" strokeWidth="8" strokeLinecap="round" />
        <line x1="62" y1="158" x2="78" y2="34" stroke="#65A30D" strokeWidth="7" strokeLinecap="round" />
        {[55, 85, 115, 140].map((y, idx) => (
          <line key={idx} x1={62 - idx * 3} y1={y} x2={75 - idx * 3} y2={y + 2} stroke="#ECFCCB" strokeWidth="2" />
        ))}
        {/* Leaves */}
        <path d="M66 30 C44 18, 30 28, 24 44" fill="none" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
        <path d="M68 32 C86 16, 98 22, 108 36" fill="none" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
        <path d="M78 34 C94 26, 108 34, 114 48" fill="none" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
      </g>

      {/* 3. Firewood stove + Pongal pot overflowing */}
      <g>
        {/* Three-stone hearth + firewood */}
        <rect x="132" y="150" width="96" height="14" rx="4" fill="#78350F" />
        <path d="M162 150 Q170 132 178 150 Q186 130 194 150" fill="#EA580C" />
        <path d="M168 150 Q178 138 188 150" fill="#FACC15" />

        {/* Clay Pongal pot */}
        <ellipse cx="180" cy="126" rx="34" ry="26" fill="#A54520" stroke="#6B2810" strokeWidth="2.5" />
        <rect x="160" y="96" width="40" height="10" rx="5" fill="#8C3616" stroke="#6B2810" strokeWidth="2" />
        {/* Turmeric leaf collar */}
        <path d="M150 107 Q180 116 210 107" fill="none" stroke="#FBBF24" strokeWidth="4" />
        {/* Overflowing white pongal foam */}
        <path
          d="M162 96 C162 84, 198 84, 198 96 C206 96, 208 106, 198 112 C192 115, 194 126, 188 124 C182 122, 180 112, 174 114 C166 116, 158 108, 162 96 Z"
          fill="#FFFFFF"
          stroke="#E5E0D5"
          strokeWidth="1.5"
        />
      </g>

      {/* 4. Traditional courtyard Kolam on the ground */}
      <g transform="translate(86, 196)">
        <ellipse cx="0" cy="0" rx="44" ry="20" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
        <ellipse cx="0" cy="0" rx="22" ry="10" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="0" cy="0" r="3" fill="#A54520" />
        <circle cx="-16" cy="0" r="2.5" fill="#1C2433" />
        <circle cx="16" cy="0" r="2.5" fill="#1C2433" />
        <circle cx="0" cy="-10" r="2.5" fill="#1C2433" />
        <circle cx="0" cy="10" r="2.5" fill="#1C2433" />
      </g>

      {/* 5. Decorated Pongal Cow */}
      <g transform="translate(236, 120)">
        {/* Legs */}
        <rect x="20" y="48" width="8" height="28" rx="3" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.5" />
        <rect x="34" y="48" width="8" height="28" rx="3" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.5" />
        <rect x="64" y="48" width="8" height="28" rx="3" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.5" />
        <rect x="78" y="48" width="8" height="28" rx="3" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.5" />
        {/* Body */}
        <rect x="16" y="18" width="74" height="38" rx="16" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
        {/* Hump */}
        <ellipse cx="32" cy="16" rx="12" ry="9" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
        {/* Flower garland */}
        <path d="M18 22 Q24 40 34 38" fill="none" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 3" />
        {/* Head */}
        <ellipse cx="14" cy="24" rx="13" ry="11" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
        {/* Painted horns */}
        <path d="M8 14 C2 4, 6 0, 12 8" fill="none" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M18 14 C22 4, 26 2, 22 10" fill="none" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="10" cy="22" r="2" fill="#1C2433" />
        {/* Tail */}
        <path d="M90 26 Q102 36 96 54" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
};
