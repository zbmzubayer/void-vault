import type { CSSProperties } from "react";
import { Heading, Link, Text } from "react-email";

import { BaseLayout } from "./_components/base-layout.js";
import { bodyTextStyle, headingStyle, linkStyle, theme } from "./_components/theme.js";

export interface LoginAlertProps {
  userName: string;
  deviceLabel: string;
  ipAddress: string;
  occurredAt: string;
  supportUrl?: string;
  appName?: string;
}

export default function LoginAlert({
  userName,
  deviceLabel,
  ipAddress,
  occurredAt,
  supportUrl,
  appName = "Void Vault",
}: LoginAlertProps) {
  return (
    <BaseLayout preview={`New sign-in to your ${appName} account`} appName={appName}>
      <Heading style={headingStyle}>New sign-in</Heading>
      <Text style={bodyTextStyle}>Hi {userName},</Text>
      <Text style={bodyTextStyle}>A new sign-in to your {appName} account was detected:</Text>
      <Text style={detail}>Device: {deviceLabel}</Text>
      <Text style={detail}>IP address: {ipAddress}</Text>
      <Text style={detail}>Time: {occurredAt}</Text>
      <Text style={bodyTextStyle}>
        If this was you, no further action is needed. If you don&apos;t recognize this activity,
        contact support immediately
        {supportUrl ? (
          <>
            {" "}
            <Link style={linkStyle} href={supportUrl}>
              here
            </Link>
          </>
        ) : (
          ""
        )}
        .
      </Text>
    </BaseLayout>
  );
}

LoginAlert.PreviewProps = {
  userName: "Ada",
  deviceLabel: "Chrome on macOS",
  ipAddress: "203.0.113.42",
  occurredAt: "11 September 2026, 14:30 UTC",
  supportUrl: "https://vault.example.com/support",
} satisfies LoginAlertProps;

const detail: CSSProperties = {
  color: theme.colors.body,
  fontSize: "14px",
  lineHeight: "22px",
  margin: "0 0 4px",
};
