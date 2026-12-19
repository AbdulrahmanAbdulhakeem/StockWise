import "dotenv/config";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const user = await prisma.user.upsert({
    where: {
      email: "dev@stockwise.local",
    },
    update: {},
    create: {
      email: "dev@stockwise.local",
      name: "StockWise developer",
    },
  });

  const business = await prisma.business.upsert({
    where: {
      userId: user.id,
    },
    update: {},
    create: {
      userId: user.id,
      name: "Stockwise Demo Store",
      currency: "NGN",
    },
  });

  console.log("Development user:", user.id);
  console.log("Development business:", business.id);
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
