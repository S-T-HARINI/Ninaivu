import React from 'react';
import { KOLAM_CENTER_CIRCLE, KOLAM_PULLI_DOTS } from '../../constants/kolamReference';
import {
  SIKKU_LOOP_1_SEGMENTS,
  SIKKU_LOOP_2_SEGMENTS,
  segmentsToSvgPath,
} from '../../kolam/kolamGeometry';

interface KolamLogoSvgProps {
  size?: number;
  variant?: 'navy' | 'terracotta';
  className?: string;
}

export const KolamLogoSvg: React.FC<KolamLogoSvgProps> = ({
  size = 56,
  variant = 'navy',
  className = '',
}) => {
  const loop1Path = segmentsToSvgPath(SIKKU_LOOP_1_SEGMENTS, 100);
  const loop2Path = segmentsToSvgPath(SIKKU_LOOP_2_SEGMENTS, 100);

  const bg = variant === 'navy' ? '#1C2433' : '#FFFFFF';
  const stroke = variant === 'navy' ? '#F8F4EA' : '#A54520';
  const dot = variant === 'navy' ? '#D49B2A' : '#1C2433';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="Ninaivu 3x3 sikku kolam emblem"
    >
      <rect width="100" height="100" rx="22" fill={bg} />
      <path d={loop1Path} fill="none" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d={loop2Path} fill="none" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle
        cx={KOLAM_CENTER_CIRCLE.cx * 100}
        cy={KOLAM_CENTER_CIRCLE.cy * 100}
        r={KOLAM_CENTER_CIRCLE.r * 100}
        fill="none"
        stroke={stroke}
        strokeWidth="3.2"
      />
      {KOLAM_PULLI_DOTS.map((p, idx) => (
        <circle key={idx} cx={p.x * 100} cy={p.y * 100} r="3.4" fill={dot} />
      ))}
    </svg>
  );
};
