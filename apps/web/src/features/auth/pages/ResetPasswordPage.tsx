import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ApiError } from "@/lib/api-error";
import { useResetPassword } from "@/features/auth/hooks";
import { resetFormSchema, type ResetFormValues } from "@/features/auth/form-schemas";
import { statusAssets } from "@/features/auth/ui/assets";
import {
  ActionButton,
  ApiErrorAlert,
  PasswordField,
  ScreenHeader,
} from "@/features/auth/ui/components";

/** p11 "إعادة تعيين كلمة المرور" → p12 "تم تغيير كلمة المرور بنجاح". */
export function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const reset = useResetPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormValues>({ resolver: zodResolver(resetFormSchema) });

  if (!token) return <Navigate to="/forgot-password" replace />;

  const onSubmit = handleSubmit(({ newPassword }) => reset.mutate({ token, newPassword }));
  const fe = (m?: string) => (m ? t(m) : undefined);

  if (reset.isSuccess) {
    return (
      <>
        <ScreenHeader
          illustration={{ src: statusAssets.passwordChanged, width: 210 }}
          title={t("auth.resetPassword.doneTitle")}
          subtitle={t("auth.resetPassword.doneBody")}
        />
        <ActionButton className="mt-8" onClick={() => void navigate("/login", { replace: true })}>
          {t("auth.resetPassword.goToLogin")}
        </ActionButton>
      </>
    );
  }

  const linkDead = reset.error instanceof ApiError && reset.error.code === "TOKEN_INVALID";

  return (
    <>
      <ScreenHeader
        // p11 has no extract of its own; it reuses p10's lock-and-refresh asset.
        illustration={{ src: statusAssets.forgotPassword, width: 190 }}
        title={t("auth.resetPassword.title")}
        subtitle={t("auth.resetPassword.subtitle")}
      />
      <form onSubmit={onSubmit} noValidate className="fy-stack mt-6">
        <ApiErrorAlert error={reset.error}>
          {linkDead && (
            <Link to="/forgot-password" className="fy-link mt-1 inline-block text-[13px]">
              {t("auth.resetPassword.requestNew")}
            </Link>
          )}
        </ApiErrorAlert>
        <PasswordField
          label={t("auth.resetPassword.newPassword")}
          labelPlacement="inside"
          placeholder={t("auth.resetPassword.newPasswordPh")}
          autoComplete="new-password"
          hint={t("auth.register.passwordHint")}
          error={fe(errors.newPassword?.message)}
          {...register("newPassword")}
        />
        <PasswordField
          label={t("auth.resetPassword.confirmPassword")}
          labelPlacement="inside"
          placeholder={t("auth.resetPassword.confirmPasswordPh")}
          autoComplete="new-password"
          error={fe(errors.confirmPassword?.message)}
          {...register("confirmPassword")}
        />
        <ActionButton type="submit" className="mt-2" loading={reset.isPending}>
          {t("auth.resetPassword.submit")}
        </ActionButton>
      </form>
    </>
  );
}
