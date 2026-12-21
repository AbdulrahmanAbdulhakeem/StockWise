import { z } from "zod";

const optionalNullableString = (max: number) =>
  z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? null : value,
    z.string().trim().max(max).nullable().optional(),
  );

export const SUPPORTED_CURRENCIES = ["NGN", "USD", "GBP", "EUR"] as const;

export const updateBusinessSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Business name must be at least 2 characters")
      .max(120, "Business name must be at most 120 characters")
      .optional(),
    address: optionalNullableString(300),
    phone: z.preprocess(
      (value) =>
        typeof value === "string" && value.trim() === "" ? null : value,
      z
        .string()
        .trim()
        .max(30, "Phone number must be at most 30 characters")
        .regex(
          /^[+\d][\d\s().-]*$/,
          "Phone number contains invalid characters",
        )
        .nullable()
        .optional(),
    ),
    taxId: optionalNullableString(60),
    currency: z
      .enum(SUPPORTED_CURRENCIES, {
        message: `Currency must be one of ${SUPPORTED_CURRENCIES.join(", ")}`,
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(120, "Name must be at most 120 characters")
      .optional(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(254, "Email must be at most 254 characters")
      .pipe(z.email("Email must be a valid email address"))
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });
