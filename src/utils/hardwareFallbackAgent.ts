/**
 * HardwareFallbackAgent — Sensor, Camera & Canvas Auto-Recovery Agent
 * Monitors hardware availability, releases inactive camera tracks to prevent
 * memory leaks, and enforces safe Canvas dimensions on mobile viewports.
 */

export function releaseInactiveCameraTracks(stream?: MediaStream | null): void {
  if (!stream) return;
  try {
    stream.getTracks().forEach((track) => {
      if (track.readyState === 'live') {
        track.stop();
      }
    });
  } catch {
    // ignore hardware release errors
  }
}

export function getSafeCanvasDimensions(
  width: number,
  height: number,
  maxDimension = 2048
): { width: number; height: number; scaled: boolean } {
  if (width <= 0 || height <= 0) {
    return { width: 800, height: 600, scaled: true };
  }
  const maxSide = Math.max(width, height);
  if (maxSide <= maxDimension) {
    return { width, height, scaled: false };
  }
  const ratio = maxDimension / maxSide;
  return {
    width: Math.round(width * ratio),
    height: Math.round(height * ratio),
    scaled: true
  };
}

export function isOrientationSensorSupported(): boolean {
  return typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
}
