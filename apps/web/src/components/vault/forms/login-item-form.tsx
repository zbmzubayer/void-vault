"use client";

import { useEffect } from "react";
import { type Control, Controller, useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { IconDice } from "@tabler/icons-react";

import { cn } from "@/lib/cn";
import { formatTotpCode, type ParsedTotp, parseTotpSecret } from "@/lib/totp/totp";
import { useTotpCode } from "@/lib/totp/use-totp-code";
import type { LoginPayload } from "@/types/vault.types";
import { type LoginItemDto, loginItemSchema } from "@/validations/vault.dto";

import { GeneratorDialog } from "@/components/generator/generator-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Textarea } from "@/components/ui/textarea";

interface LoginItemFormProps {
  defaultValues?: LoginItemDto;
  isSubmitting?: boolean;
  onSubmit: (values: LoginItemDto) => void;
  onCancel: () => void;
  onDirtyChange?: (dirty: boolean) => void;
}

const INVALID_TOTP_MESSAGE = "Enter a base32 secret or an otpauth:// URI";

function TotpCodePreview({ parsed }: { parsed: ParsedTotp }) {
  const { code } = useTotpCode(parsed);

  if (!code) return null;

  return (
    <p className="text-muted-foreground text-sm">
      Code: <span className="font-medium font-mono text-foreground">{formatTotpCode(code)}</span>
    </p>
  );
}

// Watches `totpSecret` locally so keystrokes in this field re-render only this
// field (live parse error + code preview), not the whole form.
function TotpSecretField({ control }: { control: Control<LoginItemDto> }) {
  const totpSecretValue = useWatch({ control, name: "totpSecret" }) ?? "";

  let totpParsed: ParsedTotp | null = null;
  if (totpSecretValue.trim()) {
    try {
      totpParsed = parseTotpSecret(totpSecretValue);
    } catch {
      totpParsed = null;
    }
  }

  return (
    <Controller
      name="totpSecret"
      control={control}
      render={({
        field: { name, ...fieldProps },
        fieldState: { invalid, isTouched, isDirty, error },
      }) => {
        const isInvalidLive = totpSecretValue.trim().length > 0 && totpParsed === null;
        return (
          <Field name={name} invalid={invalid || isInvalidLive} touched={isTouched} dirty={isDirty}>
            <FieldLabel>Authenticator key (TOTP)</FieldLabel>

            <FieldError match={!!error}>{error?.message ?? INVALID_TOTP_MESSAGE}</FieldError>
            <PasswordInput
              autoComplete="off"
              placeholder="otpauth://… or base32 secret"
              {...fieldProps}
            />
            {totpParsed && <TotpCodePreview parsed={totpParsed} />}
          </Field>
        );
      }}
    />
  );
}

export function LoginItemForm({
  defaultValues,
  onSubmit,
  onCancel,
  onDirtyChange,
  isSubmitting,
}: LoginItemFormProps) {
  const form = useForm<LoginItemDto>({
    resolver: zodResolver(loginItemSchema),
    defaultValues: defaultValues ?? {
      title: "",
      email: "",
      username: "",
      password: "",
      totpSecret: "",
      url: "",
      notes: "",
    },
  });

  // Lift the dirty flag so the workspace can guard param transitions that
  // would unmount this form. Cleanup resets the flag on unmount/switch.
  const isDirty = form.formState.isDirty;
  useEffect(() => {
    onDirtyChange?.(isDirty);
    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Controller
        name="title"
        control={form.control}
        render={({
          field: { name, ...fieldProps },
          fieldState: { invalid, isTouched, isDirty, error },
        }) => (
          <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
            <FieldLabel>Title</FieldLabel>
            <FieldError match={!!error}>{error?.message}</FieldError>
            <Input placeholder="e.g. Google" autoFocus {...fieldProps} />
          </Field>
        )}
      />

      <Controller
        name="email"
        control={form.control}
        render={({
          field: { name, ...fieldProps },
          fieldState: { invalid, isTouched, isDirty, error },
        }) => (
          <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
            <FieldLabel>Email</FieldLabel>
            <FieldError match={!!error}>{error?.message}</FieldError>
            <Input type="email" placeholder="user@example.com" {...fieldProps} />
          </Field>
        )}
      />

      <Controller
        name="username"
        control={form.control}
        render={({
          field: { name, ...fieldProps },
          fieldState: { invalid, isTouched, isDirty, error },
        }) => (
          <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
            <FieldLabel>Username</FieldLabel>
            <FieldError match={!!error}>{error?.message}</FieldError>
            <Input placeholder="e.g. johndoe" {...fieldProps} />
          </Field>
        )}
      />

      <Controller
        name="password"
        control={form.control}
        render={({
          field: { name, ...fieldProps },
          fieldState: { invalid, isTouched, isDirty, error },
        }) => (
          <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
            <FieldLabel>Password</FieldLabel>
            <FieldError match={!!error}>{error?.message}</FieldError>
            <div className="flex w-full items-center gap-3">
              <PasswordInput placeholder="••••••••" {...fieldProps} />
              <GeneratorDialog
                triggerClassName={cn(
                  buttonVariants({ variant: "outline", size: "icon" }),
                  "top-1/2 right-9"
                )}
                onUse={(value) => form.setValue("password", value, { shouldDirty: true })}
              >
                <IconDice />
              </GeneratorDialog>
            </div>
          </Field>
        )}
      />

      <TotpSecretField control={form.control} />

      <Controller
        name="url"
        control={form.control}
        render={({
          field: { name, ...fieldProps },
          fieldState: { invalid, isTouched, isDirty, error },
        }) => (
          <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
            <FieldLabel>Website URL</FieldLabel>
            <FieldError match={!!error}>{error?.message}</FieldError>
            <Input placeholder="https://example.com" {...fieldProps} />
          </Field>
        )}
      />

      <Controller
        name="notes"
        control={form.control}
        render={({
          field: { name, ...fieldProps },
          fieldState: { invalid, isTouched, isDirty, error },
        }) => (
          <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
            <FieldLabel>Notes</FieldLabel>
            <FieldError match={!!error}>{error?.message}</FieldError>
            <Textarea placeholder="Additional notes..." rows={3} {...fieldProps} />
          </Field>
        )}
      />

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          Save
        </Button>
      </div>
    </form>
  );
}

export function loginPayloadToFormValues(payload: LoginPayload): LoginItemDto {
  return {
    title: "",
    email: payload.email ?? "",
    username: payload.username ?? "",
    password: payload.password ?? "",
    totpSecret: payload.totpSecret ?? "",
    url: payload.url ?? "",
    notes: payload.notes ?? "",
  };
}

export function loginFormValuesToPayload(values: LoginItemDto): LoginPayload {
  return {
    email: values.email || undefined,
    username: values.username || undefined,
    password: values.password || undefined,
    totpSecret: values.totpSecret || undefined,
    url: values.url || undefined,
    notes: values.notes || undefined,
  };
}
