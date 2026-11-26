/**
 * Asset registry for the shared pre-app screens. Every image here is an
 * original design asset (the supplied extracts, downscaled to ~3× their
 * largest on-screen size and re-encoded as WebP — no recolouring or
 * redrawing). The design page each one belongs to is noted alongside it.
 *
 * Folder: src/assets/shared/{brand,decor,onboarding,status,roles,account}
 */

// ---- brand (cropped from the full-page design rasters) ----
/** FY monogram in its cream disc + teal/gold ring — every auth page header (p2–p29). */
import logoMark from "@/assets/shared/brand/logo-mark.webp";
/** Splash ground with the logo + glow baked in; the drawn spinner was painted
 * out so a live one can sit on top (p1). */
import splashBackground from "@/assets/shared/brand/splash-background.webp";

// ---- decoration ----
/** Teal disc + gold ribbon, physical top-left corner of p5–p29. */
import decorCornerTop from "@/assets/shared/decor/corner-top.webp";
/** Mint waves + gold line along the bottom edge of p5–p29. */
import decorWaveBottom from "@/assets/shared/decor/wave-bottom.webp";
/** Teal/gold swoosh in the bottom-left corner of the onboarding slides (p2–p4),
 * cropped from the p2 raster and keyed off the cream ground. */
import decorOnboardingCorner from "@/assets/shared/decor/onboarding-corner.webp";

// ---- onboarding illustrations ----
import onboardingGlobalStores from "@/assets/shared/onboarding/slide-1-global-stores.webp"; // p2
import onboardingCompareOffers from "@/assets/shared/onboarding/slide-2-compare-offers.webp"; // p3
import onboardingTrustedChoice from "@/assets/shared/onboarding/slide-3-trusted-choice.webp"; // p4

// ---- status illustrations ----
import statusEmailVerify from "@/assets/shared/status/email-verify.webp"; // p7 confirm account
import statusEmailExpired from "@/assets/shared/status/email-expired.webp"; // p8 verification expired
import statusEmailResend from "@/assets/shared/status/email-resend.webp"; // p9 resend verification
import statusForgotPassword from "@/assets/shared/status/forgot-password.webp"; // p10 (+ p11, no own extract)
import statusPasswordChanged from "@/assets/shared/status/password-changed.webp"; // p12
import statusSessionExpired from "@/assets/shared/status/session-expired.webp"; // p13
import statusAccessDenied from "@/assets/shared/status/access-denied.webp"; // p14
import statusSetupComplete from "@/assets/shared/status/setup-complete.webp"; // p19

// ---- role cards (p20) ----
import roleCustomer from "@/assets/shared/roles/customer.webp";
import roleSeller from "@/assets/shared/roles/seller.webp";
import roleMerchant from "@/assets/shared/roles/merchant.webp";

export const brandAssets = { logoMark, splashBackground } as const;

export const decorAssets = {
  cornerTop: decorCornerTop,
  waveBottom: decorWaveBottom,
  onboardingCorner: decorOnboardingCorner,
} as const;

export const onboardingAssets = [
  onboardingGlobalStores,
  onboardingCompareOffers,
  onboardingTrustedChoice,
] as const;

export const statusAssets = {
  emailVerify: statusEmailVerify,
  emailExpired: statusEmailExpired,
  emailResend: statusEmailResend,
  forgotPassword: statusForgotPassword,
  passwordChanged: statusPasswordChanged,
  sessionExpired: statusSessionExpired,
  accessDenied: statusAccessDenied,
  setupComplete: statusSetupComplete,
} as const;

export const roleAssets = {
  customer: roleCustomer,
  seller: roleSeller,
  merchant: roleMerchant,
} as const;

/*
 * src/assets/shared/account/* (p30: deactivate / delete account flow) is
 * organised here too but not imported yet — that flow sits behind login, in
 * the account settings area, which is outside this task's pre-app scope:
 *   deactivate-or-delete.webp  — p30 "deactivate / delete account" chooser
 *   deactivated.webp           — p30 account deactivated
 *   deactivate-progress.webp   — p30 deactivation in progress
 *   delete.webp                — p30 delete confirmation
 *   delete-progress.webp       — p30 deletion in progress
 *   action-success.webp        — p30 action completed
 *   request-error.webp         — p30 request failed
 *   connection-lost.webp       — p30 connection lost
 */
