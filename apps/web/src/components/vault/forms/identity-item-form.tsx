"use client";

import { useEffect } from "react";
import { type Control, Controller, type Path, useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import type { IdentityPayload } from "@/types/vault.types";
import { type IdentityItemDto, identityItemSchema } from "@/validations/vault.dto";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface IdentityItemFormProps {
  defaultValues?: IdentityItemDto;
  isSubmitting?: boolean;
  onSubmit: (values: IdentityItemDto) => void;
  onCancel: () => void;
  onDirtyChange?: (dirty: boolean) => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-medium text-muted-foreground text-sm">{title}</h3>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}

interface IdentityFieldProps {
  control: Control<IdentityItemDto>;
  name: Path<IdentityItemDto>;
  label: string;
  placeholder?: string;
  type?: string;
  autoFocus?: boolean;
}

function IdentityField({ control, name, label, placeholder, type, autoFocus }: IdentityFieldProps) {
  return (
    <Controller
      name={name}
      control={control}
      render={({
        field: { name: fieldName, ...fieldProps },
        fieldState: { invalid, isTouched, isDirty, error },
      }) => (
        <Field name={fieldName} invalid={invalid} touched={isTouched} dirty={isDirty}>
          <FieldLabel>{label}</FieldLabel>
          <FieldError match={!!error}>{error?.message}</FieldError>
          <Input placeholder={placeholder} type={type} autoFocus={autoFocus} {...fieldProps} />
        </Field>
      )}
    />
  );
}

export function IdentityItemForm({
  defaultValues,
  onSubmit,
  onCancel,
  onDirtyChange,
  isSubmitting,
}: IdentityItemFormProps) {
  const form = useForm<IdentityItemDto>({
    resolver: zodResolver(identityItemSchema),
    defaultValues: defaultValues ?? {
      title: "",
      fullName: "",
      email: "",
      phone: "",
      company: "",
      address1: "",
      address2: "",
      address3: "",
      street: "",
      zip: "",
      city: "",
      state: "",
      country: "",
      ssn: "",
      passportNumber: "",
      licenseNumber: "",
      x: "",
      linkedin: "",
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

  const { control } = form;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <Controller
        name="title"
        control={control}
        render={({
          field: { name, ...fieldProps },
          fieldState: { invalid, isTouched, isDirty, error },
        }) => (
          <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
            <FieldLabel>Title</FieldLabel>
            <FieldError match={!!error}>{error?.message}</FieldError>
            <Input placeholder="e.g. Personal" autoFocus {...fieldProps} />
          </Field>
        )}
      />

      <Section title="Personal details">
        <IdentityField control={control} name="fullName" label="Full name" placeholder="John Doe" />
        <IdentityField
          control={control}
          name="email"
          label="Email"
          placeholder="user@example.com"
          type="email"
        />
        <IdentityField control={control} name="phone" label="Phone" placeholder="+1 555 000 0000" />
        <IdentityField control={control} name="company" label="Company" placeholder="Acme Inc." />
      </Section>

      <Section title="Address">
        <IdentityField
          control={control}
          name="address1"
          label="Address 1"
          placeholder="Street address or P.O. box"
        />
        <IdentityField
          control={control}
          name="address2"
          label="Address 2"
          placeholder="Apt, suite, unit, building"
        />
        <IdentityField
          control={control}
          name="address3"
          label="Address 3"
          placeholder="Floor, c/o, etc."
        />
        <IdentityField control={control} name="street" label="Street" />
        <div className="flex flex-col gap-4 sm:flex-row">
          <IdentityField
            control={control}
            name="zip"
            label="Zip or postal code"
            placeholder="90210"
          />
          <IdentityField
            control={control}
            name="city"
            label="City / Town"
            placeholder="Los Angeles"
          />
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <IdentityField control={control} name="state" label="State / Province" placeholder="CA" />
          <IdentityField
            control={control}
            name="country"
            label="Country / Region"
            placeholder="United States"
          />
        </div>
      </Section>

      <Section title="Identification">
        <IdentityField
          control={control}
          name="ssn"
          label="Social security number"
          placeholder="123-45-6789"
        />
        <IdentityField control={control} name="passportNumber" label="Passport number" />
        <IdentityField control={control} name="licenseNumber" label="License number" />
      </Section>

      <Section title="Social">
        <IdentityField control={control} name="x" label="X" placeholder="@username" />
        <IdentityField
          control={control}
          name="linkedin"
          label="LinkedIn"
          placeholder="linkedin.com/in/username"
        />
      </Section>

      <Section title="Additional options">
        <Controller
          name="notes"
          control={control}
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
      </Section>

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

export function identityPayloadToFormValues(payload: IdentityPayload): IdentityItemDto {
  return {
    title: "",
    fullName: payload.fullName ?? "",
    email: payload.email ?? "",
    phone: payload.phone ?? "",
    company: payload.company ?? "",
    address1: payload.address1 ?? "",
    address2: payload.address2 ?? "",
    address3: payload.address3 ?? "",
    street: payload.street ?? "",
    zip: payload.zip ?? "",
    city: payload.city ?? "",
    state: payload.state ?? "",
    country: payload.country ?? "",
    ssn: payload.ssn ?? "",
    passportNumber: payload.passportNumber ?? "",
    licenseNumber: payload.licenseNumber ?? "",
    x: payload.x ?? "",
    linkedin: payload.linkedin ?? "",
    notes: payload.notes ?? "",
  };
}

export function identityFormValuesToPayload(values: IdentityItemDto): IdentityPayload {
  return {
    fullName: values.fullName || undefined,
    email: values.email || undefined,
    phone: values.phone || undefined,
    company: values.company || undefined,
    address1: values.address1 || undefined,
    address2: values.address2 || undefined,
    address3: values.address3 || undefined,
    street: values.street || undefined,
    zip: values.zip || undefined,
    city: values.city || undefined,
    state: values.state || undefined,
    country: values.country || undefined,
    ssn: values.ssn || undefined,
    passportNumber: values.passportNumber || undefined,
    licenseNumber: values.licenseNumber || undefined,
    x: values.x || undefined,
    linkedin: values.linkedin || undefined,
    notes: values.notes || undefined,
  };
}
