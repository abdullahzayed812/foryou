import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MailIcon, UserIcon } from "@/components/ui/icons";
import { registerFormSchema, type RegisterFormValues } from "@/features/auth/form-schemas";
import { useRegistrationDraft, type SignupRole } from "@/features/auth/registration-draft";
import { ActionButton, Field, PasswordField, ScreenHeader } from "@/features/auth/ui/components";

const PRESELECTABLE: SignupRole[] = ["customer", "seller", "merchant"];

/**
 * p6 — "إنشاء حساب جديد". Collects the account credentials; the account
 * itself is created at the end of the setup flow (see registration-draft.ts
 * for why), so this step only validates and moves on to role selection.
 */
export function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const draft = useRegistrationDraft();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      fullName: draft.account?.fullName ?? "",
      email: draft.account?.email ?? "",
      password: draft.account?.password ?? "",
      confirmPassword: draft.account?.password ?? "",
    },
  });

  const onSubmit = handleSubmit(({ fullName, email, password }) => {
    const prevEmail = draft.account?.email;
    draft.setAccount({ fullName, email, password });
    // Keep the contact step's email in sync if the user came back and changed it.
    if (draft.contact && prevEmail !== email) draft.setContact({ ...draft.contact, email });
    // Old deep links (/register/seller …) arrive here with ?role= preselected.
    const role = params.get("role") as SignupRole | null;
    if (role && PRESELECTABLE.includes(role) && draft.roles.length === 0) draft.setRoles([role]);
    void navigate("/register/role");
  });

  const fe = (m?: string) => (m ? t(m) : undefined);

  return (
    <>
      <ScreenHeader title={t("auth.signup.title")} subtitle={t("auth.signup.subtitle")} />

      <form onSubmit={onSubmit} noValidate className="fy-stack mt-7">
        <Field
          label={t("auth.signup.fullName")}
          autoComplete="name"
          icon={<UserIcon />}
          error={fe(errors.fullName?.message)}
          {...register("fullName")}
        />
        <Field
          label={t("auth.signup.email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="auto"
          icon={<MailIcon />}
          error={fe(errors.email?.message)}
          {...register("email")}
        />
        <PasswordField
          label={t("auth.signup.password")}
          autoComplete="new-password"
          hint={t("auth.register.passwordHint")}
          error={fe(errors.password?.message)}
          {...register("password")}
        />
        <PasswordField
          label={t("auth.signup.confirmPassword")}
          autoComplete="new-password"
          error={fe(errors.confirmPassword?.message)}
          {...register("confirmPassword")}
        />

        <ActionButton type="submit" className="mt-3">
          {t("auth.signup.submit")}
        </ActionButton>
      </form>

      <p className="fy-footnote mt-7">
        {t("auth.register.haveAccount")}{" "}
        <Link to="/login" className="fy-link">
          {t("auth.register.signIn")}
        </Link>
      </p>
    </>
  );
}
