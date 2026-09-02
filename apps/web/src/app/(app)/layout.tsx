import { ThemeProvider } from "@/providers/theme-provider";

import { AppShell } from "@/components/vault/app-shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AppShell>{children}</AppShell>
    </ThemeProvider>
  );
}
