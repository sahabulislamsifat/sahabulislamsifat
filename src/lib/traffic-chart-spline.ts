export interface SplineCoord {
  x: number;
  y: number;
}

/**
 * Round the chart Y-axis maximum up so the middle gridline lands cleanly on an
 * even integer step (e.g., max 7 -> 8 so the midpoint reads 4).
 */
export function niceAxisMax(rawMax: number): number {
  if (!Number.isFinite(rawMax) || rawMax <= 0) return 2;
  const half = Math.max(1, rawMax / 2);
  if (half <= 10) return Math.ceil(half) * 2;
  const magnitude = 10 ** Math.floor(Math.log10(half));
  const step = magnitude / 2;
  return Math.ceil(half / step) * step * 2;
}

/**
 * Fritsch-Carlson monotone cubic Hermite spline so SVG traffic curves remain
 * smooth without ever overshooting below baseline zero or above peak values.
 */
export function monotonePath(coords: readonly SplineCoord[]): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) {
    return `M${coords[0]!.x.toFixed(1)},${coords[0]!.y.toFixed(1)}`;
  }
  if (coords.length === 2) {
    return `M${coords[0]!.x.toFixed(1)},${coords[0]!.y.toFixed(1)} L${coords[1]!.x.toFixed(1)},${coords[1]!.y.toFixed(1)}`;
  }

  const n = coords.length;
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = coords[i + 1]!.x - coords[i]!.x;
    slopes.push(dx === 0 ? 0 : (coords[i + 1]!.y - coords[i]!.y) / dx);
  }

  const tangents = Array.from({ length: n }, () => 0);
  tangents[0] = slopes[0]!;
  tangents[n - 1] = slopes[n - 2]!;
  for (let i = 1; i < n - 1; i++) {
    const prev = slopes[i - 1]!;
    const next = slopes[i]!;
    tangents[i] = prev * next <= 0 ? 0 : (prev + next) / 2;
  }

  for (let i = 0; i < n - 1; i++) {
    const slope = slopes[i]!;
    if (slope === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i]! / slope;
      const b = tangents[i + 1]! / slope;
      const sumSq = a * a + b * b;
      if (sumSq > 9) {
        const scale = 3 / Math.sqrt(sumSq);
        tangents[i] = scale * a * slope;
        tangents[i + 1] = scale * b * slope;
      }
    }
  }

  let d = `M${coords[0]!.x.toFixed(1)},${coords[0]!.y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = coords[i]!;
    const p1 = coords[i + 1]!;
    const dx = (p1.x - p0.x) / 3;
    const cp1x = p0.x + dx;
    const cp1y = p0.y + tangents[i]! * dx;
    const cp2x = p1.x - dx;
    const cp2y = p1.y - tangents[i + 1]! * dx;
    d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p1.x.toFixed(1)},${p1.y.toFixed(1)}`;
  }

  return d;
}

export function buildSplineAreaPath(
  coords: readonly SplineCoord[],
  plotBottom: number
): string {
  if (coords.length < 2) return "";
  const strokePath = monotonePath(coords);
  const first = coords[0]!;
  const last = coords[coords.length - 1]!;
  return `${strokePath} L${last.x.toFixed(1)},${plotBottom.toFixed(1)} L${first.x.toFixed(1)},${plotBottom.toFixed(1)} Z`;
}
