// - Customer name (optional; defaults to Walk-in customer).
// - Product IDs and quantities.
// - Payment method.
// - Amount paid (optional; if omitted, assume the full amount).

import {z} from "zod"


export const createSaleSchema = z. object({
    customerName:z.string().trim().max(120).optional(),
    items:z.array(
        z.object({
            productId:z.string().min(1,"Product ID is required"),
            quantity:z.number().int("Quantity must be a whole number").positive("Quantity must be a positive integer")
        })
    ).min(1,"A sale must contain atleast 1 product"),
    paymentMethod:z.enum(["CARD", "CASH", "TRANSFER"]),
    amountPaid:z.number().nonnegative("Amount must not be neggative").optional()
})

export type CreateSaleInput = z.infer<typeof createSaleSchema>