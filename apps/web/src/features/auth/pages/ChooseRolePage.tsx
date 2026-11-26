import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CheckIcon, CloseIcon } from "@/components/ui/icons";
import {
  ALLOWED_ROLE_SETS,
  isAllowedRoleSet,
  useRegistrationDraft,
  type SignupRole,
} from "@/features/auth/registration-draft";
import { roleAssets } from "@/features/auth/ui/assets";
import { ActionButton, BrandLogo, InfoNote } from "@/features/auth/ui/components";

const ROLES: SignupRole[] = ["customer", "seller", "merchant"];

/** p20 — "اختار دورك على FOR YOU": pick one role or an allowed pair. */
export function ChooseRolePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const account = useRegistrationDraft((s) => s.account);
  const savedRoles = useRegistrationDraft((s) => s.roles);
  const setRoles = useRegistrationDraft((s) => s.setRoles);
  const [selected, setSelected] = useState<SignupRole[]>(savedRoles);
  const [error, setError] = useState<"none" | "combo" | null>(null);

  if (!account) return <Navigate to="/register" replace />;

  function toggle(role: SignupRole) {
    const next = selected.includes(role)
      ? selected.filter((r) => r !== role)
      : [...selected, role];
    // Reject a disallowed combination at the click, not on submit, so the
    // "not allowed" panel explains exactly what just happened.
    if (next.length > 0 && !isAllowedRoleSet(next)) {
      setError("combo");
      return;
    }
    setError(null);
    setSelected(next);
  }

  function onContinue() {
    if (selected.length === 0) return setError("none");
    setRoles(selected);
    void navigate("/register/profile");
  }

  const roleName = (r: SignupRole) => t(`auth.roles.names.${r}`);

  return (
    <>
      <header className="flex flex-col items-center">
        <BrandLogo size="sm" />
        <h1 className="fy-title !mt-4 !text-[27px]">{t("auth.roles.title")}</h1>
        <p className="fy-subtitle !mt-1">{t("auth.roles.subtitle")}</p>
      </header>

      <fieldset className="fy-stack mt-5">
        <legend className="sr-only">{t("auth.roles.title")}</legend>
        {ROLES.map((role) => {
          const checked = selected.includes(role);
          return (
            <label key={role} className="fy-role" data-selected={checked}>
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                onChange={() => toggle(role)}
              />
              <img src={roleAssets[role]} alt="" aria-hidden="true" className="fy-role__img" />
              <span className="min-w-0 flex-1">
                <span className="block text-[20px] font-extrabold text-[var(--fy-ink)]">
                  {roleName(role)}
                </span>
                <span className="mt-1 block text-[13px] leading-[1.65] text-[var(--fy-text)]">
                  {t(`auth.roles.${role}Desc`)}
                </span>
              </span>
              <span className="fy-role__check" aria-hidden="true">
                {checked && <CheckIcon className="h-4 w-4" strokeWidth={3} />}
              </span>
            </label>
          );
        })}
      </fieldset>

      <div className="mt-3">
        <InfoNote>{t("auth.roles.multiHint")}</InfoNote>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl border border-dashed border-[#f0d0cd] p-2">
        <div className="rounded-xl bg-[#eef6f1] p-3">
          <p className="flex items-center justify-between gap-2 text-[14px] font-extrabold text-[var(--fy-ink)]">
            {t("auth.roles.allowedTitle")}
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--fy-success)] text-white">
              <CheckIcon className="h-4 w-4" strokeWidth={3} />
            </span>
          </p>
          <ul className="mt-2 space-y-1 text-[12.5px] text-[var(--fy-text)]">
            {ALLOWED_ROLE_SETS.map((set) => (
              <li key={set.join("+")} className="flex items-center gap-1.5">
                <CheckIcon className="h-3.5 w-3.5 shrink-0 text-[var(--fy-success)]" strokeWidth={3} />
                {set.length === 1
                  ? t("auth.roles.only", { role: roleName(set[0]!) })
                  : set.map(roleName).join(" + ")}
              </li>
            ))}
          </ul>
        </div>
        <div
          className={`rounded-xl p-3 transition-colors ${error === "combo" ? "bg-[#fbdcd9] ring-2 ring-[var(--fy-danger)]" : "bg-[var(--fy-danger-soft)]"}`}
          role={error === "combo" ? "alert" : undefined}
        >
          <p className="flex items-center justify-between gap-2 text-[14px] font-extrabold text-[var(--fy-danger)]">
            {t("auth.roles.blockedTitle")}
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--fy-danger)] text-white">
              <CloseIcon className="h-4 w-4" strokeWidth={3} />
            </span>
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--fy-ink)]">
            {t("auth.roles.blockedBody")}
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--fy-danger)]">
            {t("auth.roles.blockedAll")}
          </p>
        </div>
      </div>

      {error === "none" && (
        <p className="fy-field__error mt-3 text-center" role="alert">
          {t("auth.roles.pickOne")}
        </p>
      )}

      <ActionButton className="mt-5" onClick={onContinue}>
        {t("auth.roles.continue")}
      </ActionButton>
    </>
  );
}
