import * as Location from 'expo-location';

/**
 * One-shot location capture. There is no background tracking in this app by
 * design: the pilgrim pins a place when they choose to, which costs almost no
 * battery and cannot be killed by an OEM power manager mid-walk.
 */

export type Pin = {
  lat: number;
  lng: number;
  /** Radius of uncertainty in metres, as reported by the OS. */
  accuracy: number | null;
  capturedAt: string;
};

export type PinResult =
  | { ok: true; pin: Pin }
  | { ok: false; reason: 'denied' | 'services-off' | 'timeout' | 'error'; message?: string };

/** How long we wait for a fix before telling the user to move to open sky. */
const FIX_TIMEOUT_MS = 20_000;

export async function hasLocationPermission(): Promise<boolean> {
  const { granted } = await Location.getForegroundPermissionsAsync();
  return granted;
}

export async function requestLocationPermission(): Promise<boolean> {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  return granted;
}

export async function capturePin(): Promise<PinResult> {
  try {
    if (!(await Location.hasServicesEnabledAsync())) {
      return { ok: false, reason: 'services-off' };
    }

    const permitted =
      (await hasLocationPermission()) || (await requestLocationPermission());
    if (!permitted) return { ok: false, reason: 'denied' };

    const position = await withTimeout(
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      }),
      FIX_TIMEOUT_MS,
    );

    if (!position) return { ok: false, reason: 'timeout' };

    return {
      ok: true,
      pin: {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy ?? null,
        capturedAt: new Date(position.timestamp).toISOString(),
      },
    };
  } catch (error) {
    return {
      ok: false,
      reason: 'error',
      message: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * `getCurrentPositionAsync` can hang indefinitely indoors. Resolving to null
 * lets the UI show actionable advice instead of a spinner that never stops.
 */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

/**
 * A faster, coarser fix used to pre-warm the GPS while the user is still filling
 * in the form, so tapping "pin" feels instant. Failures are ignored.
 */
export async function warmUpLocation(): Promise<void> {
  try {
    if (!(await hasLocationPermission())) return;
    await Location.getLastKnownPositionAsync({ maxAge: 60_000 });
  } catch {
    // Pre-warming is an optimisation; never surface its failure.
  }
}
