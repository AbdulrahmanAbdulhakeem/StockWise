"use client";

import { useMemo, useState } from "react";
import SalesStats from "@/components/sales/SalesStats";
import RecordSale from "@/components/sales/RecordSale";
import SalesTable from "@/components/sales/SalesTable";
import SalesInsights from "@/components/sales/SalesInsights";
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

  const handleRecord = (sale: NewSale) => {
    const recorded: Sale = {
      ...sale,
      id: `#ORD-${1049 + sales.length}`,
      date: today,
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
