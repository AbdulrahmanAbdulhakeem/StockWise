import { z } from "zod";

export const MANUAL_MOVEMENT_REASONS = [
  "RESTOCK",
  "FAULTY",
  "MISSING",
  "ADJUSTMENT",
] as const;

export type ManualMovementReason = (typeof MANUAL_MOVEMENT_REASONS)[number];

export type MovementType = "IN" | "OUT";

export const allowedReasonsByType: Record<MovementType, ManualMovementReason[]> =
  {
    IN: ["RESTOCK", "ADJUSTMENT"],
    OUT: ["FAULTY", "MISSING", "ADJUSTMENT"],
  };

const note = z.preprocess(
  (value) =>
    typeof value === "string"
      ? value.trim() === ""
        ? undefined
        : value.trim()
      : value,
  z.string().max(500, "Note must be at most 500 characters").optional(),
);

export const createStockMovementSchema = z
  .object({
    productId: z
      .string({ message: "Product ID is required" })
      .trim()
      .min(1, "Product ID is required"),
    type: z.enum(["IN", "OUT"], { message: "Type must be IN or OUT" }),
    reason: z.enum(MANUAL_MOVEMENT_REASONS, {
      message:
        "Reason must be one of RESTOCK, FAULTY, MISSING or ADJUSTMENT",
    }),
    quantity: z
      .number({ message: "Quantity is required" })
      .int("Quantity must be a whole number")
      .positive("Quantity must be a positive integer"),
    note,
  })
  .superRefine((data, ctx) => {
    if (!allowedReasonsByType[data.type].includes(data.reason)) {
      ctx.addIssue({
        code: "custom",
        path: ["reason"],
        message: `Reason ${data.reason} is not allowed for ${data.type} movements`,
      });
    }
  });

export type CreateStockMovementInput = z.infer<typeof createStockMovementSchema>;
