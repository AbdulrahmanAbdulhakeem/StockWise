
import {z} from "zod";

export const productSchema = z.object({
    name:z.string().trim().min(2),
    sku:z.string().trim().min(3),
    description:z.string().min(1).optional(),
    price:z.number().positive(),
    quantity:z.number().int().nonnegative(),
    lowStockThreshold:z.number().int().nonnegative()
})

export const updateProductSchema = productSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    {message:"At least one field must be provided"}
)


