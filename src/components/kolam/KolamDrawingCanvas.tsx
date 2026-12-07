import React, { useCallback, useEffect, useRef } from 'react';
import { KOLAM_PULLI_DOTS, type NormalizedPoint } from '../../constants/kolamReference';
import { clientToNormalizedCanvasPoint } from '../../kolam/coordinateNormalizer';
import { appendPointToStroke, createStroke, mapPointerType } from '../../kolam/strokeCapture';
import type { KolamStroke } from '../../types/kolam';

interface KolamDrawingCanvasProps {
  strokes: KolamStroke[];
  onStrokesChange: (next: KolamStroke[]) => void;
  /** 'grid-3x3' for Kolam Copy / Recall; 'two-dots' for Practice screen */
  dotMode?: 'grid-3x3' | 'two-dots';
  /** Show faint dashed guide line for two-dots practice mode */
  showPracticeGuide?: boolean;
  taskStartMs: number;
  disabled?: boolean;
  ariaLabel?: string;
}

const TWO_DOTS: NormalizedPoint[] = [
  { x: 0.22, y: 0.5 },
  { x: 0.78, y: 0.5 },
];

export const KolamDrawingCanvas: React.FC<KolamDrawingCanvasProps> = ({
  strokes,
  onStrokesChange,
  dotMode = 'grid-3x3',
  showPracticeGuide = false,
  taskStartMs,
  disabled = false,
  ariaLabel = 'Kolam drawing canvas',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<KolamStroke | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const strokesRef = useRef<KolamStroke[]>(strokes);
  strokesRef.current = strokes;

  const drawScene = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(100, rect.width);
    const cssH = Math.max(100, rect.height);

    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    // Optional practice guide
    if (dotMode === 'two-dots' && showPracticeGuide) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = '#C9BBA8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(TWO_DOTS[0].x * cssW, TWO_DOTS[0].y * cssH);
      ctx.quadraticCurveTo(cssW * 0.5, cssH * 0.35, TWO_DOTS[1].x * cssW, TWO_DOTS[1].y * cssH);
      ctx.stroke();
      ctx.restore();
    }

    // Draw fixed pulli dots
    const dots = dotMode === 'two-dots' ? TWO_DOTS : KOLAM_PULLI_DOTS;
    const dotRadius = dotMode === 'two-dots' ? 6.5 : Math.max(4.5, Math.min(7, cssW * 0.022));
    ctx.fillStyle = '#1C2433';
    for (const dot of dots) {
      ctx.beginPath();
      ctx.arc(dot.x * cssW, dot.y * cssH, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw all completed + active terracotta strokes smoothly
    const allStrokes = activeStrokeRef.current
      ? [...strokesRef.current, activeStrokeRef.current]
      : strokesRef.current;

    ctx.strokeStyle = '#A54520';
    ctx.fillStyle = '#A54520';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const strokeWidth = Math.max(4.5, Math.min(7.5, cssW * 0.024));
    ctx.lineWidth = strokeWidth;

    for (const s of allStrokes) {
      const pts = s.points;
      if (pts.length === 0) continue;
      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x * cssW, pts[0].y * cssH, strokeWidth / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      ctx.beginPath();
      ctx.moveTo(pts[0].x * cssW, pts[0].y * cssH);
      for (let i = 1; i < pts.length - 1; i += 1) {
        const xc = ((pts[i].x + pts[i + 1].x) / 2) * cssW;
        const yc = ((pts[i].y + pts[i + 1].y) / 2) * cssH;
        ctx.quadraticCurveTo(pts[i].x * cssW, pts[i].y * cssH, xc, yc);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x * cssW, last.y * cssH);
      ctx.stroke();
    }

    ctx.restore();
  }, [dotMode, showPracticeGuide]);

  useEffect(() => {
    drawScene();
  }, [strokes, drawScene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => drawScene());
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [drawScene]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled || activePointerIdRef.current !== null) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if synthetic event in unit tests lacks capture
    }

    activePointerIdRef.current = e.pointerId;
    const rect = canvas.getBoundingClientRect();
    const norm = clientToNormalizedCanvasPoint(e.clientX, e.clientY, rect);
    const t = Math.max(0, performance.now() - taskStartMs);
    const strokeId = strokesRef.current.length + 1;

    activeStrokeRef.current = createStroke(strokeId, {
      strokeId,
      x: norm.x,
      y: norm.y,
      rawX: norm.rawX,
      rawY: norm.rawY,
      t,
      pressure: typeof e.pressure === 'number' && e.pressure > 0 ? e.pressure : 0.5,
      pointerType: mapPointerType(e.pointerType),
    });
    drawScene();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled || activePointerIdRef.current !== e.pointerId || !activeStrokeRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const norm = clientToNormalizedCanvasPoint(e.clientX, e.clientY, rect);
    const t = Math.max(0, performance.now() - taskStartMs);

    activeStrokeRef.current = appendPointToStroke(activeStrokeRef.current, {
      strokeId: activeStrokeRef.current.strokeId,
      x: norm.x,
      y: norm.y,
      rawX: norm.rawX,
      rawY: norm.rawY,
      t,
      pressure: typeof e.pressure === 'number' && e.pressure > 0 ? e.pressure : 0.5,
      pointerType: mapPointerType(e.pointerType),
    });
    drawScene();
  };

  const finishActiveStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        if (canvas.hasPointerCapture?.(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    }
    const finalized = activeStrokeRef.current;
    activeStrokeRef.current = null;
    activePointerIdRef.current = null;
    if (finalized && finalized.points.length > 0) {
      onStrokesChange([...strokesRef.current, finalized]);
    }
    drawScene();
  };

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishActiveStroke}
      onPointerCancel={finishActiveStroke}
      className="kolam-canvas-surface w-full h-full block cursor-crosshair"
    />
  );
};
