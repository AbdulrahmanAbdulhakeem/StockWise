import { z } from "zod";

const requiredString = (message: string) => z.string().trim().min(1, message);

const optionalString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().min(1).optional(),
);

const requiredNumber = (field: string) =>
  z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? undefined : value),
    z.coerce.number({ message: `${field} is required` }),
  );

export const productSchema = z.object({
  name: requiredString("Product name is required").min(2, "Product name must be at least 2 characters"),
  sku: requiredString("SKU is required").min(3, "SKU must be at least 3 characters"),
  description: optionalString,
  price: requiredNumber("Price").pipe(z.number().positive("Price must be greater than 0")),
  quantity: requiredNumber("Quantity").pipe(
    z.number().int("Quantity must be a whole number").nonnegative("Quantity cannot be negative"),
  ),
  lowStockThreshold: requiredNumber("Low stock threshold").pipe(
    z.number().int("Low stock threshold must be a whole number").nonnegative("Low stock threshold cannot be negative"),
  ),
  categoryId: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().min(1, "Category is invalid").optional(),
  ),
});

export type ProductInput = z.infer<typeof productSchema>;

export const updateProductSchema = productSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided" },
);
