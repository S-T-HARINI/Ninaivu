import React from 'react';
import { KOLAM_CENTER_CIRCLE, KOLAM_PULLI_DOTS } from '../../constants/kolamReference';
import {
  SIKKU_LOOP_1_SEGMENTS,
  SIKKU_LOOP_2_SEGMENTS,
  segmentsToSvgPath,
} from '../../kolam/kolamGeometry';

interface KolamReferenceSvgProps {
  className?: string;
}

/**
 * Exact 3x3 sikku kolam reference model matching PPT slides 7 & 11 and Wireframes page 3.
 */
export const KolamReferenceSvg: React.FC<KolamReferenceSvgProps> = ({ className = '' }) => {
  const loop1Path = segmentsToSvgPath(SIKKU_LOOP_1_SEGMENTS, 100);
  const loop2Path = segmentsToSvgPath(SIKKU_LOOP_2_SEGMENTS, 100);

  return (
    <svg
      viewBox="0 0 100 100"
      className={`w-full h-full ${className}`}
      role="img"
      aria-label="Reference 3 by 3 sikku kolam pattern"
    >
      <path
        d={loop1Path}
        fill="none"
        stroke="#A54520"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={loop2Path}
        fill="none"
        stroke="#A54520"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={KOLAM_CENTER_CIRCLE.cx * 100}
        cy={KOLAM_CENTER_CIRCLE.cy * 100}
        r={KOLAM_CENTER_CIRCLE.r * 100}
        fill="none"
        stroke="#A54520"
        strokeWidth="2.8"
      />
      {KOLAM_PULLI_DOTS.map((p, idx) => (
        <circle key={idx} cx={p.x * 100} cy={p.y * 100} r="2.7" fill="#1C2433" />
      ))}
    </svg>
  );
};
