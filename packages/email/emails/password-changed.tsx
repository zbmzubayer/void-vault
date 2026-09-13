import { Heading, Link, Text } from "react-email";

import { BaseLayout } from "./_components/base-layout.js";
import { bodyTextStyle, headingStyle, linkStyle } from "./_components/theme.js";

export interface PasswordChangedProps {
  userName: string;
  changedAt: string;
  supportUrl?: string;
  appName?: string;
}

export default function PasswordChanged({
  userName,
  changedAt,
  supportUrl,
  appName = "Void Vault",
}: PasswordChangedProps) {
  return (
    <BaseLayout preview={`Your ${appName} password was changed`} appName={appName}>
      <Heading style={headingStyle}>Password changed</Heading>
      <Text style={bodyTextStyle}>Hi {userName},</Text>
      <Text style={bodyTextStyle}>
        The master password for your {appName} account was changed on {changedAt}. If this was you,
        no further action is needed.
      </Text>
      <Text style={bodyTextStyle}>
        If this wasn&apos;t you, contact support immediately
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

PasswordChanged.PreviewProps = {
  userName: "Ada",
  changedAt: "11 September 2026, 14:30 UTC",
  supportUrl: "https://vault.example.com/support",
} satisfies PasswordChangedProps;
