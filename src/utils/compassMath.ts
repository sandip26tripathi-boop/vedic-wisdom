/**
 * Compass & Satellite Geodesic Math Utilities — VastuVeda AI (Vedic Wisdom)
 * - True North bearing computation for Android (`deviceorientationabsolute`) & iOS (`webkitCompassHeading`)
 * - Screen orientation angle compensation (`screen.orientation.angle`)
 * - 500ms oil-damped circular vector low-pass filter (`atan2(sin, cos)`)
 * - Continuous unwrapped angle tracking (zero 0°/360° needle spin-around)
 * - Exact Shoelace polygon centroid (Brahmasthan) & geodesic ray projection for Leaflet
 */

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface CircularFilterState {
  sin: number;
  cos: number;
  seeded: boolean;
  lastTimestampMs: number;
}

export interface BrahmasthanPolygonMetrics {
  centroid: LatLngPoint;
  areaSqM: number;
  areaSqFt: number;
  radiusMeters: number;
  frontWallBearingDeg: number;
  frontOutwardBearingDeg: number;
  isValidPolygon: boolean;
}

const EARTH_METERS_PER_DEG_LAT = 111320;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function normalizeAngle(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  return ((deg % 360) + 360) % 360;
}

/**
 * Signed shortest angular difference from `fromDeg` to `toDeg` in range [-180, +180).
 */
export function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  const diff = ((toDeg - fromDeg + 540) % 360) - 180;
  return diff === -180 ? 180 : diff;
}

/**
 * Returns the active screen rotation angle in degrees (0, 90, 180, 270).
 */
export function getScreenOrientationAngle(): number {
  if (typeof window === 'undefined') return 0;
  const modernAngle = window.screen?.orientation?.angle;
  if (typeof modernAngle === 'number' && Number.isFinite(modernAngle)) {
    return normalizeAngle(modernAngle);
  }
  const legacyAngle = (window as unknown as { orientation?: number }).orientation;
  if (typeof legacyAngle === 'number' && Number.isFinite(legacyAngle)) {
    return normalizeAngle(legacyAngle);
  }
  return 0;
}

/**
 * Android / W3C `deviceorientationabsolute` clockwise True North bearing:
 * `(360 - alpha + screenAngle) % 360`
 */
export function computeTrueNorthFromAlpha(alpha: number, screenAngle = getScreenOrientationAngle()): number {
  return normalizeAngle(360 - alpha + screenAngle);
}

/**
 * iOS Safari `webkitCompassHeading` clockwise bearing with screen orientation compensation.
 */
export function computeTrueNorthFromWebkitHeading(
  webkitCompassHeading: number,
  screenAngle = getScreenOrientationAngle()
): number {
  return normalizeAngle(webkitCompassHeading + screenAngle);
}

export function createCircularFilterState(): CircularFilterState {
  return {
    sin: 0,
    cos: 1,
    seeded: false,
    lastTimestampMs: 0
  };
}

/**
 * Time-based oil-damped circular vector low-pass filter (`tauMs = 500` ms default).
 * Smoothly averages unit-circle vectors `(sin, cos)` so `359° <-> 1°` never jumps.
 */
export function stepCircularLowPass(
  state: CircularFilterState,
  rawDeg: number,
  nowMs: number,
  tauMs = 500
): number {
  const norm = normalizeAngle(rawDeg);
  const rad = norm * DEG_TO_RAD;
  const rawSin = Math.sin(rad);
  const rawCos = Math.cos(rad);

  if (!state.seeded) {
    state.sin = rawSin;
    state.cos = rawCos;
    state.seeded = true;
    state.lastTimestampMs = nowMs;
    return norm;
  }

  const dtMs = Math.min(250, Math.max(4, nowMs - state.lastTimestampMs));
  state.lastTimestampMs = nowMs;

  const alpha = 1 - Math.exp(-dtMs / tauMs);
  state.sin = state.sin * (1 - alpha) + rawSin * alpha;
  state.cos = state.cos * (1 - alpha) + rawCos * alpha;

  // Guard against near-zero vector collapse if sensor abruptly flips 180°
  const mag = Math.hypot(state.sin, state.cos);
  if (mag < 1e-4) {
    state.sin = rawSin;
    state.cos = rawCos;
  } else {
    state.sin /= mag;
    state.cos /= mag;
  }

  return normalizeAngle(Math.atan2(state.sin, state.cos) * RAD_TO_DEG);
}

/**
 * Circular mean of an array of degree samples using `atan2(sumSin, sumCos)`.
 */
export function computeCircularMeanDegrees(samplesDeg: number[]): number {
  if (samplesDeg.length === 0) return 0;
  let sumSin = 0;
  let sumCos = 0;
  for (const deg of samplesDeg) {
    const rad = normalizeAngle(deg) * DEG_TO_RAD;
    sumSin += Math.sin(rad);
    sumCos += Math.cos(rad);
  }
  if (Math.hypot(sumSin, sumCos) < 1e-6) {
    return normalizeAngle(samplesDeg[samplesDeg.length - 1]);
  }
  return normalizeAngle(Math.atan2(sumSin, sumCos) * RAD_TO_DEG);
}

/**
 * Advances a cumulative unwrapped visual angle along the shortest arc toward `targetDeg`,
 * preventing CSS compass dials from spinning 358° backward when crossing North (0°/360°).
 */
export function advanceUnwrappedAngle(currentVisualDeg: number, targetDeg: number): number {
  const delta = shortestAngleDelta(normalizeAngle(currentVisualDeg), normalizeAngle(targetDeg));
  return currentVisualDeg + delta;
}

/**
 * Projects a point from `(lat, lng)` along clockwise True North `bearingDeg` by `distanceMeters`.
 */
export function projectGeoPoint(
  origin: LatLngPoint,
  bearingDeg: number,
  distanceMeters: number
): LatLngPoint {
  const rad = normalizeAngle(bearingDeg) * DEG_TO_RAD;
  const northMeters = distanceMeters * Math.cos(rad);
  const eastMeters = distanceMeters * Math.sin(rad);
  const cosLat = Math.max(0.05, Math.cos(origin.lat * DEG_TO_RAD));

  return {
    lat: origin.lat + northMeters / EARTH_METERS_PER_DEG_LAT,
    lng: origin.lng + eastMeters / (EARTH_METERS_PER_DEG_LAT * cosLat)
  };
}

/**
 * Computes the clockwise True North bearing from point A to point B (0° = N, 90° = E).
 */
export function computeGeoBearing(from: LatLngPoint, to: LatLngPoint): number {
  const meanLat = ((from.lat + to.lat) / 2) * DEG_TO_RAD;
  const cosLat = Math.max(0.05, Math.cos(meanLat));
  const dy = (to.lat - from.lat) * EARTH_METERS_PER_DEG_LAT;
  const dx = (to.lng - from.lng) * EARTH_METERS_PER_DEG_LAT * cosLat;
  if (Math.hypot(dx, dy) < 1e-6) return 0;
  return normalizeAngle(Math.atan2(dx, dy) * RAD_TO_DEG);
}

/**
 * Computes the exact area-weighted geometric polygon centroid (Brahmasthan) in local
 * metric tangent-plane coordinates using the Shoelace formula.
 * Falls back cleanly for 1–2 points or degenerate/collinear polygons.
 */
export function computePolygonBrahmasthan(corners: LatLngPoint[]): BrahmasthanPolygonMetrics {
  if (corners.length === 0) {
    return {
      centroid: { lat: 23.2599, lng: 77.4126 },
      areaSqM: 0,
      areaSqFt: 0,
      radiusMeters: 18,
      frontWallBearingDeg: 0,
      frontOutwardBearingDeg: 0,
      isValidPolygon: false
    };
  }

  const meanLat = corners.reduce((acc, p) => acc + p.lat, 0) / corners.length;
  const meanLng = corners.reduce((acc, p) => acc + p.lng, 0) / corners.length;
  const cosLat = Math.max(0.05, Math.cos(meanLat * DEG_TO_RAD));

  const pts = corners.map((p) => ({
    x: (p.lng - meanLng) * EARTH_METERS_PER_DEG_LAT * cosLat,
    y: (p.lat - meanLat) * EARTH_METERS_PER_DEG_LAT
  }));

  if (pts.length === 1) {
    return {
      centroid: { ...corners[0] },
      areaSqM: 0,
      areaSqFt: 0,
      radiusMeters: 16,
      frontWallBearingDeg: 0,
      frontOutwardBearingDeg: 0,
      isValidPolygon: false
    };
  }

  if (pts.length === 2) {
    const cx = (pts[0].x + pts[1].x) / 2;
    const cy = (pts[0].y + pts[1].y) / 2;
    const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    const edgeBearing = computeGeoBearing(corners[0], corners[1]);
    return {
      centroid: {
        lat: meanLat + cy / EARTH_METERS_PER_DEG_LAT,
        lng: meanLng + cx / (EARTH_METERS_PER_DEG_LAT * cosLat)
      },
      areaSqM: 0,
      areaSqFt: 0,
      radiusMeters: Math.max(12, Math.min(120, dist * 0.75)),
      frontWallBearingDeg: edgeBearing,
      frontOutwardBearingDeg: normalizeAngle(edgeBearing - 90),
      isValidPolygon: false
    };
  }

  // Exact Shoelace area & centroid for N >= 3 polygon
  let doubleArea = 0;
  let cxAcc = 0;
  let cyAcc = 0;

  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const cross = p1.x * p2.y - p2.x * p1.y;
    doubleArea += cross;
    cxAcc += (p1.x + p2.x) * cross;
    cyAcc += (p1.y + p2.y) * cross;
  }

  const signedArea = doubleArea / 2;
  const absArea = Math.abs(signedArea);

  let cx = 0;
  let cy = 0;
  const isDegenerate = absArea < 0.25; // < 0.25 sq meters
  if (!isDegenerate) {
    cx = cxAcc / (3 * doubleArea);
    cy = cyAcc / (3 * doubleArea);
  }

  const centroid: LatLngPoint = {
    lat: meanLat + cy / EARTH_METERS_PER_DEG_LAT,
    lng: meanLng + cx / (EARTH_METERS_PER_DEG_LAT * cosLat)
  };

  let maxRadius = 0;
  for (const p of pts) {
    const d = Math.hypot(p.x - cx, p.y - cy);
    if (d > maxRadius) maxRadius = d;
  }

  // Compute front edge (Corner 1 -> Corner 2) outward normal pointing away from Brahmasthan
  const ex = pts[1].x - pts[0].x;
  const ey = pts[1].y - pts[0].y;
  const frontWallBearingDeg = computeGeoBearing(corners[0], corners[1]);

  let frontOutwardBearingDeg = normalizeAngle(frontWallBearingDeg - 90);
  if (Math.hypot(ex, ey) > 1e-4) {
    const midX = (pts[0].x + pts[1].x) / 2;
    const midY = (pts[0].y + pts[1].y) / 2;
    const toMidX = midX - cx;
    const toMidY = midY - cy;

    // Two unit-orthogonal candidates to edge (ex, ey)
    const n1x = -ey;
    const n1y = ex;
    const n2x = ey;
    const n2y = -ex;

    const dot1 = n1x * toMidX + n1y * toMidY;
    const outX = dot1 >= 0 ? n1x : n2x;
    const outY = dot1 >= 0 ? n1y : n2y;
    frontOutwardBearingDeg = normalizeAngle(Math.atan2(outX, outY) * RAD_TO_DEG);
  }

  const radiusMeters = Math.max(10, Math.min(140, maxRadius * 1.28));

  return {
    centroid,
    areaSqM: absArea,
    areaSqFt: absArea * 10.7639104,
    radiusMeters,
    frontWallBearingDeg,
    frontOutwardBearingDeg,
    isValidPolygon: !isDegenerate
  };
}

/**
 * Computes exact ground distance in meters between two geographic coordinates
 * using local tangent-plane projection (accurate to centimeters over property scales).
 */
export function computeGeoDistanceMeters(a: LatLngPoint, b: LatLngPoint): number {
  const meanLat = ((a.lat + b.lat) / 2) * DEG_TO_RAD;
  const cosLat = Math.max(0.05, Math.cos(meanLat));
  const dy = (b.lat - a.lat) * EARTH_METERS_PER_DEG_LAT;
  const dx = (b.lng - a.lng) * EARTH_METERS_PER_DEG_LAT * cosLat;
  return Math.hypot(dx, dy);
}

/**
 * Computes total walked path length in meters.
 */
export function computePathLengthMeters(points: LatLngPoint[], closed = false): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += computeGeoDistanceMeters(points[i - 1], points[i]);
  }
  if (closed && points.length >= 3) {
    total += computeGeoDistanceMeters(points[points.length - 1], points[0]);
  }
  return total;
}

function perpendicularDistanceMeters(
  pt: LatLngPoint,
  lineStart: LatLngPoint,
  lineEnd: LatLngPoint
): number {
  const meanLat = ((lineStart.lat + lineEnd.lat + pt.lat) / 3) * DEG_TO_RAD;
  const cosLat = Math.max(0.05, Math.cos(meanLat));

  const ax = (lineStart.lng - pt.lng) * EARTH_METERS_PER_DEG_LAT * cosLat;
  const ay = (lineStart.lat - pt.lat) * EARTH_METERS_PER_DEG_LAT;
  const bx = (lineEnd.lng - pt.lng) * EARTH_METERS_PER_DEG_LAT * cosLat;
  const by = (lineEnd.lat - pt.lat) * EARTH_METERS_PER_DEG_LAT;

  const dx = bx - ax;
  const dy = by - ay;
  const segLen = Math.hypot(dx, dy);
  if (segLen < 1e-4) return Math.hypot(ax, ay);

  // Distance from origin (0,0) to segment (ax,ay)-(bx,by)
  return Math.abs(ax * by - ay * bx) / segLen;
}

/**
 * Simplifies a walked GPS trace into crisp draggable polygon vertices using
 * Ramer-Douglas-Peucker simplification while preserving plot corner geometry.
 */
export function simplifyGeoTrace(points: LatLngPoint[], toleranceMeters = 1.6): LatLngPoint[] {
  if (points.length <= 4) return points;

  const rdp = (pts: LatLngPoint[], eps: number): LatLngPoint[] => {
    if (pts.length <= 2) return pts;
    let maxDist = 0;
    let maxIdx = 0;
    const first = pts[0];
    const last = pts[pts.length - 1];

    for (let i = 1; i < pts.length - 1; i++) {
      const d = perpendicularDistanceMeters(pts[i], first, last);
      if (d > maxDist) {
        maxDist = d;
        maxIdx = i;
      }
    }

    if (maxDist > eps) {
      const left = rdp(pts.slice(0, maxIdx + 1), eps);
      const right = rdp(pts.slice(maxIdx), eps);
      return [...left.slice(0, -1), ...right];
    }
    return [first, last];
  };

  let simplified = rdp(points, toleranceMeters);

  // Drop closing point if it sits within 2.5m of the starting point
  if (
    simplified.length > 3 &&
    computeGeoDistanceMeters(simplified[0], simplified[simplified.length - 1]) < 2.5
  ) {
    simplified = simplified.slice(0, -1);
  }

  // If still dense (> 16 vertices), increase tolerance gently so corner markers stay clean & draggable
  let eps = toleranceMeters * 1.5;
  while (simplified.length > 16 && eps < 8) {
    simplified = rdp(simplified, eps);
    eps *= 1.4;
  }

  return simplified.length >= 3 ? simplified : points.slice(0, Math.min(points.length, 12));
}

