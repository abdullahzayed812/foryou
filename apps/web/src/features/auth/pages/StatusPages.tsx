import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HomeIcon } from "@/components/ui/icons";
import { useAuthStore } from "@/features/auth/store";
import { useAddMerchantRole } from "@/features/auth/hooks";
import { useRegistrationDraft } from "@/features/auth/registration-draft";
import { statusAssets } from "@/features/auth/ui/assets";
import {
  ActionButton,
  ApiErrorAlert,
  InfoNote,
  ScreenHeader,
  StepIndicator,
} from "@/features/auth/ui/components";

/** p13 "انتهت الجلسة". */
export function SessionExpiredPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <>
      <ScreenHeader
        illustration={{ src: statusAssets.sessionExpired, width: 210 }}
        title={t("auth.status.sessionTitle")}
        subtitle={t("auth.status.sessionBody")}
      />
      <ActionButton className="mt-8" onClick={() => void navigate("/login", { replace: true })}>
        {t("auth.login.submit")}
      </ActionButton>
    </>
  );
}

/** p14 "لا يمكنك الوصول إلى هذه الصفحة". */
export function AccessDeniedPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const status = useAuthStore((s) => s.status);
  return (
    <>
      <ScreenHeader
        illustration={{ src: statusAssets.accessDenied, width: 210 }}
        title={t("auth.status.deniedTitle")}
        subtitle={t("auth.status.deniedBody")}
      />
      <ActionButton
        className="mt-8"
        icon={<HomeIcon className="h-5 w-5" />}
        onClick={() => void navigate(status === "authenticated" ? "/dashboard" : "/", { replace: true })}
      >
        {t("auth.status.deniedAction")}
      </ActionButton>
    </>
  );
}

/** p19 "تم إعداد حسابك بنجاح". */
export function SetupCompletePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const pendingMerchant = useRegistrationDraft((s) => s.pendingMerchant);
  const setPendingMerchant = useRegistrationDraft((s) => s.setPendingMerchant);
  const addMerchant = useAddMerchantRole();
  const steps = ["personal", "contact", "review"].map((s) => t(`auth.profile.steps.${s}`));

  return (
    <>
      <ScreenHeader
        beforeTitle={<StepIndicator steps={steps} current={steps.length} />}
        illustration={{ src: statusAssets.setupComplete, width: 230 }}
        title={t("auth.status.setupTitle")}
        subtitle={t("auth.status.setupBody")}
      />
      {pendingMerchant && (
        // The account exists and is signed in; only adding the second role
        // (POST /users/me/roles/merchant) failed after verification.
        <div className="fy-stack mt-5">
          <InfoNote>{t("auth.status.merchantRoleFailed")}</InfoNote>
          <ApiErrorAlert error={addMerchant.error} />
          <ActionButton
            variant="secondary"
            icon={false}
            loading={addMerchant.isPending}
            onClick={() =>
              addMerchant.mutate(pendingMerchant, { onSuccess: () => setPendingMerchant(null) })
            }
          >
            {t("auth.status.retryMerchant")}
          </ActionButton>
        </div>
      )}
      <ActionButton className="mt-8" onClick={() => void navigate("/dashboard", { replace: true })}>
        {t("auth.status.setupAction")}
      </ActionButton>
    </>
  );
}
