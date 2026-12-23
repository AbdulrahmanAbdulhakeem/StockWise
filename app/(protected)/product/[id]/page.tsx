import ProductDetailsClient, {
  type ProductDetails,
} from "@/components/products/ProductDetailsClient";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { requirePageAuth } from "@/lib/page-auth";

export const instant = false;

type RouteContext = {
  params: Promise<{ id: string }>;
};

const ProductPage = async ({ params }: RouteContext) => {
  const { id } = await params;
  const { businessId } = await requirePageAuth();

  if (!businessId) {
    notFound();
  }

  const product = await prisma.product.findFirst({
    where: {
      id,
      businessId,
      isArchived: false,
    },
    include: {
      category: {
        select: { id: true, name: true },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const categories = await prisma.category.findMany({
    where: { businessId },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const serializedProduct: ProductDetails = {
    id: product.id,
    name: product.name,
    sku: product.sku,
    description: product.description,
    price: product.price.toString(),
    quantity: product.quantity,
    lowStockThreshold: product.lowStockThreshold,
    categoryId: product.categoryId,
    category: product.category,
    isArchived: product.isArchived,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };

  return <ProductDetailsClient product={serializedProduct} categories={categories} />;
};

export default ProductPage;
