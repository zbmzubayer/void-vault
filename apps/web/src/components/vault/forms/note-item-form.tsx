"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import type { NotePayload } from "@/types/vault.types";
import { type NoteItemDto, noteItemSchema } from "@/validations/vault.dto";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface NoteItemFormProps {
  defaultValues?: NoteItemDto;
  isSubmitting?: boolean;
  onSubmit: (values: NoteItemDto) => void;
  onCancel: () => void;
  onDirtyChange?: (dirty: boolean) => void;
}

export function NoteItemForm({
  defaultValues,
  onSubmit,
  onCancel,
  onDirtyChange,
  isSubmitting,
}: NoteItemFormProps) {
  const form = useForm<NoteItemDto>({
    resolver: zodResolver(noteItemSchema),
    defaultValues: defaultValues ?? {
      title: "",
      text: "",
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
            <Input placeholder="e.g. Wi-Fi password" autoFocus {...fieldProps} />
          </Field>
        )}
      />

      <Controller
        name="text"
        control={form.control}
        render={({
          field: { name, ...fieldProps },
          fieldState: { invalid, isTouched, isDirty, error },
        }) => (
          <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
            <FieldLabel>Note</FieldLabel>
            <FieldError match={!!error}>{error?.message}</FieldError>
            <Textarea placeholder="Write your note here..." rows={6} {...fieldProps} />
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

export function notePayloadToFormValues(payload: NotePayload): NoteItemDto {
  return {
    title: "",
    text: payload.text ?? "",
  };
}

export function noteFormValuesToPayload(values: NoteItemDto): NotePayload {
  return {
    text: values.text || undefined,
  };
}
