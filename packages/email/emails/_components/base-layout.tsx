import type { CSSProperties, ReactNode } from "react";
import { Body, Container, Head, Hr, Html, Preview, Section, Text } from "react-email";

import { theme } from "./theme.js";

export interface BaseLayoutProps {
  preview: string;
  appName?: string;
  children: ReactNode;
}

export function BaseLayout({ preview, appName = "Void Vault", children }: BaseLayoutProps) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={header}>
            <Text style={brand}>{appName}</Text>
          </Section>
          {children}
          <Hr style={hr} />
          <Section style={footer}>
            <Text style={footerText}>
              © {new Date().getFullYear()} {appName} · Zero-knowledge password manager
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const body: CSSProperties = {
  backgroundColor: theme.colors.background,
  fontFamily: theme.fontFamily,
  padding: "24px 0",
};

const container: CSSProperties = {
  backgroundColor: theme.colors.card,
  border: `1px solid ${theme.colors.border}`,
  borderRadius: "8px",
  margin: "0 auto",
  maxWidth: "560px",
  padding: "32px",
};

const header: CSSProperties = {
  marginBottom: "16px",
};

const brand: CSSProperties = {
  color: theme.colors.brand,
  fontSize: "18px",
  fontWeight: "700",
  margin: "0",
};

const hr: CSSProperties = {
  borderColor: theme.colors.border,
  margin: "24px 0",
};

const footer: CSSProperties = {
  marginTop: "0",
};

const footerText: CSSProperties = {
  color: theme.colors.muted,
  fontSize: "12px",
  lineHeight: "18px",
  margin: "0",
};
