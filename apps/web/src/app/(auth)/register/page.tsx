import type { Metadata } from "next";
import Link from "next/link";

import { IconLock } from "@tabler/icons-react";

import { RegisterForm } from "@/components/auth/register-form";
import { GradientText } from "@/components/motion/gradient-text";

export const metadata: Metadata = {
  title: "Create account — Void Vault",
  description: "Create your zero-knowledge vault. Your keys never leave your device.",
};

export default function RegisterPage() {
  return (
    <div className="flex w-full flex-col gap-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-heading font-semibold text-2xl tracking-tight">
          Create your <GradientText>vault</GradientText>
        </h1>
        <p className="text-muted-foreground text-sm">
          Set up your account and start securing your credentials.
        </p>
      </div>

      <RegisterForm />

      <p className="flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5 text-muted-foreground text-xs">
        <IconLock className="mt-0.5 size-3.5 shrink-0 text-primary" />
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
