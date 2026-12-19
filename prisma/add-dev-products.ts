import "dotenv/config";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const businessId = process.env.DEV_BUSINESS_ID;

async function main() {
  if (!businessId) {
    throw new Error("DEV_BUSINESS_ID is not set");
  }

  const result = await prisma.product.createMany({
    data: [
      {
        businessId,
        name: "USB-C Charger 20W",
        sku: "DEV-2001",
        description: "Fast charging wall adapter",
        price: "8500.00",
        quantity: 24,
        lowStockThreshold: 5,
      },
      {
        businessId,
        name: "Wireless Mouse",
        sku: "DEV-2002",
        description: "2.4GHz ergonomic mouse",
        price: "6500.00",
        quantity: 18,
        lowStockThreshold: 4,
      },
      {
        businessId,
        name: "Laptop Stand",
        sku: "DEV-2003",
        description: "Aluminium adjustable stand",
        price: "15000.00",
        quantity: 10,
        lowStockThreshold: 3,
      },
      {
        businessId,
        name: "Bluetooth Speaker",
        sku: "DEV-2004",
        description: "Portable speaker with bass boost",
        price: "22000.00",
        quantity: 12,
        lowStockThreshold: 3,
      },
      {
        businessId,
        name: "Webcam HD 1080p",
        sku: "DEV-2005",
        description: "USB webcam with built-in microphone",
        price: "18500.00",
        quantity: 7,
        lowStockThreshold: 2,
      },
    ],
    skipDuplicates: true,
  });

  console.log(`Created ${result.count} product(s) for business ${businessId}`);
}

main()
  .catch((error) => {
    console.error("Failed to add products:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
