import type { Metadata } from "next";
import { Inter_Tight, JetBrains_Mono, Space_Grotesk } from "next/font/google";

import { TanstackQueryProvider } from "@/providers/tanstack-query-provider";
import { VaultKeyProvider } from "@/providers/vault-key-provider";

import { ToastProvider } from "@/components/ui/toast";

import "./globals.css";

const interTight = Inter_Tight({
  variable: "--font-sans",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-heading",
  subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Void Vault — Zero-knowledge password manager",
  description:
    "Void Vault encrypts your secrets on your device before they ever reach our servers. Zero-knowledge password management with AES-256-GCM.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <TanstackQueryProvider>
          <VaultKeyProvider>
            <ToastProvider>{children}</ToastProvider>
          </VaultKeyProvider>
        </TanstackQueryProvider>
      </body>
    </html>
  );
}
