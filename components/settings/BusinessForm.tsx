"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SaveBar,
  SettingsCard,
  textareaClass,
} from "@/components/settings/SettingsUI";

const currencyOptions = [
  { label: "Nigerian Naira (₦)", value: "NGN" },
  { label: "US Dollar ($)", value: "USD" },
  { label: "British Pound (£)", value: "GBP" },
  { label: "Euro (€)", value: "EUR" },
];

interface BusinessRecord {
  name: string;
  phone: string | null;
  address: string | null;
  currency: string;
  taxId: string | null;
}

const BusinessForm = () => {
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [currency, setCurrency] = useState("NGN");
  const [taxId, setTaxId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const response = await fetch("/api/settings/business");

        if (!response.ok) {
          throw new Error("Unable to load business settings.");
        }

        const { data } = (await response.json()) as { data: BusinessRecord };

        if (!active) return;

        setBusinessName(data.name);
        setPhone(data.phone ?? "");
        setAddress(data.address ?? "");
        setCurrency(data.currency);
        setTaxId(data.taxId ?? "");
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load business settings.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(false);
    setError("");

    try {
      const response = await fetch("/api/settings/business", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: businessName,
          phone,
          address,
          currency,
          taxId,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;

        throw new Error(payload?.message ?? "Unable to update business settings.");
      }

      setSaved(true);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to update business settings.",
      );
    }
  };

  return (
    <SettingsCard
      title="Business information"
      description="Details shown on records and exported reports."
    >
      <form onSubmit={handleSubmit}>
        <div className="space-y-3 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="business-name"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Business name
              </label>
              <Input
                id="business-name"
                value={businessName}
                disabled={loading}
                onChange={(event) => {
                  setBusinessName(event.target.value);
                  setSaved(false);
                }}
              />
            </div>

            <div>
              <label
                htmlFor="business-phone"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Phone number
              </label>
              <Input
                id="business-phone"
                value={phone}
                disabled={loading}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setSaved(false);
                }}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="business-address"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Address
            </label>
            <textarea
              id="business-address"
              rows={3}
              value={address}
              disabled={loading}
              onChange={(event) => {
                setAddress(event.target.value);
                setSaved(false);
              }}
              className={textareaClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Currency
              </label>
              <Select
                items={currencyOptions}
                value={currency}
                onValueChange={(value) => {
                  if (value) {
                    setCurrency(value);
                    setSaved(false);
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {currencyOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label
                htmlFor="business-tax"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Tax ID
              </label>
              <Input
                id="business-tax"
                value={taxId}
                disabled={loading}
                onChange={(event) => {
                  setTaxId(event.target.value);
                  setSaved(false);
                }}
              />
            </div>
          </div>

          {error && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400">{error}</p>
          )}
        </div>

        <SaveBar saved={saved} savedMessage="Business settings updated" />
      </form>
    </SettingsCard>
  );
};

export default BusinessForm;
