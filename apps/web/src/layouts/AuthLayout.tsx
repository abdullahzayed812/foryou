import { Outlet, useMatches } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "@/features/auth/ui/fonts";
import { decorAssets } from "@/features/auth/ui/assets";
import { BackButton } from "@/features/auth/ui/components";

/** Route `handle` for screens inside this shell. `back` is a path, or
 * "history" to step back through the browser history (multi-step flows). */
export interface AuthRouteHandle {
  back?: string | "history";
}

/**
 * Shared shell of every pre-app form/status screen (design p5–p20): the
 * cream ground, the teal/gold corner (top-left) and mint wave (bottom), the
 * back arrow over the corner art, and a centred mobile-width column.
 */
export function AuthLayout() {
  const { t, i18n } = useTranslation();
  const matches = useMatches();
  const handle = matches.at(-1)?.handle as AuthRouteHandle | undefined;
  const nextLang = i18n.resolvedLanguage === "ar" ? "en" : "ar";

  return (
    <div className="fy-screen">
      <img src={decorAssets.cornerTop} alt="" aria-hidden="true" className="fy-decor fy-decor--top" />
      <img
        src={decorAssets.waveBottom}
        alt=""
        aria-hidden="true"
        className="fy-decor fy-decor--bottom"
      />
      <div className="fy-topbar">
        {handle?.back ? (
          <BackButton to={handle.back === "history" ? undefined : handle.back} />
        ) : (
          <span />
        )}
        <button
          type="button"
          className="fy-lang"
          lang={nextLang}
          onClick={() => void i18n.changeLanguage(nextLang)}
        >
          {t("authUi.switchLanguage")}
        </button>
      </div>
      <main className="fy-column">
        <Outlet />
      </main>
    </div>
  );
}
