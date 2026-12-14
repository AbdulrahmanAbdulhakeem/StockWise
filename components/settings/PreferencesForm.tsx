"use client";

import { useState } from "react";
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
  Toggle,
} from "@/components/settings/SettingsUI";

const dateFormatOptions = [
  { label: "MM/DD/YYYY", value: "MM/DD/YYYY" },
  { label: "DD/MM/YYYY", value: "DD/MM/YYYY" },
  { label: "YYYY-MM-DD", value: "YYYY-MM-DD" },
];

const timezoneOptions = [
  { label: "Africa/Lagos (GMT+1)", value: "Africa/Lagos" },
  { label: "Europe/London (GMT+0)", value: "Europe/London" },
  { label: "America/New_York (GMT-5)", value: "America/New_York" },
  { label: "UTC", value: "UTC" },
];

const weekStartOptions = [
  { label: "Sunday", value: "Sunday" },
  { label: "Monday", value: "Monday" },
];

const PreferencesForm = () => {
  const [dateFormat, setDateFormat] = useState("MM/DD/YYYY");
  const [timezone, setTimezone] = useState("Africa/Lagos");
  const [weekStart, setWeekStart] = useState("Monday");
  const [compact, setCompact] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
  };

  return (
    <SettingsCard
      title="Preferences"
      description="Control how dates and data are displayed."
    >
      <form onSubmit={handleSubmit}>
        <div className="space-y-3 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Date format
              </label>
              <Select
                items={dateFormatOptions}
                value={dateFormat}
                onValueChange={(value) => {
                  if (value) {
                    setDateFormat(value);
                    setSaved(false);
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {dateFormatOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Timezone
              </label>
              <Select
                items={timezoneOptions}
                value={timezone}
                onValueChange={(value) => {
                  if (value) {
                    setTimezone(value);
                    setSaved(false);
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {timezoneOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Week starts on
              </label>
              <Select
                items={weekStartOptions}
                value={weekStart}
                onValueChange={(value) => {
                  if (value) {
                    setWeekStart(value);
                    setSaved(false);
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {weekStartOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="divide-y divide-border/60 border-t border-border/60 pt-1">
            <Toggle
              label="Compact table density"
              description="Show more rows on every screen."
              checked={compact}
              onChange={(next) => {
                setCompact(next);
                setSaved(false);
              }}
            />
            <Toggle
              label="Reduce motion"
              description="Limit entrance and hover animations."
              checked={reduceMotion}
              onChange={(next) => {
                setReduceMotion(next);
                setSaved(false);
              }}
            />
          </div>
        </div>

        <SaveBar saved={saved} />
      </form>
    </SettingsCard>
  );
};

export default PreferencesForm;
