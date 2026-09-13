import type { ReactNode } from "react";
import { render, toPlainText } from "react-email";

import { TEMPLATES, type TemplateName, type TemplateProps } from "./templates.js";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export interface RenderEmailOptions {
  /** Overrides the template's default subject. */
  subject?: string;
}

export async function renderEmail<T extends TemplateName>(
  template: T,
  data: TemplateProps<T>,
  options?: RenderEmailOptions
): Promise<RenderedEmail> {
  const { component, defaultSubject } = TEMPLATES[template];
  const html = await render((component as (props: TemplateProps<T>) => ReactNode)(data));
  return {
    subject: options?.subject ?? defaultSubject,
    html,
    text: toPlainText(html),
  };
}
