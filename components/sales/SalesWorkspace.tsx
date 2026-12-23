"use client";

import { useMemo, useState } from "react";
import SalesStats from "@/components/sales/SalesStats";
import RecordSale from "@/components/sales/RecordSale";
import SalesTable from "@/components/sales/SalesTable";
import SalesInsights from "@/components/sales/SalesInsights";
import { paymentMethodValues, saleStatusLabels } from "@/lib/enums";
import {
  getPaymentBreakdown,
  getSalesSummary,
  getTopProducts,
} from "@/lib/sales";
import type { InventoryProduct, NewSale, Sale } from "@/lib/types";

interface SalesWorkspaceProps {
  initialSales: Sale[];
  products: InventoryProduct[];
  today: string;
}

const SalesWorkspace = ({
  initialSales,
  products,
  today,
}: SalesWorkspaceProps) => {
  const [sales, setSales] = useState<Sale[]>(initialSales);

  const summary = useMemo(() => getSalesSummary(sales, today), [sales, today]);
  const topProducts = useMemo(() => getTopProducts(sales), [sales]);
  const paymentMix = useMemo(() => getPaymentBreakdown(sales), [sales]);

  const handleRecord = async (sale: NewSale) => {
    const response = await fetch("/api/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: sale.customer,
        items: sale.lines.map((line) => ({
          productId: line.productId,
          quantity: line.quantity,
        })),
        paymentMethod: paymentMethodValues[sale.paymentMethod],
        amountPaid: sale.amountPaid,
      }),
    });

    if (!response.ok) {
      const error = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      throw new Error(error?.message ?? "Unable to record sale.");
    }

    const { data } = (await response.json()) as {
      data: {
        id: string;
        createdAt: string;
        status: keyof typeof saleStatusLabels;
      };
    };

    const recorded: Sale = {
      ...sale,
      id: data.id,
      date: new Date(data.createdAt).toISOString().slice(0, 10),
      status: saleStatusLabels[data.status],
    };

    setSales((current) => [recorded, ...current]);
  };

  return (
    <div className="flex flex-col gap-4">
      <SalesStats summary={summary} />
      <RecordSale products={products} onRecord={handleRecord} />
      <SalesTable sales={sales} />
      <SalesInsights topProducts={topProducts} paymentMix={paymentMix} />
    </div>
  );
};

export default SalesWorkspace;
