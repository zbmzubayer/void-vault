import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Log in — Void Vault",
  description: "Log in to unlock your zero-knowledge vault.",
};

export default function LoginPage() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1.5 text-center sm:text-left">
        <p className="font-mono text-horizon text-xs uppercase tracking-widest">
          Welcome back to the void
        </p>
        <h1 className="font-semibold text-2xl tracking-tight">Unlock your vault</h1>
        <p className="text-muted-foreground text-sm">
          Your keys are derived locally — we never see your password.
        </p>
      </div>

      <AuthCard>
        <LoginForm />
      </AuthCard>

      <p className="text-center text-muted-foreground text-sm">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
