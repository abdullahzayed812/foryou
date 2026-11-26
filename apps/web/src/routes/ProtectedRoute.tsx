import { Navigate, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "@/features/auth/store";
import { hasSeenOnboarding } from "@/features/onboarding/storage";

export function ProtectedRoute() {
  const { t } = useTranslation();
  const status = useAuthStore((s) => s.status);
  const sessionExpired = useAuthStore((s) => s.sessionExpired);

  if (status === "idle") {
    return (
      <div className="flex min-h-full items-center justify-center py-24 text-neutral-500">
        {t("common.loading")}
      </div>
    );
  }

  if (status === "anonymous") {
    if (sessionExpired) return <Navigate to="/session-expired" replace />;
    // First visit on this device: show the splash + intro before sign-in.
    return <Navigate to={hasSeenOnboarding() ? "/login" : "/welcome"} replace />;
  }

  return <Outlet />;
}
