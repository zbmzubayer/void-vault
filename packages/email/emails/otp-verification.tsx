import type { CSSProperties } from "react";
import { Heading, Section, Text } from "react-email";

import { BaseLayout } from "./_components/base-layout.js";
import { bodyTextStyle, headingStyle, mutedTextStyle, theme } from "./_components/theme.js";

export interface OtpVerificationProps {
  userName: string;
  code: string;
  expiresIn: string;
  appName?: string;
}

export default function OtpVerification({
  userName,
  code,
  expiresIn,
  appName = "Void Vault",
}: OtpVerificationProps) {
  return (
    <BaseLayout preview={`Your ${appName} verification code`} appName={appName}>
      <Heading style={headingStyle}>Your verification code</Heading>
      <Text style={bodyTextStyle}>Hi {userName},</Text>
      <Text style={bodyTextStyle}>Use the code below to continue. It expires in {expiresIn}:</Text>
      <Section style={codeWrapper}>
        <Text style={codeBox}>{code}</Text>
      </Section>
      <Text style={mutedTextStyle}>
        Never share this code with anyone — {appName} will never ask for it.
      </Text>
      <Text style={mutedTextStyle}>
        If you didn&apos;t request this code, you can safely ignore this email.
      </Text>
    </BaseLayout>
  );
}

OtpVerification.PreviewProps = {
  userName: "Ada",
  code: "482 916",
  expiresIn: "10 minutes",
} satisfies OtpVerificationProps;

const codeWrapper: CSSProperties = {
  margin: "20px 0",
};

const codeBox: CSSProperties = {
  backgroundColor: theme.colors.background,
  border: `1px solid ${theme.colors.border}`,
  borderRadius: "8px",
  color: theme.colors.ink,
  fontSize: "28px",
  fontWeight: "700",
  letterSpacing: "8px",
  margin: "0",
  padding: "16px",
  textAlign: "center",
};
