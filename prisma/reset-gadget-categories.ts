import "dotenv/config";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const categoryNames = [
  "Audio",
  "Smartphones & Tablets",
  "Laptops & Computers",
  "Accessories",
  "Wearables",
  "Gaming",
  "Smart Home",
  "Cameras & Imaging",
];

const productCategoryMap: Record<string, string> = {
  "DEV-2001": "Accessories",
  "DEV-2002": "Accessories",
  "DEV-2003": "Accessories",
  "DEV-2004": "Audio",
  "DEV-2005": "Cameras & Imaging",
  "EAR-001": "Audio",
  "NWA-0003": "Accessories",
};

async function main() {
  const businessId = process.env.DEV_BUSINESS_ID;

  if (!businessId) {
    throw new Error("DEV_BUSINESS_ID is not set");
  }

  const categories = await Promise.all(
    categoryNames.map((name) =>
      prisma.category.upsert({
        where: { businessId_name: { businessId, name } },
        update: {},
        create: { businessId, name },
      }),
    ),
  );

  const categoryIdByName = new Map(categories.map((c) => [c.name, c.id]));

  const products = await prisma.product.findMany({
    where: { businessId, isArchived: false },
    select: { id: true, sku: true },
  });

  for (const product of products) {
    const categoryName = productCategoryMap[product.sku];
    const categoryId = categoryName ? categoryIdByName.get(categoryName) : undefined;

    if (categoryId) {
      await prisma.product.update({
        where: { id: product.id },
        data: { categoryId },
      });
    }
  }

  await prisma.category.deleteMany({
    where: {
      businessId,
      name: { notIn: categoryNames },
    },
  });

  const finalCategories = await prisma.category.findMany({
    where: { businessId },
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });

  const finalProducts = await prisma.product.findMany({
    where: { businessId, isArchived: false },
    select: { name: true, sku: true, category: { select: { name: true } } },
    orderBy: { name: "asc" },
  });

  console.log(JSON.stringify({ categories: finalCategories, products: finalProducts }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
