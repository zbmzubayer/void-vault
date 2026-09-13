import type { CSSProperties } from "react";

export const theme = {
  fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif",
  colors: {
    background: "#f4f5f7",
    card: "#ffffff",
    border: "#e5e7eb",
    ink: "#111827",
    body: "#374151",
    muted: "#6b7280",
    brand: "#111827",
    accent: "#2563eb",
    onBrand: "#ffffff",
  },
} as const;

export const headingStyle: CSSProperties = {
  color: theme.colors.ink,
  fontSize: "22px",
  fontWeight: "700",
  lineHeight: "30px",
  margin: "0 0 16px",
};

export const bodyTextStyle: CSSProperties = {
  color: theme.colors.body,
  fontSize: "14px",
  lineHeight: "22px",
  margin: "0 0 12px",
};

export const mutedTextStyle: CSSProperties = {
  color: theme.colors.muted,
  fontSize: "13px",
  lineHeight: "20px",
  margin: "12px 0 0",
};

export const linkStyle: CSSProperties = {
  color: theme.colors.accent,
  fontSize: "14px",
};
