import { describe, it, expect } from "vitest";
import {
  registerCustomerSchema,
  registerMerchantSchema,
  registerSellerSchema,
  addMerchantRoleSchema,
} from "@foryou/shared";
import {
  buildRegisterPlan,
  isAllowedRoleSet,
  profileSteps,
  toE164Egypt,
} from "./registration-draft";

const base = {
  account: { fullName: "Ahmed Mohamed", email: "a@example.com", password: "Password123" },
  personal: { firstName: "Ahmed", lastName: "Mohamed", displayName: "Ahmed Store" },
  contact: { email: "a@example.com", phone: "01012345678", governorate: "Cairo", city: "Nasr City" },
  business: {
    importCountries: ["turkey" as const],
    productCategories: "Fashion، Electronics",
    facebookPage: "",
    instagramPage: "",
    businessCategory: "Accessories",
    importCountry: "china" as const,
  },
};

describe("role combinations (design p20)", () => {
  it("allows single roles and the two permitted pairs", () => {
    expect(isAllowedRoleSet(["customer"])).toBe(true);
    expect(isAllowedRoleSet(["merchant", "seller"])).toBe(true);
    expect(isAllowedRoleSet(["customer", "merchant"])).toBe(true);
  });
  it("rejects customer + seller and all three", () => {
    expect(isAllowedRoleSet(["customer", "seller"])).toBe(false);
    expect(isAllowedRoleSet(["customer", "seller", "merchant"])).toBe(false);
  });
  it("adds the business step only for seller/merchant", () => {
    expect(profileSteps(["customer"])).toEqual(["personal", "contact", "review"]);
    expect(profileSteps(["seller"])).toContain("business");
  });
});

describe("buildRegisterPlan", () => {
  it("normalises the phone to +20", () => {
    expect(toE164Egypt("01012345678")).toBe("+201012345678");
    expect(toE164Egypt("1012345678")).toBe("+201012345678");
  });

  it("customer + merchant → register customer, then add merchant (payloads pass the shared schemas)", () => {
    const plan = buildRegisterPlan({ ...base, roles: ["customer", "merchant"] });
    expect(plan.role).toBe("customer");
    expect(registerCustomerSchema.safeParse(plan.input).success).toBe(true);
    expect(addMerchantRoleSchema.safeParse(plan.merchant).success).toBe(true);
    expect(plan.merchant?.businessName).toBe("Ahmed Store");
  });

  it("seller → register seller with split categories", () => {
    const plan = buildRegisterPlan({ ...base, roles: ["seller"] });
    expect(plan.role).toBe("seller");
    expect(plan.merchant).toBeNull();
    expect(registerSellerSchema.safeParse(plan.input).success).toBe(true);
    if (plan.role === "seller") expect(plan.input.productCategories).toEqual(["Fashion", "Electronics"]);
  });

  it("merchant only → register merchant directly", () => {
    const plan = buildRegisterPlan({ ...base, roles: ["merchant"] });
    expect(plan.role).toBe("merchant");
    expect(registerMerchantSchema.safeParse(plan.input).success).toBe(true);
  });
});
