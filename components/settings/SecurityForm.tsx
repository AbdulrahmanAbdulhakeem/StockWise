"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  SaveBar,
  SettingsCard,
  Toggle,
} from "@/components/settings/SettingsUI";

const SecurityForm = () => {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [twoFactor, setTwoFactor] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (next.length < 8) {
      setError("New password must be at least 8 characters.");
      setSaved(false);
      return;
    }

    if (next !== confirm) {
      setError("New password and confirmation do not match.");
      setSaved(false);
      return;
    }

    setError("");
    setSaved(true);
    setCurrent("");
    setNext("");
    setConfirm("");
  };

  return (
    <SettingsCard
      title="Security"
      description="Manage your password and account protection."
    >
      <form onSubmit={handleSubmit}>
        <div className="space-y-3 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="security-current"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Current password
              </label>
              <Input
                id="security-current"
                type="password"
                autoComplete="current-password"
                value={current}
                onChange={(event) => {
                  setCurrent(event.target.value);
                  setSaved(false);
                  setError("");
                }}
              />
            </div>

            <div>
              <label
                htmlFor="security-new"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                New password
              </label>
              <Input
                id="security-new"
                type="password"
                autoComplete="new-password"
                value={next}
                onChange={(event) => {
                  setNext(event.target.value);
                  setSaved(false);
                  setError("");
                }}
              />
            </div>

            <div>
              <label
                htmlFor="security-confirm"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Confirm password
              </label>
              <Input
                id="security-confirm"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => {
                  setConfirm(event.target.value);
                  setSaved(false);
                  setError("");
                }}
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-[11px] font-medium text-rose-600 ring-1 ring-inset ring-rose-500/15 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="border-t border-border/60 pt-1">
            <Toggle
              label="Two-factor authentication"
              description="Require a one-time code when signing in."
              checked={twoFactor}
              onChange={(nextValue) => {
                setTwoFactor(nextValue);
                setSaved(false);
              }}
            />
          </div>
        </div>

        <SaveBar saved={saved} label="Update password" savedMessage="Password updated locally" />
      </form>
    </SettingsCard>
  );
};

export default SecurityForm;
