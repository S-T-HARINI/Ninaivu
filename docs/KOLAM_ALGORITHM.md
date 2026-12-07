# Sikku Kolam Behavioural Feature & Geometric Comparison Algorithm

- **Reference Pattern:** Exact `3×3` *sikku kolam* (`sikku-3x3-v1`) consisting of 9 *pulli* dots, a central closed circle around `(0.5, 0.5)`, and two intertwined C1-smooth braided loops around the 8 outer dots (`src/kolam/kolamGeometry.ts`).
- **Coordinate Normalization:** Pointer Events (`touch`, `pen`, `mouse`) are transformed into resolution-independent `[0, 1]` coordinates and resampled uniformly by arc length (`src/kolam/coordinateNormalizer.ts`).
- **Behavioural Signals Extracted (`src/kolam/featureExtractor.ts`):**
  - Total task duration & active drawing duration
  - Stroke count & finger/stylus lift count
  - Inter-stroke and intra-stroke dwell pause count (`>= 400ms`), total pause duration, and longest pause
  - Normalized stroke length, average drawing speed, and 12×12 spatial grid coverage
  - Restart count (capped at 1 permitted restart)
- **Geometric Comparison (`src/kolam/geometricComparator.ts`):**
  - Compares resampled user strokes strictly against the sampled reference curves (**excluding the 9 fixed grid dots**).
  - Computes bidirectional tolerance matching (`completeness` and `precision` within normalized radius `0.068`), mean bidirectional Chamfer distance, and 64×64 dilated raster IoU, blended into `[0, 1]` geometric similarity.
