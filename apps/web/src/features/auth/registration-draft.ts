import { create } from "zustand";
import type {
  CountryCode,
  RegisterCustomerInput,
  RegisterMerchantInput,
  RegisterSellerInput,
  Role,
} from "@foryou/shared";
import type { BusinessFormValues, ContactFormValues, PersonalFormValues } from "./form-schemas";

/**
 * In-memory draft for the multi-screen sign-up (design p6 → p20 → p15–p18).
 *
 * The API creates an account in one call per role — POST
 * /auth/register/{customer|seller|merchant} — with that role's profile
 * fields required up front, so nothing is sent until the review step. The
 * draft (password included) lives only in memory, exactly like a form's own
 * state; a hard reload drops it and the flow restarts at /register.
 */
export type SignupRole = Exclude<Role, "admin">;

/** BRD role combinations (p20): customer + seller can never share an account. */
export const ALLOWED_ROLE_SETS: SignupRole[][] = [
  ["customer"],
  ["seller"],
  ["merchant"],
  ["seller", "merchant"],
  ["customer", "merchant"],
];

export function isAllowedRoleSet(roles: SignupRole[]): boolean {
  return ALLOWED_ROLE_SETS.some(
    (set) => set.length === roles.length && set.every((r) => roles.includes(r)),
  );
}

export type ProfileStep = "personal" | "contact" | "business" | "review";

export function profileSteps(roles: SignupRole[]): ProfileStep[] {
  const needsBusiness = roles.includes("seller") || roles.includes("merchant");
  return ["personal", "contact", ...(needsBusiness ? (["business"] as const) : []), "review"];
}

export const needsLocation = (roles: SignupRole[]) =>
  roles.includes("customer") || roles.includes("merchant");

interface Account {
  fullName: string;
  email: string;
  password: string;
}

interface DraftState {
  account: Account | null;
  roles: SignupRole[];
  personal: PersonalFormValues | null;
  contact: ContactFormValues | null;
  business: BusinessFormValues | null;
  /** Set after a successful register call when a second role (merchant)
   * still has to be added once the OTP step yields a session. */
  pendingMerchant: Omit<RegisterMerchantInput, "email" | "password"> | null;
  setAccount: (account: Account) => void;
  setRoles: (roles: SignupRole[]) => void;
  setPersonal: (v: PersonalFormValues) => void;
  setContact: (v: ContactFormValues) => void;
  setBusiness: (v: BusinessFormValues) => void;
  setPendingMerchant: (v: DraftState["pendingMerchant"]) => void;
  /** Drops everything the sign-up form collected (password included) but
   * keeps `pendingMerchant`, which the OTP step still needs. */
  clearForm: () => void;
  reset: () => void;
}

const empty = {
  account: null,
  roles: [],
  personal: null,
  contact: null,
  business: null,
  pendingMerchant: null,
} satisfies Partial<DraftState>;

export const useRegistrationDraft = create<DraftState>((set) => ({
  ...empty,
  setAccount: (account) => set({ account }),
  setRoles: (roles) => set({ roles }),
  setPersonal: (personal) => set({ personal }),
  setContact: (contact) => set({ contact }),
  setBusiness: (business) => set({ business }),
  setPendingMerchant: (pendingMerchant) => set({ pendingMerchant }),
  clearForm: () => set({ account: null, roles: [], personal: null, contact: null, business: null }),
  reset: () => set(empty),
}));

// ---- payload builders --------------------------------------------------------

/** "+20" + the 10-digit national number (a typed leading 0 is dropped). */
export function toE164Egypt(phone: string): string {
  return `+20${phone.trim().replace(/^0/, "")}`;
}

function splitList(value: string): string[] {
  return value
    .split(/[,،]/)
    .map((v) => v.trim())
    .filter(Boolean);
}

interface CompleteDraft {
  account: Account;
  roles: SignupRole[];
  personal: PersonalFormValues;
  contact: ContactFormValues;
  business: BusinessFormValues | null;
}

export type RegisterPlan =
  | { role: "customer"; input: RegisterCustomerInput; merchant: CompleteDraftMerchant | null }
  | { role: "seller"; input: RegisterSellerInput; merchant: CompleteDraftMerchant | null }
  | { role: "merchant"; input: RegisterMerchantInput; merchant: null };

type CompleteDraftMerchant = Omit<RegisterMerchantInput, "email" | "password">;

function merchantFields(d: CompleteDraft): CompleteDraftMerchant {
  return {
    businessName: d.personal.displayName,
    ownerName: `${d.personal.firstName} ${d.personal.lastName}`,
    phoneNumber: toE164Egypt(d.contact.phone),
    governorate: d.contact.governorate,
    city: d.contact.city,
    businessCategory: d.business?.businessCategory ?? "",
    // Present whenever merchant is selected — the business step requires it.
    importCountry: d.business?.importCountry as CountryCode,
  };
}

/**
 * Picks which register endpoint creates the account and whether merchant
 * must be added afterwards (POST /users/me/roles/merchant). Customer or
 * seller is always the primary role when present, because the API can add
 * seller/merchant to an existing account but has no "add customer" route.
 */
export function buildRegisterPlan(d: CompleteDraft): RegisterPlan {
  const credentials = { email: d.contact.email, password: d.account.password };
  const wantsMerchant = d.roles.includes("merchant");

  if (d.roles.includes("customer")) {
    return {
      role: "customer",
      input: {
        ...credentials,
        firstName: d.personal.firstName,
        lastName: d.personal.lastName,
        governorate: d.contact.governorate,
        city: d.contact.city,
        mobileNumber: toE164Egypt(d.contact.phone),
      },
      merchant: wantsMerchant ? merchantFields(d) : null,
    };
  }
  if (d.roles.includes("seller")) {
    const b = d.business;
    return {
      role: "seller",
      input: {
        ...credentials,
        fullName: `${d.personal.firstName} ${d.personal.lastName}`,
        phoneNumber: toE164Egypt(d.contact.phone),
        importCountries: b?.importCountries ?? [],
        productCategories: splitList(b?.productCategories ?? ""),
        facebookPage: b?.facebookPage || undefined,
        instagramPage: b?.instagramPage || undefined,
      },
      merchant: wantsMerchant ? merchantFields(d) : null,
    };
  }
  return { role: "merchant", input: { ...credentials, ...merchantFields(d) }, merchant: null };
}
