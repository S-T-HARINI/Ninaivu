import type { KolamStroke } from '../types/kolam';
import { resampleStrokesNormalized } from './coordinateNormalizer';
import { compareStrokesToPattern } from './geometricComparator';

export function compareRecalledKolam(
  recallStrokes: KolamStroke[],
  initialCopyStrokes?: KolamStroke[],
) {
  const vsReference = compareStrokesToPattern(recallStrokes);
  let similarityToInitialCopy: number | undefined;

  if (initialCopyStrokes && initialCopyStrokes.length > 0) {
    const initialPts = resampleStrokesNormalized(initialCopyStrokes, 0.014);
    if (initialPts.length >= 3) {
      similarityToInitialCopy = compareStrokesToPattern(
        recallStrokes,
        initialPts,
        'initial-copy-self',
      ).similarity;
    }
  }

  return {
    vsReference,
    similarityToInitialCopy,
  };
}
