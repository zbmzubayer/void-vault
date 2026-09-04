"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import type { CardPayload } from "@/types/vault.types";
import { type CardItemDto, cardItemSchema } from "@/validations/vault.dto";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Textarea } from "@/components/ui/textarea";

interface CardItemFormProps {
  defaultValues?: CardItemDto;
  isSubmitting?: boolean;
  onSubmit: (values: CardItemDto) => void;
  onCancel: () => void;
  onDirtyChange?: (dirty: boolean) => void;
}

export function CardItemForm({
  defaultValues,
  onSubmit,
  onCancel,
  onDirtyChange,
  isSubmitting,
}: CardItemFormProps) {
  const form = useForm<CardItemDto>({
    resolver: zodResolver(cardItemSchema),
    defaultValues: defaultValues ?? {
      title: "",
      name: "",
      number: "",
      expiry: "",
      code: "",
      pin: "",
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
            <Input placeholder="e.g. Visa debit" autoFocus {...fieldProps} />
          </Field>
        )}
      />

      <Controller
        name="name"
        control={form.control}
        render={({
          field: { name, ...fieldProps },
          fieldState: { invalid, isTouched, isDirty, error },
        }) => (
          <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
            <FieldLabel>Name on card</FieldLabel>
            <FieldError match={!!error}>{error?.message}</FieldError>
            <Input placeholder="e.g. John Doe" {...fieldProps} />
          </Field>
        )}
      />

      <Controller
        name="number"
        control={form.control}
        render={({
          field: { name, ...fieldProps },
          fieldState: { invalid, isTouched, isDirty, error },
        }) => (
          <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
            <FieldLabel>Card number</FieldLabel>
            <FieldError match={!!error}>{error?.message}</FieldError>
            <Input placeholder="1234 5678 9012 3456" autoComplete="off" {...fieldProps} />
          </Field>
        )}
      />

      <div className="flex flex-col gap-4 sm:flex-row">
        <Controller
          name="expiry"
          control={form.control}
          render={({
            field: { name, ...fieldProps },
            fieldState: { invalid, isTouched, isDirty, error },
          }) => (
            <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
              <FieldLabel>Expiration date</FieldLabel>
              <FieldError match={!!error}>{error?.message}</FieldError>
              <Input placeholder="MM/YY" autoComplete="off" {...fieldProps} />
            </Field>
          )}
        />

        <Controller
          name="code"
          control={form.control}
          render={({
            field: { name, ...fieldProps },
            fieldState: { invalid, isTouched, isDirty, error },
          }) => (
            <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
              <FieldLabel>Security code</FieldLabel>
              <FieldError match={!!error}>{error?.message}</FieldError>
              <Input placeholder="CVV" autoComplete="off" {...fieldProps} />
            </Field>
          )}
        />

        <Controller
          name="pin"
          control={form.control}
          render={({
            field: { name, ...fieldProps },
            fieldState: { invalid, isTouched, isDirty, error },
          }) => (
            <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
              <FieldLabel>PIN</FieldLabel>
              <FieldError match={!!error}>{error?.message}</FieldError>
              <PasswordInput placeholder="••••" autoComplete="off" {...fieldProps} />
            </Field>
          )}
        />
      </div>

      <Controller
        name="notes"
        control={form.control}
        render={({
          field: { name, ...fieldProps },
          fieldState: { invalid, isTouched, isDirty, error },
        }) => (
          <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
            <FieldLabel>Note</FieldLabel>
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

export function cardPayloadToFormValues(payload: CardPayload): CardItemDto {
  return {
    title: "",
    name: payload.name ?? "",
    number: payload.number ?? "",
    expiry: payload.expiry ?? "",
    code: payload.code ?? "",
    pin: payload.pin ?? "",
    notes: payload.notes ?? "",
  };
}

export function cardFormValuesToPayload(values: CardItemDto): CardPayload {
  return {
    name: values.name || undefined,
    number: values.number || undefined,
    expiry: values.expiry || undefined,
    code: values.code || undefined,
    pin: values.pin || undefined,
    notes: values.notes || undefined,
  };
}
