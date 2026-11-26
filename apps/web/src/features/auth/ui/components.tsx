import {
  forwardRef,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ApiError } from "@/lib/api-error";
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  InfoIcon,
  LockIcon,
} from "@/components/ui/icons";
import { brandAssets } from "./assets";

// ------------------------------------------------------------------ header

export function BrandLogo({ size = "md" }: { size?: "md" | "sm" }) {
  const { t } = useTranslation();
  return (
    <img
      src={brandAssets.logoMark}
      alt={t("common.appName")}
      width={104}
      height={104}
      className={`fy-logo ${size === "sm" ? "fy-logo--sm" : ""}`}
    />
  );
}

/** Back arrow drawn in white over the top-left corner art (p7–p29). */
export function BackButton({ to }: { to?: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="fy-back"
      aria-label={t("authUi.back")}
      onClick={() => (to ? void navigate(to) : void navigate(-1))}
    >
      <ArrowLeftIcon className="h-6 w-6" />
    </button>
  );
}

interface ScreenHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** A supplied status illustration (envelope, lock, shield…). */
  illustration?: { src: string; width: number };
  /** Rendered between the logo and the title (e.g. the step indicator). */
  beforeTitle?: ReactNode;
  logoSize?: "md" | "sm";
}

export function ScreenHeader({
  title,
  subtitle,
  illustration,
  beforeTitle,
  logoSize,
}: ScreenHeaderProps) {
  return (
    <header className="flex flex-col items-center">
      <BrandLogo size={logoSize} />
      {beforeTitle && <div className="mt-4 w-full">{beforeTitle}</div>}
      {illustration && (
        <img
          src={illustration.src}
          alt=""
          aria-hidden="true"
          width={illustration.width}
          className="fy-illustration -mb-3 mt-2"
          style={{ width: illustration.width }}
        />
      )}
      <h1 className={`fy-title ${illustration ? "!mt-0" : ""}`}>{title}</h1>
      {subtitle && <p className="fy-subtitle">{subtitle}</p>}
    </header>
  );
}

// ----------------------------------------------------------------- buttons

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
  loading?: boolean;
  /** Icon in the round badge at the inline-end — defaults to the → arrow. */
  icon?: ReactNode | false;
  children: ReactNode;
}

export function ActionButton({
  variant = "primary",
  loading = false,
  icon,
  disabled,
  children,
  className = "",
  type = "button",
  ...rest
}: ActionButtonProps) {
  const badgeIcon =
    icon === false
      ? null
      : (icon ??
        (variant === "primary" ? (
          <ArrowRightIcon className="h-5 w-5" />
        ) : (
          <ArrowLeftIcon className="h-5 w-5" />
        )));
  return (
    <button
      type={type}
      className={`fy-button fy-button--${variant} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {badgeIcon && (
        <span className="fy-button__badge" aria-hidden="true">
          {loading ? <span className="fy-spinner" /> : badgeIcon}
        </span>
      )}
      {!badgeIcon && loading && <span className="fy-spinner" aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}

// ------------------------------------------------------------------ fields

interface FieldShellProps {
  id: string;
  label: string;
  /** `hidden` — placeholder-only box (p5/p6); `inside` — label stacked in the
   * box (p11/p16); `outside` — label above the box (p17). */
  labelPlacement?: "hidden" | "inside" | "outside";
  required?: boolean;
  error?: string;
  hint?: string;
  icon?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  children: ReactNode;
}

function FieldShell({
  id,
  label,
  labelPlacement = "hidden",
  required,
  error,
  hint,
  icon,
  leading,
  trailing,
  children,
}: FieldShellProps) {
  const labelNode = (
    <label htmlFor={id} className="fy-field__label">
      {label}
      {required && (
        <span className="fy-field__required" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );

  return (
    <div className="fy-field">
      {labelPlacement === "outside" && labelNode}
      <div
        className={`fy-field__box ${labelPlacement === "inside" ? "fy-field__box--stacked" : ""}`}
        data-invalid={Boolean(error)}
      >
        {icon && (
          <span className="fy-field__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        {leading}
        {labelPlacement === "inside" ? (
          <div className="fy-field__stack">
            {labelNode}
            {children}
          </div>
        ) : (
          children
        )}
        {trailing}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="fy-field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="fy-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export interface FieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix">,
    Pick<FieldShellProps, "labelPlacement" | "error" | "hint" | "icon" | "leading" | "trailing"> {
  label: string;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  {
    label,
    labelPlacement = "hidden",
    error,
    hint,
    icon,
    leading,
    trailing,
    id,
    required,
    placeholder,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const describedBy =
    [hint && !error ? `${fieldId}-hint` : null, error ? `${fieldId}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <FieldShell
      id={fieldId}
      label={label}
      labelPlacement={labelPlacement}
      required={required}
      error={error}
      hint={hint}
      icon={icon}
      leading={leading}
      trailing={trailing}
    >
      <input
        id={fieldId}
        ref={ref}
        className="fy-field__input"
        aria-label={labelPlacement === "hidden" ? label : undefined}
        aria-invalid={Boolean(error)}
        aria-required={required || undefined}
        aria-describedby={describedBy}
        placeholder={placeholder ?? (labelPlacement === "hidden" ? label : undefined)}
        {...rest}
      />
    </FieldShell>
  );
});

export const PasswordField = forwardRef<HTMLInputElement, Omit<FieldProps, "type" | "trailing">>(
  function PasswordField({ icon, ...props }, ref) {
    const { t } = useTranslation();
    const [visible, setVisible] = useState(false);
    return (
      <Field
        ref={ref}
        type={visible ? "text" : "password"}
        icon={icon ?? <LockIcon />}
        dir="auto"
        trailing={
          <button
            type="button"
            className="fy-field__toggle"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? t("authUi.hideChars") : t("authUi.showChars")}
            aria-pressed={visible}
          >
            {visible ? <EyeIcon className="h-5 w-5" /> : <EyeOffIcon className="h-5 w-5" />}
          </button>
        }
        {...props}
      />
    );
  },
);

interface SelectFieldProps
  extends SelectHTMLAttributes<HTMLSelectElement>,
    Pick<FieldShellProps, "labelPlacement" | "error" | "hint" | "icon"> {
  label: string;
  placeholder: string;
  options: { value: string; label: string }[];
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(function SelectField(
  { label, labelPlacement = "outside", error, hint, icon, id, required, placeholder, options, ...rest },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell
      id={fieldId}
      label={label}
      labelPlacement={labelPlacement}
      required={required}
      error={error}
      hint={hint}
      icon={icon}
    >
      <select
        id={fieldId}
        ref={ref}
        className="fy-field__input fy-select"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        defaultValue=""
        {...rest}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
});

// ------------------------------------------------------------------ alerts

const KNOWN_ERROR_CODES = new Set([
  "VALIDATION_FAILED",
  "INVALID_CREDENTIALS",
  "EMAIL_NOT_VERIFIED",
  "ACCOUNT_SUSPENDED",
  "CONFLICT",
  "OTP_INVALID",
  "OTP_EXPIRED",
  "TOKEN_INVALID",
  "TOKEN_EXPIRED",
  "RATE_LIMITED",
  "UNAUTHENTICATED",
  "MAINTENANCE_MODE",
  "NETWORK_ERROR",
  "INTERNAL_ERROR",
]);

/** Maps an API error to its translated message by stable `code` (never by
 * the server's English `message`). */
export function ApiErrorAlert({ error, children }: { error: unknown; children?: ReactNode }) {
  const { t } = useTranslation();
  if (!error) return null;
  const code = error instanceof ApiError ? error.code : "INTERNAL_ERROR";
  const key = KNOWN_ERROR_CODES.has(code) ? code : "INTERNAL_ERROR";
  return (
    <div role="alert" className="fy-alert fy-alert--error">
      <AlertIcon className="mt-0.5 h-[18px] w-[18px] shrink-0" />
      <div className="min-w-0">
        <p>{t(`auth.errors.${key}`)}</p>
        {children}
      </div>
    </div>
  );
}

export function SuccessAlert({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="fy-alert fy-alert--success">
      <CheckCircleIcon className="mt-0.5 h-[18px] w-[18px] shrink-0" />
      <p>{children}</p>
    </div>
  );
}

export function InfoNote({ children }: { children: ReactNode }) {
  return (
    <div className="fy-note">
      <span className="fy-note__icon" aria-hidden="true">
        <InfoIcon className="h-4 w-4" strokeWidth={2.25} />
      </span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------- step indicator

export function StepIndicator({
  steps,
  current,
}: {
  steps: string[];
  /** Index of the current step; `steps.length` means all done. */
  current: number;
}) {
  const { t } = useTranslation();
  return (
    <ol
      className="fy-steps"
      aria-label={t("authUi.stepOf", { current: Math.min(current + 1, steps.length), total: steps.length })}
    >
      {steps.map((label, i) => {
        const state = i < current ? "done" : i === current ? "current" : "upcoming";
        return (
          <li key={label} className="contents">
            {i > 0 && <span className="fy-steps__line" data-done={i <= current} aria-hidden="true" />}
            <span
              className="fy-steps__item"
              data-state={state}
              aria-current={state === "current" ? "step" : undefined}
            >
              <span className="fy-steps__dot">
                {state === "done" ? <CheckIcon className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
              </span>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
