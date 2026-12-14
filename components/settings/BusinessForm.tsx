"use client";

import { useState } from "react";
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

const BusinessForm = () => {
  const [businessName, setBusinessName] = useState("Stockwise Retail Ltd");
  const [phone, setPhone] = useState("+234 802 555 0100");
  const [address, setAddress] = useState(
    "12 Adeola Odeku Street, Victoria Island, Lagos, Nigeria",
  );
  const [currency, setCurrency] = useState("NGN");
  const [taxId, setTaxId] = useState("NG-2291-4473");
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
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
                onChange={(event) => {
                  setTaxId(event.target.value);
                  setSaved(false);
                }}
              />
            </div>
          </div>
        </div>

        <SaveBar saved={saved} />
      </form>
    </SettingsCard>
  );
};

export default BusinessForm;
