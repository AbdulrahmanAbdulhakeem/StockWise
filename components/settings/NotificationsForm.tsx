"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  SaveBar,
  SettingsCard,
  Toggle,
} from "@/components/settings/SettingsUI";

const NotificationsForm = () => {
  const [lowStock, setLowStock] = useState(true);
  const [sales, setSales] = useState(true);
  const [weekly, setWeekly] = useState(false);
  const [refunds, setRefunds] = useState(true);
  const [threshold, setThreshold] = useState("10");
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
  };

  return (
    <SettingsCard
      title="Notifications"
      description="Choose which alerts you want to receive."
    >
      <form onSubmit={handleSubmit}>
        <div className="p-4">
          <div className="divide-y divide-border/60">
            <Toggle
              label="Low-stock alerts"
              description="Get notified when a product drops below its reorder level."
              checked={lowStock}
              onChange={(next) => {
                setLowStock(next);
                setSaved(false);
              }}
            />
            <Toggle
              label="Sales notifications"
              description="Receive an alert for every completed sale."
              checked={sales}
              onChange={(next) => {
                setSales(next);
                setSaved(false);
              }}
            />
            <Toggle
              label="Weekly summary"
              description="A digest of revenue and stock movement every Monday."
              checked={weekly}
              onChange={(next) => {
                setWeekly(next);
                setSaved(false);
              }}
            />
            <Toggle
              label="Refund alerts"
              description="Be notified when an order is refunded."
              checked={refunds}
              onChange={(next) => {
                setRefunds(next);
                setSaved(false);
              }}
            />
          </div>

          <div className="mt-3 max-w-xs">
            <label
              htmlFor="notify-threshold"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Low-stock threshold
            </label>
            <Input
              id="notify-threshold"
              type="number"
              min={1}
              inputMode="numeric"
              value={threshold}
              onChange={(event) => {
                setThreshold(event.target.value);
                setSaved(false);
              }}
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              Alert when stock falls to or below this quantity.
            </p>
          </div>
        </div>

        <SaveBar saved={saved} />
      </form>
    </SettingsCard>
  );
};

export default NotificationsForm;
