import type { Metadata } from "next";
import Link from "next/link";

import { IconLock } from "@tabler/icons-react";

import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create account — Void Vault",
  description: "Create your zero-knowledge vault. Your keys never leave your device.",
};

const steps = ["Account", "Master password", "Vault created"];

export default function RegisterPage() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1.5 text-center sm:text-left">
        <p className="font-mono text-horizon text-xs uppercase tracking-widest">
          Enter the void in 1 minute
        </p>
        <h1 className="font-semibold text-2xl tracking-tight">Create your vault</h1>
        <p className="text-muted-foreground text-sm">
          Set up your account and start securing your credentials.
        </p>
      </div>

      <ol aria-hidden className="flex items-center gap-2">
        {steps.map((step, index) => (
          <li key={step} className="flex flex-1 items-center gap-2">
            <span
              className={
                index === 0
                  ? "h-1 flex-1 rounded-full bg-horizon"
                  : "h-1 flex-1 rounded-full bg-border"
              }
            />
          </li>
        ))}
      </ol>

      <AuthCard>
        <RegisterForm />
      </AuthCard>

      <p className="flex items-start gap-2 rounded-xl border border-horizon/25 bg-horizon/8 px-3 py-2.5 text-muted-foreground text-xs">
        <IconLock className="mt-0.5 size-3.5 shrink-0 text-horizon" />
        Choose a strong master password — it&apos;s the only key to your data and can&apos;t be
        recovered by us.
      </p>

      <p className="text-center text-muted-foreground text-sm">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
