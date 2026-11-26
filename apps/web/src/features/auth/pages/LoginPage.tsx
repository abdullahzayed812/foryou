import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ApiError } from "@/lib/api-error";
import { MailIcon } from "@/components/ui/icons";
import { useLogin } from "@/features/auth/hooks";
import { loginFormSchema, type LoginFormValues } from "@/features/auth/form-schemas";
import {
  ActionButton,
  ApiErrorAlert,
  Field,
  PasswordField,
  ScreenHeader,
} from "@/features/auth/ui/components";

// Seeded by `npm run db:seed` (see apps/api/src/db/seed.ts) — only ever
// meaningful against a dev database, and `import.meta.env.DEV` is false in
// a production build, so this whole section is compiled out of any real
// deployment rather than just hidden by CSS.
const DEMO_ACCOUNTS = [
  { email: "customer@foryou.dev", labelKey: "auth.login.demoLoginCustomer" },
  { email: "seller@foryou.dev", labelKey: "auth.login.demoLoginSeller" },
  { email: "merchant@foryou.dev", labelKey: "auth.login.demoLoginMerchant" },
  { email: "admin@foryou.dev", labelKey: "auth.login.demoLoginAdmin" },
] as const;
const DEMO_PASSWORD = "Password123";

/** p5 — "مرحبًا بعودتك" sign-in. */
export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginFormSchema) });

  const goHome = () => void navigate("/dashboard", { replace: true });

  // An unverified account can't sign in — send the user to the resend screen
  // (p9) for that address instead of leaving them at a dead-end error.
  const onError = (error: unknown, email: string) => {
    if (error instanceof ApiError && error.code === "EMAIL_NOT_VERIFIED") {
      void navigate(`/verify-otp/resend?email=${encodeURIComponent(email)}`);
    }
  };

  const onSubmit = handleSubmit((data) => {
    login.mutate(data, { onSuccess: goHome, onError: (e) => onError(e, data.email) });
  });

  const fe = (m?: string) => (m ? t(m) : undefined);

  return (
    <>
      <ScreenHeader
        title={
          <>
            {t("auth.login.title")} <span aria-hidden="true">👋</span>
          </>
        }
        subtitle={t("auth.login.subtitle")}
      />

      <form onSubmit={onSubmit} noValidate className="fy-stack mt-7">
        <ApiErrorAlert error={login.error} />

        <Field
          label={t("auth.login.email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="auto"
          icon={<MailIcon />}
          error={fe(errors.email?.message)}
          {...register("email")}
        />
        <PasswordField
          label={t("auth.login.password")}
          autoComplete="current-password"
          error={fe(errors.password?.message)}
          {...register("password")}
        />

        <div className="-mt-0.5 mb-2 text-start">
          <Link to="/forgot-password" className="fy-link text-[14px]">
            {t("auth.login.forgotPassword")}
          </Link>
        </div>

        <ActionButton type="submit" loading={login.isPending}>
          {t("auth.login.submit")}
        </ActionButton>
      </form>

      <p className="fy-footnote mt-8">
        {t("auth.login.noAccount")}{" "}
        <Link to="/register" className="fy-link">
          {t("auth.login.createAccount")}
        </Link>
      </p>

      {import.meta.env.DEV && (
        <div className="mt-8 border-t border-dashed border-[var(--fy-border-strong)] pt-4">
          <p className="text-center text-xs font-medium text-[var(--fy-muted)]">
            {t("auth.login.demoLoginTitle")}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map(({ email, labelKey }) => (
              <button
                key={email}
                type="button"
                disabled={login.isPending}
                className="fy-button fy-button--secondary !min-h-10 !px-2 !text-[13px]"
                onClick={() =>
                  login.mutate(
                    { email, password: DEMO_PASSWORD },
                    { onSuccess: goHome, onError: (e) => onError(e, email) },
                  )
                }
              >
                {t(labelKey)}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
