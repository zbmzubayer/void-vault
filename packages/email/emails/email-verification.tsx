import type { CSSProperties } from "react";
import { Button, Heading, Link, Section, Text } from "react-email";

import { BaseLayout } from "./_components/base-layout.js";
import {
  bodyTextStyle,
  headingStyle,
  linkStyle,
  mutedTextStyle,
  theme,
} from "./_components/theme.js";

export interface VerificationEmailProps {
  userName: string;
  verificationLink: string;
  expiresIn: string;
  appName?: string;
}

export default function VerificationEmail({
  userName,
  verificationLink,
  expiresIn,
  appName = "Void Vault",
}: VerificationEmailProps) {
  return (
    <BaseLayout preview={`Verify your ${appName} email`} appName={appName}>
      <Heading style={headingStyle}>Verify your email</Heading>
      <Text style={bodyTextStyle}>Hi {userName},</Text>
      <Text style={bodyTextStyle}>
        Thanks for creating your {appName} account. Please confirm this email address within{" "}
        {expiresIn}:
      </Text>
      <Section style={buttonWrapper}>
        <Button style={button} href={verificationLink}>
          Verify email
        </Button>
      </Section>
      <Text style={mutedTextStyle}>Or paste this link into your browser:</Text>
      <Link style={link} href={verificationLink}>
        {verificationLink}
      </Link>
      <Text style={mutedTextStyle}>
        If you didn&apos;t create an account, you can safely ignore this email.
      </Text>
    </BaseLayout>
  );
}

VerificationEmail.PreviewProps = {
  userName: "Ada",
  verificationLink: "https://vault.example.com/verify?token=preview-token",
  expiresIn: "24 hours",
} satisfies VerificationEmailProps;

const buttonWrapper: CSSProperties = {
  margin: "20px 0",
};

const button: CSSProperties = {
  backgroundColor: theme.colors.brand,
  borderRadius: "6px",
  color: theme.colors.onBrand,
  fontSize: "14px",
  fontWeight: "600",
  padding: "12px 24px",
  textDecoration: "none",
};

const link: CSSProperties = {
  ...linkStyle,
  fontSize: "13px",
  wordBreak: "break-all",
};
