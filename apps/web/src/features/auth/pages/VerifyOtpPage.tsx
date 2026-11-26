import { useEffect, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ApiError } from "@/lib/api-error";
import { MailIcon, RefreshIcon, SendIcon } from "@/components/ui/icons";
import { useAddMerchantRole, useResendOtp, useVerifyOtp } from "@/features/auth/hooks";
import { useRegistrationDraft } from "@/features/auth/registration-draft";
import { statusAssets } from "@/features/auth/ui/assets";
import {
  ActionButton,
  ApiErrorAlert,
  ScreenHeader,
  SuccessAlert,
} from "@/features/auth/ui/components";
import { maskEmail } from "@/features/auth/ui/format";
import { OtpInput } from "@/features/auth/ui/OtpInput";

const RESEND_COOLDOWN_S = 60;

function useCooldown(initial = 0) {
  const [left, setLeft] = useState(initial);
  useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);
  return [left, () => setLeft(RESEND_COOLDOWN_S)] as const;
}

/** p7 "تأكيد حسابك" + p8 "انتهت صلاحية التحقق" (shown when the code expired). */
export function VerifyOtpPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get("email") ?? "";
  const verify = useVerifyOtp();
  const resend = useResendOtp();
  const addMerchant = useAddMerchantRole();
  const pendingMerchant = useRegistrationDraft((s) => s.pendingMerchant);
  const setPendingMerchant = useRegistrationDraft((s) => s.setPendingMerchant);
  const [code, setCode] = useState("");
  const [localError, setLocalError] = useState(false);
  const [resent, setResent] = useState(params.get("resent") === "1");
  const [cooldown, startCooldown] = useCooldown(params.get("resent") === "1" ? RESEND_COOLDOWN_S : 0);
  const [finishing, setFinishing] = useState(false);
  const clearForm = useRegistrationDraft((s) => s.clearForm);

  // Arriving from the review step: the account now exists, so the sign-up
  // draft — password included — has done its job.
  useEffect(() => clearForm(), [clearForm]);

  if (!email) return <Navigate to="/login" replace />;

  const expired = verify.error instanceof ApiError && verify.error.code === "OTP_EXPIRED";

  function submit(value = code) {
    if (!/^\d{6}$/.test(value)) return setLocalError(true);
    setLocalError(false);
    verify.mutate(
      { email, code: value },
      {
        onSuccess: async () => {
          // Second role picked on p20 (customer/seller + merchant): the account
          // now has a session, so add merchant to it before moving on.
          // On failure the payload stays in the draft so p19 can offer a retry.
          if (pendingMerchant) {
            setFinishing(true);
            try {
              await addMerchant.mutateAsync(pendingMerchant);
              setPendingMerchant(null);
            } catch {
              /* surfaced on /register/done */
            }
          }
          void navigate("/register/done", { replace: true });
        },
      },
    );
  }

  function doResend() {
    resend.mutate(
      { email },
      {
        onSuccess: () => {
          verify.reset();
          setCode("");
          setResent(true);
          startCooldown();
        },
      },
    );
  }

  if (expired) {
    return (
      <>
        <ScreenHeader
          illustration={{ src: statusAssets.emailExpired, width: 200 }}
          title={t("auth.verify.expiredTitle")}
          subtitle={t("auth.verify.expiredBody")}
        />
        <div className="fy-stack mt-7">
          <ApiErrorAlert error={resend.error} />
          <ActionButton
            loading={resend.isPending}
            icon={<RefreshIcon className="h-5 w-5" />}
            onClick={doResend}
          >
            {t("auth.verify.resendButton")}
          </ActionButton>
          <ActionButton variant="secondary" onClick={() => void navigate("/login")}>
            {t("auth.verify.backToLogin")}
          </ActionButton>
        </div>
      </>
    );
  }

  return (
    <>
      <ScreenHeader
        illustration={{ src: statusAssets.emailVerify, width: 190 }}
        title={t("auth.verify.title")}
        subtitle={
          <>
            {t("auth.verify.subtitle")}
            <bdi className="mt-1 block font-bold text-[var(--fy-ink-soft)]" dir="ltr">
              {maskEmail(email)}
            </bdi>
          </>
        }
      />

      <form
        noValidate
        className="fy-stack mt-6 !gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {resent && !verify.error && <SuccessAlert>{t("auth.otp.resendSuccess")}</SuccessAlert>}
        <ApiErrorAlert error={verify.error} />

        <OtpInput
          value={code}
          autoFocus
          invalid={localError || Boolean(verify.error)}
          disabled={verify.isPending || finishing}
          describedBy={localError ? "otp-error" : undefined}
          onChange={(v) => {
            setCode(v);
            setLocalError(false);
            if (/^\d{6}$/.test(v) && !verify.isPending) submit(v);
          }}
        />
        {localError && (
          <p id="otp-error" className="fy-field__error -mt-2" role="alert">
            {t("validation.otp")}
          </p>
        )}

        <ActionButton type="submit" loading={verify.isPending || finishing}>
          {t("auth.verify.submit")}
        </ActionButton>
      </form>

      <div className="mt-6 flex flex-col items-center gap-3">
        <p className="fy-divider w-full">{t("auth.verify.noEmail")}</p>
        <ApiErrorAlert error={resend.error} />
        <button
          type="button"
          className="fy-link inline-flex items-center gap-2 text-[14px]"
          disabled={resend.isPending || cooldown > 0}
          onClick={doResend}
        >
          <RefreshIcon className="h-[18px] w-[18px]" />
          {cooldown > 0
            ? t("auth.verify.resendIn", { s: cooldown })
            : t("auth.verify.resendLink")}
        </button>
      </div>
    </>
  );
}

/** p9 "إعادة إرسال التحقق" — reached from sign-in when the email is unverified. */
export function ResendVerificationPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get("email") ?? "";
  const resend = useResendOtp();

  if (!email) return <Navigate to="/login" replace />;

  return (
    <>
      <ScreenHeader
        illustration={{ src: statusAssets.emailResend, width: 190 }}
        title={t("auth.verify.resendTitle")}
        subtitle={t("auth.verify.resendSubtitle")}
      />

      <div className="fy-card mt-6 flex items-center gap-3 p-4">
        <span className="fy-icon-tile fy-icon-tile--sm !rounded-full">
          <MailIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1 text-start">
          <p className="text-[13px] font-bold text-[var(--fy-ink)]">{t("auth.verify.sendingTo")}</p>
          <p className="mt-0.5 truncate text-[14px] font-bold text-[var(--fy-ink-soft)]" dir="ltr">
            {maskEmail(email)}
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-[var(--fy-muted)]">
            {t("auth.verify.checkSpam")}
          </p>
        </div>
      </div>

      <div className="fy-stack mt-6">
        <ApiErrorAlert error={resend.error} />
        <ActionButton
          loading={resend.isPending}
          icon={<SendIcon className="h-5 w-5" />}
          onClick={() =>
            resend.mutate(
              { email },
              {
                onSuccess: () =>
                  void navigate(`/verify-otp?email=${encodeURIComponent(email)}&resent=1`, {
                    replace: true,
                  }),
              },
            )
          }
        >
          {t("auth.verify.resendButton")}
        </ActionButton>
        <ActionButton variant="secondary" onClick={() => void navigate("/login")}>
          {t("auth.verify.backToLogin")}
        </ActionButton>
      </div>
    </>
  );
}
