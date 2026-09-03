"use client";

import { Controller, useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { IconDice } from "@tabler/icons-react";

import { cn } from "@/lib/cn";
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
  onSubmit: (values: LoginItemDto) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function LoginItemForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting,
}: LoginItemFormProps) {
  const form = useForm<LoginItemDto>({
    resolver: zodResolver(loginItemSchema),
    defaultValues: defaultValues ?? {
      title: "",
      username: "",
      password: "",
      url: "",
      notes: "",
    },
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Controller
        name="title"
        control={form.control}
        render={({ field, fieldState: { invalid, error } }) => (
          <Field name="title" invalid={invalid}>
            <FieldLabel>Title</FieldLabel>
            {error && <FieldError>{error.message}</FieldError>}
            <Input {...field} placeholder="e.g. Google" autoFocus />
          </Field>
        )}
      />

      <Controller
        name="username"
        control={form.control}
        render={({ field, fieldState: { invalid, error } }) => (
          <Field name="username" invalid={invalid}>
            <FieldLabel>Username / Email</FieldLabel>
            {error && <FieldError>{error.message}</FieldError>}
            <Input {...field} placeholder="user@example.com" />
          </Field>
        )}
      />

      <Controller
        name="password"
        control={form.control}
        render={({ field, fieldState: { invalid, error } }) => (
          <Field name="password" invalid={invalid}>
            <FieldLabel>Password</FieldLabel>
            {error && <FieldError>{error.message}</FieldError>}
            <div className="relative">
              <PasswordInput {...field} placeholder="••••••••" className="pe-16" />
              <GeneratorDialog
                triggerClassName={cn(
                  buttonVariants({ variant: "ghost", size: "icon-xs" }),
                  "absolute top-1/2 right-9 -translate-y-1/2"
                )}
                onUse={(value) => form.setValue("password", value, { shouldDirty: true })}
              >
                <IconDice />
              </GeneratorDialog>
            </div>
          </Field>
        )}
      />

      <Controller
        name="url"
        control={form.control}
        render={({ field, fieldState: { invalid, error } }) => (
          <Field name="url" invalid={invalid}>
            <FieldLabel>Website URL</FieldLabel>
            {error && <FieldError>{error.message}</FieldError>}
            <Input {...field} placeholder="https://example.com" />
          </Field>
        )}
      />

      <Controller
        name="notes"
        control={form.control}
        render={({ field, fieldState: { invalid, error } }) => (
          <Field name="notes" invalid={invalid}>
            <FieldLabel>Notes</FieldLabel>
            {error && <FieldError>{error.message}</FieldError>}
            <Textarea {...field} placeholder="Additional notes..." rows={3} />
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
    username: payload.username,
    password: payload.password,
    url: payload.url ?? "",
    notes: payload.notes ?? "",
  };
}

export function loginFormValuesToPayload(values: LoginItemDto): LoginPayload {
  return {
    username: values.username,
    password: values.password,
    url: values.url || undefined,
    notes: values.notes || undefined,
  };
}
