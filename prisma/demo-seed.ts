import "dotenv/config";
import { createHash } from "node:crypto";
import { PrismaClient } from "@/generated/prisma/client";
import type {
  MovementReason,
  MovementType,
  PaymentMethod,
  SaleStatus,
} from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";

/**
 * Separate, opt-in production demo seeder.
 *
 * Required env vars (never hardcode a password):
 *   DEMO_SEED_ENABLED=true
 *   DEMO_USER_EMAIL=...
 *   DEMO_USER_PASSWORD=...   (min 10 chars)
 *
 * Safe to re-run: every write is an upsert with deterministic IDs scoped to
 * this demo business. It never deletes rows, never touches other businesses,
 * and never overwrites an existing non-demo user or business settings.
 */
if (process.env.DEMO_SEED_ENABLED !== "true") {
  throw new Error("Demo seed disabled: set DEMO_SEED_ENABLED=true to run");
}

const DEMO_USER_EMAIL = process.env.DEMO_USER_EMAIL?.trim();
const DEMO_USER_PASSWORD = process.env.DEMO_USER_PASSWORD;

if (!DEMO_USER_EMAIL || !DEMO_USER_EMAIL.includes("@")) {
  throw new Error("DEMO_USER_EMAIL must be set to a valid email address");
}
if (!DEMO_USER_PASSWORD || DEMO_USER_PASSWORD.length < 10) {
  throw new Error("DEMO_USER_PASSWORD must be set (at least 10 characters)");
}

const NAMESPACE = "stockwise-prod-demo-v1";
const VAT_RATE = 0.075;

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

function seedId(...parts: Array<string | number>): string {
  return `demo_${createHash("sha256")
    .update([NAMESPACE, ...parts].join("|"))
    .digest("hex")
    .slice(0, 24)}`;
}

const toKobo = (ngn: number) => Math.round(ngn * 100);
const money = (kobo: number) => (kobo / 100).toFixed(2);

function daysAgo(days: number, hour = 10): Date {
  const date = new Date();
  date.setUTCHours(hour, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - days);
  return date;
}

const CATEGORY_NAMES = [
  "Accessories",
  "Audio",
  "Laptops & Computers",
  "Smartphones & Tablets",
  "Wearables",
  "Smart Home",
] as const;

type ProductSeed = {
  sku: string;
  name: string;
  description: string;
  category: (typeof CATEGORY_NAMES)[number];
  price: number;
  openingStock: number;
  lowStockThreshold: number;
};

const PRODUCTS: ProductSeed[] = [
  {
    sku: "DEMO-ACC-001",
    name: "USB-C Charger 20W",
    description: "Compact fast-charging wall adapter with USB-C Power Delivery.",
    category: "Accessories",
    price: 8500,
    openingStock: 34,
    lowStockThreshold: 6,
  },
  {
    sku: "DEMO-ACC-002",
    name: "Wireless Mouse 2.4GHz",
    description: "Ergonomic wireless mouse with a nano USB receiver.",
    category: "Accessories",
    price: 6500,
    openingStock: 28,
    lowStockThreshold: 6,
  },
  {
    sku: "DEMO-ACC-003",
    name: "Aluminium Laptop Stand",
    description: "Adjustable vented stand for 10-16 inch laptops.",
    category: "Accessories",
    price: 15000,
    openingStock: 12,
    lowStockThreshold: 4,
  },
  {
    sku: "DEMO-ACC-004",
    name: "Braided USB-C Cable 1.5m",
    description: "Durable 60W USB-C to USB-C charging and data cable.",
    category: "Accessories",
    price: 3500,
    openingStock: 60,
    lowStockThreshold: 12,
  },
  {
    sku: "DEMO-ACC-005",
    name: "GaN 65W Multiport Charger",
    description: "Four-port GaN charger for laptop, tablet and phone.",
    category: "Accessories",
    price: 24500,
    openingStock: 9,
    lowStockThreshold: 4,
  },
  {
    sku: "DEMO-AUD-001",
    name: "Bluetooth Speaker Mini",
    description: "Portable speaker with bass boost and 12-hour battery.",
    category: "Audio",
    price: 22000,
    openingStock: 15,
    lowStockThreshold: 5,
  },
  {
    sku: "DEMO-AUD-002",
    name: "ANC Over-Ear Headphones",
    description: "Wireless headphones with active noise cancellation.",
    category: "Audio",
    price: 58500,
    openingStock: 8,
    lowStockThreshold: 3,
  },
  {
    sku: "DEMO-AUD-003",
    name: "True Wireless Earbuds",
    description: "In-ear buds with charging case and IPX4 rating.",
    category: "Audio",
    price: 32500,
    openingStock: 18,
    lowStockThreshold: 5,
  },
  {
    sku: "DEMO-AUD-004",
    name: "USB Condenser Microphone",
    description: "Plug-and-play microphone for calls and podcasts.",
    category: "Audio",
    price: 41000,
    openingStock: 6,
    lowStockThreshold: 5,
  },
  {
    sku: "DEMO-LAP-001",
    name: '14" Ultrabook i5 / 16GB',
    description: "Slim 14-inch laptop with 512GB SSD, graded A.",
    category: "Laptops & Computers",
    price: 485000,
    openingStock: 5,
    lowStockThreshold: 5,
  },
  {
    sku: "DEMO-LAP-002",
    name: "Mechanical Keyboard 75%",
    description: "Compact hot-swappable keyboard with brown switches.",
    category: "Laptops & Computers",
    price: 42000,
    openingStock: 11,
    lowStockThreshold: 4,
  },
  {
    sku: "DEMO-LAP-003",
    name: '27" IPS Monitor',
    description: "1080p IPS display with USB-C input and slim bezel.",
    category: "Laptops & Computers",
    price: 145000,
    openingStock: 7,
    lowStockThreshold: 3,
  },
  {
    sku: "DEMO-PHO-001",
    name: "Refurbished Phone 128GB",
    description: "Certified refurbished 5G phone with 128GB storage.",
    category: "Smartphones & Tablets",
    price: 185000,
    openingStock: 6,
    lowStockThreshold: 3,
  },
  {
    sku: "DEMO-PHO-002",
    name: '10.1" Tablet 64GB',
    description: "Entry-level Wi-Fi tablet with 64GB storage.",
    category: "Smartphones & Tablets",
    price: 128000,
    openingStock: 5,
    lowStockThreshold: 3,
  },
  {
    sku: "DEMO-WEA-001",
    name: "Fitness Tracker Band",
    description: "Lightweight activity band with sleep and heart-rate tracking.",
    category: "Wearables",
    price: 27000,
    openingStock: 16,
    lowStockThreshold: 5,
  },
  {
    sku: "DEMO-WEA-002",
    name: "AMOLED Smart Watch",
    description: "Smart watch with AMOLED display and GPS.",
    category: "Wearables",
    price: 89500,
    openingStock: 7,
    lowStockThreshold: 3,
  },
  {
    sku: "DEMO-HOM-001",
    name: "Wi-Fi Smart Plug",
    description: "App-controlled plug with energy monitoring.",
    category: "Smart Home",
    price: 9500,
    openingStock: 22,
    lowStockThreshold: 6,
  },
  {
    sku: "DEMO-HOM-002",
    name: "RGB Smart Bulb 2-pack",
    description: "Dimmable Wi-Fi bulbs with 16 million colours.",
    category: "Smart Home",
    price: 12500,
    openingStock: 20,
    lowStockThreshold: 6,
  },
];

type SaleSeed = {
  key: string;
  customerName: string;
  daysAgo: number;
  paymentMethod: PaymentMethod;
  status: SaleStatus;
  items: Array<{ sku: string; quantity: number }>;
};

const SALES: SaleSeed[] = [
  {
    key: "sale-001",
    customerName: "Adaeze Okonkwo",
    daysAgo: 13,
    paymentMethod: "CARD",
    status: "COMPLETED",
    items: [
      { sku: "DEMO-ACC-001", quantity: 2 },
      { sku: "DEMO-AUD-003", quantity: 1 },
      { sku: "DEMO-ACC-004", quantity: 2 },
    ],
  },
  {
    key: "sale-002",
    customerName: "Chidi Nwosu",
    daysAgo: 12,
    paymentMethod: "TRANSFER",
    status: "COMPLETED",
    items: [
      { sku: "DEMO-LAP-001", quantity: 1 },
      { sku: "DEMO-LAP-002", quantity: 1 },
    ],
  },
  {
    key: "sale-003",
    customerName: "Folakemi Adeyemi",
    daysAgo: 11,
    paymentMethod: "CASH",
    status: "COMPLETED",
    items: [
      { sku: "DEMO-WEA-001", quantity: 2 },
      { sku: "DEMO-HOM-001", quantity: 2 },
    ],
  },
  {
    key: "sale-004",
    customerName: "Musa Ibrahim",
    daysAgo: 10,
    paymentMethod: "CARD",
    status: "COMPLETED",
    items: [
      { sku: "DEMO-AUD-002", quantity: 1 },
      { sku: "DEMO-ACC-005", quantity: 1 },
    ],
  },
  {
    key: "sale-005",
    customerName: "Ngozi Eze",
    daysAgo: 8,
    paymentMethod: "TRANSFER",
    status: "COMPLETED",
    items: [
      { sku: "DEMO-PHO-001", quantity: 1 },
      { sku: "DEMO-ACC-004", quantity: 3 },
    ],
  },
  {
    key: "sale-006",
    customerName: "Tobi Balogun",
    daysAgo: 7,
    paymentMethod: "CARD",
    status: "COMPLETED",
    items: [
      { sku: "DEMO-LAP-003", quantity: 1 },
      { sku: "DEMO-LAP-002", quantity: 1 },
      { sku: "DEMO-AUD-004", quantity: 1 },
    ],
  },
  {
    key: "sale-007",
    customerName: "Amina Bello",
    daysAgo: 6,
    paymentMethod: "CASH",
    status: "COMPLETED",
    items: [
      { sku: "DEMO-AUD-001", quantity: 1 },
      { sku: "DEMO-WEA-002", quantity: 1 },
    ],
  },
  {
    key: "sale-008",
    customerName: "Ifeoma Okafor",
    daysAgo: 5,
    paymentMethod: "CARD",
    status: "COMPLETED",
    items: [
      { sku: "DEMO-ACC-002", quantity: 2 },
      { sku: "DEMO-ACC-003", quantity: 1 },
    ],
  },
  {
    key: "sale-009",
    customerName: "Segment Cloud Ltd",
    daysAgo: 4,
    paymentMethod: "TRANSFER",
    status: "PENDING",
    items: [
      { sku: "DEMO-LAP-001", quantity: 1 },
      { sku: "DEMO-LAP-003", quantity: 1 },
      { sku: "DEMO-ACC-005", quantity: 2 },
    ],
  },
  {
    key: "sale-010",
    customerName: "Kemi Awolowo",
    daysAgo: 3,
    paymentMethod: "CARD",
    status: "COMPLETED",
    items: [
      { sku: "DEMO-PHO-002", quantity: 1 },
      { sku: "DEMO-HOM-002", quantity: 2 },
      { sku: "DEMO-AUD-003", quantity: 1 },
    ],
  },
  {
    key: "sale-011",
    customerName: "Yemi Daramola",
    daysAgo: 2,
    paymentMethod: "CASH",
    status: "COMPLETED",
    items: [
      { sku: "DEMO-WEA-001", quantity: 1 },
      { sku: "DEMO-ACC-004", quantity: 4 },
    ],
  },
  {
    key: "sale-012",
    customerName: "Zainab Sani",
    daysAgo: 1,
    paymentMethod: "CARD",
    status: "REFUNDED",
    items: [{ sku: "DEMO-AUD-002", quantity: 1 }],
  },
];

type ExtraMovementSeed = {
  key: string;
  sku: string;
  type: MovementType;
  reason: MovementReason;
  quantity: number;
  daysAgo: number;
  note: string;
  saleKey?: string;
};

const EXTRA_MOVEMENTS: ExtraMovementSeed[] = [
  {
    key: "cable-restock",
    sku: "DEMO-ACC-004",
    type: "IN",
    reason: "RESTOCK",
    quantity: 40,
    daysAgo: 6,
    note: "Supplier replenishment after high weekend demand.",
  },
  {
    key: "earbuds-restock",
    sku: "DEMO-AUD-003",
    type: "IN",
    reason: "RESTOCK",
    quantity: 12,
    daysAgo: 6,
    note: "Restock from local distributor.",
  },
  {
    key: "tracker-restock",
    sku: "DEMO-WEA-001",
    type: "IN",
    reason: "RESTOCK",
    quantity: 10,
    daysAgo: 4,
    note: "Reorder point reached.",
  },
  {
    key: "charger-restock",
    sku: "DEMO-ACC-005",
    type: "IN",
    reason: "RESTOCK",
    quantity: 6,
    daysAgo: 3,
    note: "Replenishment before corporate order.",
  },
  {
    key: "refund-return",
    sku: "DEMO-AUD-002",
    type: "IN",
    reason: "RETURN",
    quantity: 1,
    daysAgo: 1,
    note: "Customer return; item resalable after inspection.",
    saleKey: "sale-012",
  },
  {
    key: "speaker-faulty",
    sku: "DEMO-AUD-001",
    type: "OUT",
    reason: "FAULTY",
    quantity: 1,
    daysAgo: 2,
    note: "Returned unit failed battery test.",
  },
  {
    key: "keyboard-faulty",
    sku: "DEMO-LAP-002",
    type: "OUT",
    reason: "FAULTY",
    quantity: 1,
    daysAgo: 2,
    note: "Dead keys found during quality check.",
  },
  {
    key: "mouse-missing",
    sku: "DEMO-ACC-002",
    type: "OUT",
    reason: "MISSING",
    quantity: 1,
    daysAgo: 1,
    note: "Variance found during stock count.",
  },
  {
    key: "tablet-adjustment",
    sku: "DEMO-PHO-002",
    type: "IN",
    reason: "ADJUSTMENT",
    quantity: 1,
    daysAgo: 2,
    note: "Opening count corrected after audit.",
  },
];

const productBySku = new Map(PRODUCTS.map((product) => [product.sku, product]));

const soldBySku = new Map<string, number>();
for (const sale of SALES) {
  for (const item of sale.items) {
    soldBySku.set(item.sku, (soldBySku.get(item.sku) ?? 0) + item.quantity);
  }
}

const adjustmentBySku = new Map<string, number>();
for (const movement of EXTRA_MOVEMENTS) {
  const signedQuantity =
    movement.type === "IN" ? movement.quantity : -movement.quantity;
  adjustmentBySku.set(
    movement.sku,
    (adjustmentBySku.get(movement.sku) ?? 0) + signedQuantity,
  );
}

// Final quantities are derived from the movement ledger so product stock and
// inventory history always agree.
const finalQuantityBySku = new Map(
  PRODUCTS.map((product) => [
    product.sku,
    product.openingStock +
      (adjustmentBySku.get(product.sku) ?? 0) -
      (soldBySku.get(product.sku) ?? 0),
  ]),
);

function saleAmounts(sale: SaleSeed) {
  let subtotalKobo = 0;
  for (const item of sale.items) {
    const product = productBySku.get(item.sku);
    if (!product) throw new Error(`Unknown product in demo sale: ${item.sku}`);
    subtotalKobo += item.quantity * toKobo(product.price);
  }
  const vatKobo = Math.round(subtotalKobo * VAT_RATE);
  const totalKobo = subtotalKobo + vatKobo;
  const amountPaidKobo =
    sale.status === "PENDING" ? Math.round(totalKobo * 0.4) : totalKobo;

  return {
    subtotal: money(subtotalKobo),
    vatAmount: money(vatKobo),
    totalAmount: money(totalKobo),
    amountPaid: money(amountPaidKobo),
  };
}

async function main() {
  const expectedUserId = seedId("user", DEMO_USER_EMAIL!);
  const existingUser = await prisma.user.findUnique({
    where: { email: DEMO_USER_EMAIL },
    select: { id: true },
  });

  // Never take over an existing real account.
  if (existingUser && existingUser.id !== expectedUserId) {
    throw new Error("Refusing to seed: email already belongs to another user");
  }

  const passwordHash = await hashPassword(DEMO_USER_PASSWORD!);

  // No long-running interactive transaction: Neon's pooler can drop a
  // connection held for the full seed. Deterministic IDs + upserts in FK
  // dependency order keep re-runs safe and idempotent.
  const { user, business } = await (async (tx: typeof prisma) => {
      const user = await tx.user.upsert({
        where: { email: DEMO_USER_EMAIL! },
        update: {},
        create: {
          id: expectedUserId,
          email: DEMO_USER_EMAIL!,
          name: "Stockwise Demo Admin",
          emailVerified: true,
          image: null,
        },
      });

      // Better Auth credential account so the demo user can sign in with
      // email/password through the standard /api/auth/sign-in/email flow.
      await tx.account.upsert({
        where: { id: seedId("account", user.id, "credential") },
        update: { password: passwordHash },
        create: {
          id: seedId("account", user.id, "credential"),
          userId: user.id,
          providerId: "credential",
          accountId: user.id,
          password: passwordHash,
        },
      });

      const business = await tx.business.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          id: seedId("business", user.id),
          userId: user.id,
          name: "Stockwise Demo Store",
          currency: "NGN",
          address: "12 Allen Avenue, Ikeja, Lagos",
          phone: "+234 800 000 0142",
          taxId: "DEMO-TAX-0001",
        },
      });

      const categoryIds = new Map<string, string>();
      for (const name of CATEGORY_NAMES) {
        const category = await tx.category.upsert({
          where: { businessId_name: { businessId: business.id, name } },
          update: {},
          create: {
            id: seedId("category", business.id, name),
            businessId: business.id,
            name,
          },
        });
        categoryIds.set(name, category.id);
      }

      const productIds = new Map<string, string>();
      for (const product of PRODUCTS) {
        const categoryId = categoryIds.get(product.category);
        const quantity = finalQuantityBySku.get(product.sku);
        if (!categoryId) {
          throw new Error(`Missing demo category: ${product.category}`);
        }
        if (quantity === undefined || quantity < 0) {
          throw new Error(`Invalid demo quantity for ${product.sku}`);
        }

        const record = await tx.product.upsert({
          where: {
            businessId_sku: { businessId: business.id, sku: product.sku },
          },
          update: {},
          create: {
            id: seedId("product", business.id, product.sku),
            businessId: business.id,
            categoryId,
            name: product.name,
            sku: product.sku,
            description: product.description,
            price: toKobo(product.price).toFixed(2),
            quantity,
            lowStockThreshold: product.lowStockThreshold,
          },
        });
        productIds.set(product.sku, record.id);
      }

      const saleIds = new Map<string, string>();
      for (const [index, sale] of SALES.entries()) {
        const amounts = saleAmounts(sale);
        const createdAt = daysAgo(sale.daysAgo, 9 + (index % 8));
        const saleId = seedId("sale", business.id, sale.key);
        const record = await tx.sale.upsert({
          where: { id: saleId },
          update: {},
          create: {
            id: saleId,
            businessId: business.id,
            customerName: sale.customerName,
            ...amounts,
            paymentMethod: sale.paymentMethod,
            status: sale.status,
            createdAt,
            updatedAt: createdAt,
          },
        });
        saleIds.set(sale.key, record.id);

        for (const item of sale.items) {
          const productId = productIds.get(item.sku);
          const product = productBySku.get(item.sku);
          if (!productId || !product) {
            throw new Error(`Unknown product in demo sale: ${item.sku}`);
          }
          const unitPriceKobo = toKobo(product.price);

          await tx.saleItem.upsert({
            where: { id: seedId("sale-item", saleId, item.sku) },
            update: {},
            create: {
              id: seedId("sale-item", saleId, item.sku),
              saleId: record.id,
              productId,
              quantity: item.quantity,
              unitPrice: money(unitPriceKobo),
              subtotal: money(unitPriceKobo * item.quantity),
            },
          });
        }

        // Refunded sales have their stock returned via a RETURN movement.
        const refundedSkus = sale.status === "REFUNDED" ? sale.items : [];
        for (const item of refundedSkus) {
          const productId = productIds.get(item.sku);
          if (!productId) throw new Error(`Unknown refunded SKU: ${item.sku}`);
          await tx.inventoryMovement.upsert({
            where: {
              id: seedId("movement", business.id, "refund", sale.key, item.sku),
            },
            update: {},
            create: {
              id: seedId("movement", business.id, "refund", sale.key, item.sku),
              businessId: business.id,
              productId,
              saleId: record.id,
              type: "IN",
              reason: "RETURN",
              quantity: item.quantity,
              note: "Sale refunded; stock restored.",
              createdAt: daysAgo(sale.daysAgo, 16),
            },
          });
        }
      }

      // Opening-stock receipt for every product.
      for (const product of PRODUCTS) {
        const productId = productIds.get(product.sku);
        if (!productId) throw new Error(`Missing demo product: ${product.sku}`);

        await tx.inventoryMovement.upsert({
          where: {
            id: seedId("movement", business.id, "opening", product.sku),
          },
          update: {},
          create: {
            id: seedId("movement", business.id, "opening", product.sku),
            businessId: business.id,
            productId,
            type: "IN",
            reason: "RESTOCK",
            quantity: product.openingStock,
            note: "Opening stock recorded during demo setup.",
            createdAt: daysAgo(15, 9),
          },
        });
      }

      // Sale OUT movements.
      for (const sale of SALES) {
        const saleId = saleIds.get(sale.key);
        if (!saleId) throw new Error(`Missing demo sale: ${sale.key}`);
        for (const item of sale.items) {
          const productId = productIds.get(item.sku);
          if (!productId) throw new Error(`Unknown product in demo sale: ${item.sku}`);

          await tx.inventoryMovement.upsert({
            where: {
              id: seedId("movement", business.id, "sale", sale.key, item.sku),
            },
            update: {},
            create: {
              id: seedId("movement", business.id, "sale", sale.key, item.sku),
              businessId: business.id,
              productId,
              saleId,
              type: "OUT",
              reason: "SALE",
              quantity: item.quantity,
              note: `Sold to ${sale.customerName}.`,
              createdAt: daysAgo(sale.daysAgo, 9 + (Number(sale.key.slice(-2)) % 8)),
            },
          });
        }
      }

      // Restocks, returns, adjustments and shrinkage.
      for (const movement of EXTRA_MOVEMENTS) {
        const productId = productIds.get(movement.sku);
        const saleId = movement.saleKey ? saleIds.get(movement.saleKey) : null;
        if (!productId) throw new Error(`Unknown product in demo movement: ${movement.sku}`);

        await tx.inventoryMovement.upsert({
          where: { id: seedId("movement", business.id, movement.key) },
          update: {},
          create: {
            id: seedId("movement", business.id, movement.key),
            businessId: business.id,
            productId,
            saleId: saleId ?? null,
            type: movement.type,
            reason: movement.reason,
            quantity: movement.quantity,
            note: movement.note,
            createdAt: daysAgo(movement.daysAgo, 15),
          },
        });
      }

      return { user, business };
  })(prisma);

  const [
    categories,
    productRows,
    sales,
    saleItems,
    movements,
  ] = await Promise.all([
    prisma.category.count({ where: { businessId: business.id } }),
    prisma.product.findMany({
      where: { businessId: business.id },
      select: { quantity: true, lowStockThreshold: true },
    }),
    prisma.sale.count({ where: { businessId: business.id } }),
    prisma.saleItem.count({ where: { sale: { businessId: business.id } } }),
    prisma.inventoryMovement.count({ where: { businessId: business.id } }),
  ]);

  const lowStock = productRows.filter(
    (row) => row.quantity <= row.lowStockThreshold,
  ).length;

  console.log("Demo seed complete (idempotent; no other businesses touched).");
  console.log(`Demo user: ${user.email} (${user.id})`);
  console.log(`Demo business: ${business.name} (${business.id})`);
  console.log(
    `Categories: ${categories}, products: ${productRows.length}, low/out of stock: ${lowStock}, ` +
      `sales: ${sales}, sale items: ${saleItems}, inventory movements: ${movements}`,
  );
}

main()
  .catch((error) => {
    console.error("Demo seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
