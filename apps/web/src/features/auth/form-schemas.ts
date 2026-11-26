import { z } from "zod";
import { countryEnum } from "@foryou/shared";

/**
 * Client-side form schemas for the shared auth screens. Messages are i18n
 * keys (rendered with `t()`), so Arabic users get Arabic validation copy.
 * The rules themselves mirror @foryou/shared exactly — the API re-validates
 * every payload with the shared schemas, so these can never be looser.
 */

const required = z.string().trim().min(1, "validation.required");
const email = z.email({ message: "validation.email" });

// Same three rules as @foryou/shared `passwordSchema`.
const newPassword = z
  .string()
  .min(8, "validation.passwordLength")
  .regex(/[A-Za-z]/, "validation.passwordLetter")
  .regex(/[0-9]/, "validation.passwordNumber");

const PASSWORDS_MISMATCH = "validation.passwordMismatch";

export const loginFormSchema = z.object({
  email,
  password: z.string().min(1, "validation.required"),
});
export type LoginFormValues = z.infer<typeof loginFormSchema>;

export const registerFormSchema = z
  .object({
    fullName: z.string().trim().min(2, "validation.fullName"),
    email,
    password: newPassword,
    confirmPassword: z.string().min(1, "validation.required"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: PASSWORDS_MISMATCH,
    path: ["confirmPassword"],
  });
export type RegisterFormValues = z.infer<typeof registerFormSchema>;

export const forgotFormSchema = z.object({ email });
export type ForgotFormValues = z.infer<typeof forgotFormSchema>;

export const resetFormSchema = z
  .object({ newPassword, confirmPassword: z.string().min(1, "validation.required") })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: PASSWORDS_MISMATCH,
    path: ["confirmPassword"],
  });
export type ResetFormValues = z.infer<typeof resetFormSchema>;

export const otpFormSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "validation.otp"),
});

// ---- complete-profile steps ------------------------------------------------

export function personalFormSchema(needsDisplayName: boolean) {
  return z
    .object({ firstName: required, lastName: required, displayName: z.string().trim() })
    .refine((v) => !needsDisplayName || v.displayName.length > 0, {
      message: "validation.required",
      path: ["displayName"],
    });
}
export type PersonalFormValues = z.infer<ReturnType<typeof personalFormSchema>>;

/** Egyptian mobile, typed without the +20 prefix (a leading 0 is tolerated). */
export const EG_MOBILE = /^0?1[0125]\d{8}$/;

export function contactFormSchema(needsLocation: boolean) {
  return z
    .object({
      email,
      phone: z
        .string()
        .trim()
        .regex(EG_MOBILE, "validation.phone"),
      governorate: z.string().trim(),
      city: z.string().trim(),
    })
    .superRefine((v, ctx) => {
      if (!needsLocation) return;
      if (!v.governorate) ctx.addIssue({ code: "custom", message: "validation.required", path: ["governorate"] });
      if (!v.city) ctx.addIssue({ code: "custom", message: "validation.required", path: ["city"] });
    });
}
export type ContactFormValues = z.infer<ReturnType<typeof contactFormSchema>>;

const optionalUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || z.url().safeParse(v).success, "validation.url");

export function businessFormSchema(seller: boolean, merchant: boolean) {
  return z
    .object({
      importCountries: z.array(countryEnum),
      productCategories: z.string().trim(),
      facebookPage: optionalUrl,
      instagramPage: optionalUrl,
      businessCategory: z.string().trim(),
      importCountry: z.union([countryEnum, z.literal("")]),
    })
    .superRefine((v, ctx) => {
      if (seller) {
        if (v.importCountries.length === 0)
          ctx.addIssue({ code: "custom", message: "validation.countries", path: ["importCountries"] });
        if (!v.productCategories)
          ctx.addIssue({ code: "custom", message: "validation.required", path: ["productCategories"] });
      }
      if (merchant) {
        if (!v.businessCategory)
          ctx.addIssue({ code: "custom", message: "validation.required", path: ["businessCategory"] });
        if (!v.importCountry)
          ctx.addIssue({ code: "custom", message: "validation.required", path: ["importCountry"] });
      }
    });
}
export type BusinessFormValues = z.infer<ReturnType<typeof businessFormSchema>>;
