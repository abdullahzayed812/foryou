import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "@/features/auth/store";
import { brandAssets } from "@/features/auth/ui/assets";
import { hasSeenOnboarding } from "../storage";

const MIN_SPLASH_MS = 1600;

/** p1 — brand splash. Holds for a beat while the session bootstrap
 * (App.tsx's silent /auth/refresh) settles, then routes onward. */
export function SplashPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const status = useAuthStore((s) => s.status);
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setMinElapsed(true), MIN_SPLASH_MS);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!minElapsed || status === "idle") return;
    if (status === "authenticated") void navigate("/dashboard", { replace: true });
    else void navigate(hasSeenOnboarding() ? "/login" : "/onboarding", { replace: true });
  }, [minElapsed, status, navigate]);

  return (
    <div className="fy-splash" role="status" aria-live="polite">
      <img src={brandAssets.splashBackground} alt="" aria-hidden="true" className="fy-splash__art" />
      <span className="fy-splash__spinner" aria-hidden="true" />
      <span className="sr-only">
        {t("common.appName")} — {t("common.loading")}
      </span>
    </div>
  );
}
