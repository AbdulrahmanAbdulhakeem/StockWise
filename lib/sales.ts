import type {
  PaymentBreakdown,
  PaymentMethod,
  Sale,
  SaleLine,
  SalesSummary,
  TopProduct,
} from "@/lib/types";

export const VAT_RATE = 0.075;

export const getSubtotal = (lines: SaleLine[]) =>
  lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);

export const getVat = (lines: SaleLine[]) =>
  Math.round(getSubtotal(lines) * VAT_RATE);

export const getOrderTotal = (lines: SaleLine[]) =>
  getSubtotal(lines) + getVat(lines);

export const getSaleTotal = (sale: Sale) => getOrderTotal(sale.lines);

export const getSaleAmountPaid = (sale: Sale) =>
  sale.amountPaid ?? getSaleTotal(sale);

export const getSaleItemCount = (sale: Sale) =>
  sale.lines.reduce((sum, line) => sum + line.quantity, 0);

export const getSalesSummary = (
  sales: Sale[],
  today: string,
): SalesSummary => {
  const completed = sales.filter((sale) => sale.status === "Completed");
  const revenue = completed.reduce((sum, sale) => sum + getSaleTotal(sale), 0);

  return {
    revenue,
    transactions: sales.length,
    averageOrderValue: completed.length
      ? Math.round(revenue / completed.length)
      : 0,
    todaySales: sales
      .filter((sale) => sale.date === today)
      .reduce((sum, sale) => sum + getSaleTotal(sale), 0),
  };
};

export const getTopProducts = (sales: Sale[], limit = 4): TopProduct[] => {
  const totals = new Map<string, TopProduct>();

  sales
    .filter((sale) => sale.status === "Completed")
    .forEach((sale) => {
      sale.lines.forEach((line) => {
        const current = totals.get(line.productName) ?? {
          productName: line.productName,
          quantity: 0,
          revenue: 0,
        };

        current.quantity += line.quantity;
        current.revenue += line.quantity * line.unitPrice;
        totals.set(line.productName, current);
      });
    });

  return [...totals.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
};

const paymentMethods: PaymentMethod[] = ["Card", "Cash", "Transfer"];

export const getPaymentBreakdown = (sales: Sale[]): PaymentBreakdown[] =>
  paymentMethods.map((method) => {
    const matching = sales.filter((sale) => sale.paymentMethod === method);

    return {
      method,
      orders: matching.length,
      amount: matching.reduce((sum, sale) => sum + getSaleTotal(sale), 0),
    };
  });
