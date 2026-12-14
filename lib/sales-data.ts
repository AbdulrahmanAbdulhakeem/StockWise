import { getOrderTotal } from "@/lib/sales";
import type { Sale } from "@/lib/types";

export const SALES_TODAY = "2025-04-23";

const finalize = (sale: Omit<Sale, "amountPaid">): Sale => ({
  ...sale,
  amountPaid: getOrderTotal(sale.lines),
});

export const salesSample: Sale[] = [
  finalize({
    id: "#ORD-1048",
    date: "2025-04-23",
    customer: "Aarav Mehta",
    paymentMethod: "Card",
    status: "Completed",
    lines: [
      { productId: 1, productName: "Wireless Earbuds", quantity: 1, unitPrice: 25000 },
      { productId: 5, productName: "Power Bank", quantity: 1, unitPrice: 15000 },
      { productId: 2, productName: "USB-C Cable", quantity: 1, unitPrice: 5000 },
    ],
  }),
  finalize({
    id: "#ORD-1047",
    date: "2025-04-23",
    customer: "Sofia Rossi",
    paymentMethod: "Cash",
    status: "Completed",
    lines: [
      { productId: 6, productName: "Leather Wallet", quantity: 1, unitPrice: 12000 },
    ],
  }),
  finalize({
    id: "#ORD-1046",
    date: "2025-04-23",
    customer: "Daniel Kim",
    paymentMethod: "Transfer",
    status: "Pending",
    lines: [
      { productId: 5, productName: "Power Bank", quantity: 1, unitPrice: 15000 },
      { productId: 3, productName: "Phone Stand", quantity: 1, unitPrice: 8500 },
      { productId: 2, productName: "USB-C Cable", quantity: 1, unitPrice: 5000 },
    ],
  }),
  finalize({
    id: "#ORD-1045",
    date: "2025-04-22",
    customer: "Maya Patel",
    paymentMethod: "Card",
    status: "Completed",
    lines: [
      { productId: 4, productName: "Bluetooth Speaker", quantity: 1, unitPrice: 10000 },
      { productId: 2, productName: "USB-C Cable", quantity: 1, unitPrice: 5000 },
    ],
  }),
  finalize({
    id: "#ORD-1044",
    date: "2025-04-22",
    customer: "Lucas Silva",
    paymentMethod: "Card",
    status: "Refunded",
    lines: [
      { productId: 1, productName: "Wireless Earbuds", quantity: 2, unitPrice: 25000 },
      { productId: 6, productName: "Leather Wallet", quantity: 1, unitPrice: 12000 },
    ],
  }),
  finalize({
    id: "#ORD-1043",
    date: "2025-04-22",
    customer: "Emma Johnsen",
    paymentMethod: "Cash",
    status: "Completed",
    lines: [
      { productId: 5, productName: "Power Bank", quantity: 2, unitPrice: 15000 },
    ],
  }),
  finalize({
    id: "#ORD-1042",
    date: "2025-04-21",
    customer: "Liam Brown",
    paymentMethod: "Transfer",
    status: "Pending",
    lines: [
      { productId: 7, productName: "Sunglasses", quantity: 1, unitPrice: 18000 },
      { productId: 3, productName: "Phone Stand", quantity: 1, unitPrice: 8500 },
    ],
  }),
  finalize({
    id: "#ORD-1041",
    date: "2025-04-21",
    customer: "Noor Haddad",
    paymentMethod: "Card",
    status: "Completed",
    lines: [
      { productId: 2, productName: "USB-C Cable", quantity: 3, unitPrice: 5000 },
    ],
  }),
  finalize({
    id: "#ORD-1040",
    date: "2025-04-20",
    customer: "Chloe Dubois",
    paymentMethod: "Card",
    status: "Completed",
    lines: [
      { productId: 4, productName: "Bluetooth Speaker", quantity: 1, unitPrice: 10000 },
      { productId: 5, productName: "Power Bank", quantity: 1, unitPrice: 15000 },
    ],
  }),
  finalize({
    id: "#ORD-1039",
    date: "2025-04-19",
    customer: "Ravi Kumar",
    paymentMethod: "Cash",
    status: "Completed",
    lines: [
      { productId: 2, productName: "USB-C Cable", quantity: 4, unitPrice: 5000 },
    ],
  }),
  finalize({
    id: "#ORD-1038",
    date: "2025-04-18",
    customer: "Hana Sato",
    paymentMethod: "Transfer",
    status: "Pending",
    lines: [
      { productId: 1, productName: "Wireless Earbuds", quantity: 1, unitPrice: 25000 },
    ],
  }),
  finalize({
    id: "#ORD-1037",
    date: "2025-04-17",
    customer: "Marco Bianchi",
    paymentMethod: "Card",
    status: "Completed",
    lines: [
      { productId: 3, productName: "Phone Stand", quantity: 2, unitPrice: 8500 },
      { productId: 6, productName: "Leather Wallet", quantity: 1, unitPrice: 12000 },
    ],
  }),
  finalize({
    id: "#ORD-1036",
    date: "2025-04-15",
    customer: "Amina Yusuf",
    paymentMethod: "Cash",
    status: "Completed",
    lines: [
      { productId: 5, productName: "Power Bank", quantity: 1, unitPrice: 15000 },
      { productId: 2, productName: "USB-C Cable", quantity: 2, unitPrice: 5000 },
    ],
  }),
  finalize({
    id: "#ORD-1035",
    date: "2025-04-12",
    customer: "Ethan Clark",
    paymentMethod: "Card",
    status: "Refunded",
    lines: [
      { productId: 7, productName: "Sunglasses", quantity: 1, unitPrice: 18000 },
    ],
  }),
  finalize({
    id: "#ORD-1034",
    date: "2025-04-08",
    customer: "Priya Nair",
    paymentMethod: "Transfer",
    status: "Completed",
    lines: [
      { productId: 1, productName: "Wireless Earbuds", quantity: 1, unitPrice: 25000 },
      { productId: 3, productName: "Phone Stand", quantity: 1, unitPrice: 8500 },
    ],
  }),
  finalize({
    id: "#ORD-1033",
    date: "2025-04-03",
    customer: "Tom Weber",
    paymentMethod: "Card",
    status: "Completed",
    lines: [
      { productId: 4, productName: "Bluetooth Speaker", quantity: 2, unitPrice: 10000 },
    ],
  }),
  finalize({
    id: "#ORD-1032",
    date: "2025-03-29",
    customer: "Zara Ali",
    paymentMethod: "Cash",
    status: "Completed",
    lines: [
      { productId: 2, productName: "USB-C Cable", quantity: 5, unitPrice: 5000 },
    ],
  }),
  finalize({
    id: "#ORD-1031",
    date: "2025-03-20",
    customer: "Kofi Mensah",
    paymentMethod: "Card",
    status: "Completed",
    lines: [
      { productId: 5, productName: "Power Bank", quantity: 1, unitPrice: 15000 },
      { productId: 6, productName: "Leather Wallet", quantity: 1, unitPrice: 12000 },
    ],
  }),
  finalize({
    id: "#ORD-1030",
    date: "2025-03-14",
    customer: "Nina Novak",
    paymentMethod: "Transfer",
    status: "Completed",
    lines: [
      { productId: 1, productName: "Wireless Earbuds", quantity: 1, unitPrice: 25000 },
    ],
  }),
  finalize({
    id: "#ORD-1029",
    date: "2025-03-05",
    customer: "Omar Farouk",
    paymentMethod: "Cash",
    status: "Completed",
    lines: [
      { productId: 3, productName: "Phone Stand", quantity: 1, unitPrice: 8500 },
      { productId: 2, productName: "USB-C Cable", quantity: 1, unitPrice: 5000 },
    ],
  }),
];
