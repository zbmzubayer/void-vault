import type { ComponentProps, ReactNode } from "react";

import VerificationEmail from "../emails/email-verification.js";
import LoginAlert from "../emails/login-alert.js";
import OtpVerification from "../emails/otp-verification.js";
import PasswordChanged from "../emails/password-changed.js";

interface TemplateDefinition {
  component: (props: never) => ReactNode;
  defaultSubject: string;
}

export const TEMPLATES = {
  VerificationEmail: { component: VerificationEmail, defaultSubject: "Verify your email" },
  LoginAlert: { component: LoginAlert, defaultSubject: "Login alert" },
  OtpVerification: { component: OtpVerification, defaultSubject: "OTP verification" },
  PasswordChanged: { component: PasswordChanged, defaultSubject: "Password changed" },
} satisfies Record<string, TemplateDefinition>;

export type TemplateName = keyof typeof TEMPLATES;

export const TEMPLATE_NAMES = Object.keys(TEMPLATES) as TemplateName[];

export type TemplateProps<T extends TemplateName> = ComponentProps<
  (typeof TEMPLATES)[T]["component"]
>;
