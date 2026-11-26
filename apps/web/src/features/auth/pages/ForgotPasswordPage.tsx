import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MailIcon, SendIcon } from "@/components/ui/icons";
import { useForgotPassword } from "@/features/auth/hooks";
import { forgotFormSchema, type ForgotFormValues } from "@/features/auth/form-schemas";
import { statusAssets } from "@/features/auth/ui/assets";
import {
  ActionButton,
  ApiErrorAlert,
  Field,
  ScreenHeader,
} from "@/features/auth/ui/components";
import { maskEmail } from "@/features/auth/ui/format";

/** p10 "نسيت كلمة المرور؟" and its "link sent" confirmation. */
export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const forgot = useForgotPassword();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ForgotFormValues>({ resolver: zodResolver(forgotFormSchema) });

  const onSubmit = handleSubmit((data) => forgot.mutate(data));
  const fe = (m?: string) => (m ? t(m) : undefined);
  const backToLogin = (
    <ActionButton variant="secondary" onClick={() => void navigate("/login")}>
      {t("auth.forgotPassword.backToLogin")}
    </ActionButton>
  );

  // The API answers 202 whether or not the address has an account, so this
  // only confirms the request was accepted — never that the email exists.
  if (forgot.isSuccess) {
    const email = getValues("email");
    return (
      <>
        <ScreenHeader
          illustration={{ src: statusAssets.emailVerify, width: 190 }}
          title={t("auth.forgotPassword.sentTitle")}
          subtitle={t("auth.forgotPassword.sentBody", { email: maskEmail(email) })}
        />
        <div className="fy-stack mt-7">
          <ActionButton
            loading={forgot.isPending}
            icon={<SendIcon className="h-5 w-5" />}
            onClick={() => forgot.mutate({ email })}
          >
            {t("auth.forgotPassword.resend")}
          </ActionButton>
          {backToLogin}
        </div>
      </>
    );
  }

  return (
    <>
      <ScreenHeader
        illustration={{ src: statusAssets.forgotPassword, width: 190 }}
        title={t("auth.forgotPassword.title")}
        subtitle={t("auth.forgotPassword.subtitle")}
      />
      <form onSubmit={onSubmit} noValidate className="fy-stack mt-6">
        <ApiErrorAlert error={forgot.error} />
        <Field
          label={t("auth.forgotPassword.email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="auto"
          icon={<MailIcon />}
          error={fe(errors.email?.message)}
          {...register("email")}
        />
        <ActionButton
          type="submit"
          className="mt-2"
          loading={forgot.isPending}
          icon={<SendIcon className="h-5 w-5" />}
        >
          {t("auth.forgotPassword.submit")}
        </ActionButton>
        {backToLogin}
      </form>
    </>
  );
}
