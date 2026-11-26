const KEY = "fy.onboarding.seen";

// Per-device convenience only — if storage is blocked (private mode, denied
// site data) the intro simply shows again next time.
export function hasSeenOnboarding(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function markOnboardingSeen(): void {
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {
    /* ignore */
  }
}
