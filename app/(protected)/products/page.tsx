import { redirect } from "next/navigation";

/** Alias for the existing /product route. */
export default function ProductsAlias() {
  redirect("/product");
}
