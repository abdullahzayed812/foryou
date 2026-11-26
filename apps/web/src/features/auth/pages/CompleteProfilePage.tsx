import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { COUNTRIES } from "@foryou/shared";
import { ApiError } from "@/lib/api-error";
import {
  BriefcaseIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  InfoIcon,
  MailIcon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  UserIcon,
} from "@/components/ui/icons";
import {
  useRegisterCustomer,
  useRegisterMerchant,
  useRegisterSeller,
} from "@/features/auth/hooks";
import {
  businessFormSchema,
  contactFormSchema,
  personalFormSchema,
  type BusinessFormValues,
  type ContactFormValues,
  type PersonalFormValues,
} from "@/features/auth/form-schemas";
import {
  buildRegisterPlan,
  needsLocation,
  profileSteps,
  toE164Egypt,
  useRegistrationDraft,
  type ProfileStep,
} from "@/features/auth/registration-draft";
import {
  ActionButton,
  ApiErrorAlert,
  BrandLogo,
  Field,
  ScreenHeader,
  SelectField,
  StepIndicator,
} from "@/features/auth/ui/components";

const STEP_ICON: Record<ProfileStep, typeof UserIcon> = {
  personal: UserIcon,
  contact: PhoneIcon,
  business: BriefcaseIcon,
  review: CheckIcon,
};

function useStepLabels(steps: ProfileStep[]) {
  const { t } = useTranslation();
  return steps.map((s) => t(`auth.profile.steps.${s}`));
}

/** Guards every profile screen: no credentials → /register, no roles → /register/role. */
function useDraftGuard() {
  const account = useRegistrationDraft((s) => s.account);
  const roles = useRegistrationDraft((s) => s.roles);
  if (!account) return <Navigate to="/register" replace />;
  if (roles.length === 0) return <Navigate to="/register/role" replace />;
  return null;
}

// --------------------------------------------------------------- p15 intro

export function ProfileIntroPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const roles = useRegistrationDraft((s) => s.roles);
  const guard = useDraftGuard();
  const steps = profileSteps(roles).filter((s) => s !== "review");
  const labels = useStepLabels(steps);
  if (guard) return guard;

  const Chevron = i18n.dir() === "rtl" ? ChevronLeftIcon : ChevronRightIcon;

  return (
    <>
      <ScreenHeader title={t("auth.profile.introTitle")} subtitle={t("auth.profile.introSubtitle")} />

      <div className="mt-5">
        <p className="mb-2 text-start text-[13px] font-bold text-[var(--fy-ink)]">
          {t("auth.profile.setupLabel")}
        </p>
        <StepIndicator steps={labels} current={0} />
      </div>

      <ul className="fy-stack mt-5">
        {steps.map((step, i) => {
          const Icon = STEP_ICON[step];
          return (
            <li key={step}>
              <Link
                to={`/register/profile/${step}`}
                className="fy-card flex items-center gap-3 p-4 transition-colors hover:border-[var(--fy-border-strong)]"
              >
                <span className="fy-icon-tile">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-extrabold text-[var(--fy-ink)]">
                    {labels[i]}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-[var(--fy-text)]">
                    {t(`auth.profile.stepDesc.${step}`)}
                  </span>
                </span>
                <Chevron className="h-5 w-5 shrink-0 text-[var(--fy-ink-soft)]" />
              </Link>
            </li>
          );
        })}
      </ul>

      <ActionButton className="mt-6" onClick={() => void navigate(`/register/profile/${steps[0]}`)}>
        {t("auth.profile.start")}
      </ActionButton>
    </>
  );
}

// ------------------------------------------------------------- step shell

export function ProfileStepPage() {
  const { step } = useParams<{ step: ProfileStep }>();
  const roles = useRegistrationDraft((s) => s.roles);
  const guard = useDraftGuard();
  const steps = profileSteps(roles);
  const labels = useStepLabels(steps);
  if (guard) return guard;

  const index = steps.indexOf(step as ProfileStep);
  if (index === -1) return <Navigate to="/register/profile" replace />;
  const next = steps[index + 1];

  return (
    <>
      <div className="flex flex-col items-center">
        <BrandLogo size="sm" />
        <div className="mt-3 w-full">
          <StepIndicator steps={labels} current={index} />
        </div>
      </div>
      {step === "personal" && <PersonalStep next={next!} />}
      {step === "contact" && <ContactStep next={next!} />}
      {step === "business" && <BusinessStep next={next!} />}
      {step === "review" && <ReviewStep />}
    </>
  );
}

function StepTitle({ step }: { step: ProfileStep }) {
  const { t } = useTranslation();
  return (
    <>
      <h1 className="fy-title !mt-5">{t(`auth.profile.${step}.title`)}</h1>
      <p className="fy-subtitle">{t(`auth.profile.${step}.subtitle`)}</p>
    </>
  );
}

// -------------------------------------------------------------- p16 personal

function PersonalStep({ next }: { next: ProfileStep }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { account, roles, personal, setPersonal } = useRegistrationDraft();
  // Merchants are listed under their business name (BRD merchant profile);
  // customers and sellers have no separate display name in the API.
  const needsDisplayName = roles.includes("merchant");

  const [first = "", ...rest] = (account?.fullName ?? "").trim().split(/\s+/);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PersonalFormValues>({
    resolver: zodResolver(personalFormSchema(needsDisplayName)),
    defaultValues: personal ?? { firstName: first, lastName: rest.join(" "), displayName: "" },
  });
  const fe = (m?: string) => (m ? t(m) : undefined);

  const onSubmit = handleSubmit((v) => {
    setPersonal(v);
    void navigate(`/register/profile/${next}`);
  });

  return (
    <>
      <StepTitle step="personal" />
      <form onSubmit={onSubmit} noValidate className="fy-stack mt-6">
        <Field
          label={t("auth.register.firstName")}
          labelPlacement="inside"
          required
          placeholder={t("auth.profile.personal.firstNamePh")}
          autoComplete="given-name"
          icon={<UserIcon />}
          error={fe(errors.firstName?.message)}
          {...register("firstName")}
        />
        <Field
          label={t("auth.register.lastName")}
          labelPlacement="inside"
          required
          placeholder={t("auth.profile.personal.lastNamePh")}
          autoComplete="family-name"
          icon={<UserIcon />}
          error={fe(errors.lastName?.message)}
          {...register("lastName")}
        />
        {needsDisplayName && (
          <Field
            label={t("auth.profile.personal.displayName")}
            labelPlacement="inside"
            required
            placeholder={t("auth.profile.personal.displayNamePh")}
            autoComplete="organization"
            icon={<UserIcon />}
            hint={t("auth.profile.personal.displayNameHint")}
            trailing={
              <InfoIcon
                className="h-5 w-5 shrink-0 text-[var(--fy-muted)]"
                aria-label={t("auth.profile.personal.displayNameHint")}
              />
            }
            error={fe(errors.displayName?.message)}
            {...register("displayName")}
          />
        )}
        <ActionButton type="submit" className="mt-3">
          {t("auth.profile.next")}
        </ActionButton>
      </form>
    </>
  );
}

// --------------------------------------------------------------- p17 contact

function ContactStep({ next }: { next: ProfileStep }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { account, roles, contact, setContact } = useRegistrationDraft();
  const location = needsLocation(roles);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema(location)),
    defaultValues: contact ?? {
      email: account?.email ?? "",
      phone: "",
      governorate: "",
      city: "",
    },
  });
  const fe = (m?: string) => (m ? t(m) : undefined);

  const onSubmit = handleSubmit((v) => {
    setContact(v);
    void navigate(`/register/profile/${next}`);
  });

  return (
    <>
      <StepTitle step="contact" />
      <form onSubmit={onSubmit} noValidate className="fy-stack mt-6 !gap-4">
        <Field
          label={t("auth.register.email")}
          labelPlacement="outside"
          required
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="auto"
          placeholder={t("auth.profile.contact.emailPh")}
          icon={<MailIcon />}
          hint={t("auth.profile.contact.emailHint")}
          error={fe(errors.email?.message)}
          {...register("email")}
        />
        <Field
          label={t("auth.register.phoneNumber")}
          labelPlacement="outside"
          required
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          dir="ltr"
          placeholder={t("auth.profile.contact.phonePh")}
          icon={<PhoneIcon />}
          trailing={
            <span className="fy-field__prefix" aria-label={t("auth.profile.contact.egypt")}>
              <span className="fy-flag-eg" aria-hidden="true" />
              +20
            </span>
          }
          hint={t("auth.profile.contact.phoneHint")}
          error={fe(errors.phone?.message)}
          {...register("phone")}
        />
        {location && (
          <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2">
            <Field
              label={t("auth.register.governorate")}
              labelPlacement="outside"
              required
              autoComplete="address-level1"
              placeholder={t("auth.profile.contact.governoratePh")}
              icon={<MapPinIcon />}
              error={fe(errors.governorate?.message)}
              {...register("governorate")}
            />
            <Field
              label={t("auth.register.city")}
              labelPlacement="outside"
              required
              autoComplete="address-level2"
              placeholder={t("auth.profile.contact.cityPh")}
              icon={<MapPinIcon />}
              error={fe(errors.city?.message)}
              {...register("city")}
            />
          </div>
        )}
        <ActionButton type="submit" className="mt-2">
          {t("auth.profile.next")}
        </ActionButton>
      </form>
    </>
  );
}

// --------------------------------------------------------- business details

function BusinessStep({ next }: { next: ProfileStep }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { roles, business, setBusiness } = useRegistrationDraft();
  const seller = roles.includes("seller");
  const merchant = roles.includes("merchant");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BusinessFormValues>({
    resolver: zodResolver(businessFormSchema(seller, merchant)),
    defaultValues: business ?? {
      importCountries: [],
      productCategories: "",
      facebookPage: "",
      instagramPage: "",
      businessCategory: "",
      importCountry: "",
    },
  });
  const fe = (m?: string) => (m ? t(m) : undefined);

  const onSubmit = handleSubmit((v) => {
    setBusiness(v);
    void navigate(`/register/profile/${next}`);
  });

  const countryOptions = COUNTRIES.map((c) => ({ value: c, label: t(`countries.${c}`) }));

  return (
    <>
      <StepTitle step="business" />
      <form onSubmit={onSubmit} noValidate className="fy-stack mt-6 !gap-4">
        {seller && (
          <>
            <fieldset className="fy-field">
              <legend className="fy-field__label mb-1.5">
                {t("auth.register.importCountries")}
                <span className="fy-field__required" aria-hidden="true">
                  *
                </span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {COUNTRIES.map((code) => (
                  <label key={code} className="cursor-pointer">
                    <input
                      type="checkbox"
                      value={code}
                      className="peer sr-only"
                      {...register("importCountries")}
                    />
                    <span className="inline-flex items-center rounded-full border border-[var(--fy-border)] bg-[var(--fy-surface-soft)] px-3.5 py-2 text-[13.5px] font-medium text-[var(--fy-ink)] transition-colors peer-checked:border-[var(--fy-teal)] peer-checked:bg-[#eef6f3] peer-checked:font-bold peer-focus-visible:ring-4 peer-focus-visible:ring-[rgb(10_88_90/0.12)]">
                      {t(`countries.${code}`)}
                    </span>
                  </label>
                ))}
              </div>
              {errors.importCountries && (
                <p className="fy-field__error" role="alert">
                  {fe(errors.importCountries.message)}
                </p>
              )}
            </fieldset>
            <Field
              label={t("auth.register.productCategories")}
              labelPlacement="outside"
              required
              placeholder={t("auth.profile.business.categoriesPh")}
              icon={<BriefcaseIcon />}
              hint={t("auth.register.productCategoriesHint")}
              error={fe(errors.productCategories?.message)}
              {...register("productCategories")}
            />
            <Field
              label={t("auth.register.facebookPage")}
              labelPlacement="outside"
              type="url"
              dir="ltr"
              placeholder="https://facebook.com/…"
              error={fe(errors.facebookPage?.message)}
              {...register("facebookPage")}
            />
            <Field
              label={t("auth.register.instagramPage")}
              labelPlacement="outside"
              type="url"
              dir="ltr"
              placeholder="https://instagram.com/…"
              error={fe(errors.instagramPage?.message)}
              {...register("instagramPage")}
            />
          </>
        )}
        {merchant && (
          <>
            {seller && <hr className="my-1 border-[var(--fy-border)]" />}
            <Field
              label={t("auth.register.businessCategory")}
              labelPlacement="outside"
              required
              placeholder={t("auth.profile.business.businessCategoryPh")}
              icon={<BriefcaseIcon />}
              error={fe(errors.businessCategory?.message)}
              {...register("businessCategory")}
            />
            <SelectField
              label={t("auth.register.importCountry")}
              required
              placeholder={t("auth.profile.business.importCountryPh")}
              options={countryOptions}
              icon={<MapPinIcon />}
              error={fe(errors.importCountry?.message)}
              {...register("importCountry")}
            />
          </>
        )}
        <ActionButton type="submit" className="mt-2">
          {t("auth.profile.next")}
        </ActionButton>
      </form>
    </>
  );
}

// ---------------------------------------------------------------- p18 review

function ReviewCard({
  title,
  icon: Icon,
  editTo,
  rows,
}: {
  title: string;
  icon: typeof UserIcon;
  editTo: string;
  rows: { label: string; value: string; ltr?: boolean }[];
}) {
  const { t } = useTranslation();
  return (
    <section className="fy-card p-4">
      <div className="flex items-center gap-3">
        <span className="fy-icon-tile fy-icon-tile--sm">
          <Icon className="h-5 w-5" />
        </span>
        <h2 className="flex-1 text-[16px] font-extrabold text-[var(--fy-ink)]">{title}</h2>
        <Link
          to={editTo}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--fy-border)] bg-white px-2.5 py-1 text-[12.5px] font-bold text-[var(--fy-ink-soft)] hover:border-[var(--fy-teal)]"
        >
          {t("auth.profile.edit")}
          <PencilIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
      <dl className="mt-3 divide-y divide-[var(--fy-border)]">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-4 py-2.5 text-[13.5px]">
            <dt className="text-[var(--fy-text)]">{r.label}</dt>
            <dd
              className={`min-w-0 text-end font-bold text-[var(--fy-ink)] ${r.ltr ? "break-all" : "break-words"}`}
              dir={r.ltr ? "ltr" : undefined}
            >
              {r.value || "—"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ReviewStep() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const draft = useRegistrationDraft();
  const registerCustomer = useRegisterCustomer();
  const registerSeller = useRegisterSeller();
  const registerMerchant = useRegisterMerchant();
  const pending =
    registerCustomer.isPending || registerSeller.isPending || registerMerchant.isPending;
  const error = registerCustomer.error ?? registerSeller.error ?? registerMerchant.error;

  const { account, roles, personal, contact, business } = draft;
  // Every earlier step must have been completed in this session.
  const firstMissing = !personal ? "personal" : !contact ? "contact" : null;
  if (firstMissing) return <Navigate to={`/register/profile/${firstMissing}`} replace />;
  if (profileSteps(roles).includes("business") && !business)
    return <Navigate to="/register/profile/business" replace />;

  function submit() {
    const plan = buildRegisterPlan({ account: account!, roles, personal: personal!, contact: contact!, business });
    const onSuccess = (res: { email: string }) => {
      // The OTP screen clears the rest of the draft (password included) on
      // arrival — clearing it here would trip this page's own guards first.
      draft.setPendingMerchant(plan.merchant);
      void navigate(`/verify-otp?email=${encodeURIComponent(res.email)}`, { replace: true });
    };
    if (plan.role === "customer") registerCustomer.mutate(plan.input, { onSuccess });
    else if (plan.role === "seller") registerSeller.mutate(plan.input, { onSuccess });
    else registerMerchant.mutate(plan.input, { onSuccess });
  }

  const roleList = roles.map((r) => t(`auth.roles.names.${r}`)).join(" + ");
  const personalRows = [
    { label: t("auth.register.firstName"), value: personal!.firstName },
    { label: t("auth.register.lastName"), value: personal!.lastName },
    ...(roles.includes("merchant")
      ? [{ label: t("auth.profile.personal.displayName"), value: personal!.displayName }]
      : []),
    { label: t("auth.profile.review.roles"), value: roleList },
  ];
  const contactRows = [
    { label: t("auth.register.email"), value: contact!.email, ltr: true },
    { label: t("auth.register.phoneNumber"), value: toE164Egypt(contact!.phone), ltr: true },
    ...(needsLocation(roles)
      ? [
          { label: t("auth.register.governorate"), value: contact!.governorate },
          { label: t("auth.register.city"), value: contact!.city },
        ]
      : []),
  ];
  const businessRows = business
    ? [
        ...(roles.includes("seller")
          ? [
              {
                label: t("auth.register.importCountries"),
                value: business.importCountries.map((c) => t(`countries.${c}`)).join("، "),
              },
              { label: t("auth.register.productCategories"), value: business.productCategories },
            ]
          : []),
        ...(roles.includes("merchant")
          ? [
              { label: t("auth.register.businessCategory"), value: business.businessCategory },
              {
                label: t("auth.register.importCountry"),
                value: business.importCountry ? t(`countries.${business.importCountry}`) : "",
              },
            ]
          : []),
      ]
    : [];

  const conflict = error instanceof ApiError && error.code === "CONFLICT";

  return (
    <>
      <StepTitle step="review" />
      <div className="fy-stack mt-5">
        <ReviewCard
          title={t("auth.profile.steps.personal")}
          icon={UserIcon}
          editTo="/register/profile/personal"
          rows={personalRows}
        />
        <ReviewCard
          title={t("auth.profile.steps.contact")}
          icon={PhoneIcon}
          editTo="/register/profile/contact"
          rows={contactRows}
        />
        {businessRows.length > 0 && (
          <ReviewCard
            title={t("auth.profile.steps.business")}
            icon={BriefcaseIcon}
            editTo="/register/profile/business"
            rows={businessRows}
          />
        )}

        <ApiErrorAlert error={error}>
          {conflict && (
            <Link to="/register/profile/contact" className="fy-link mt-1 inline-block text-[13px]">
              {t("auth.profile.review.changeEmail")}
            </Link>
          )}
        </ApiErrorAlert>

        <ActionButton className="mt-2" loading={pending} onClick={submit}>
          {t("auth.profile.review.confirm")}
        </ActionButton>
      </div>
    </>
  );
}
