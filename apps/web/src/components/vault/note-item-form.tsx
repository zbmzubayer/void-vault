"use client";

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
  onSubmit: (values: NoteItemDto) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function NoteItemForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting,
}: NoteItemFormProps) {
  const form = useForm<NoteItemDto>({
    resolver: zodResolver(noteItemSchema),
    defaultValues: defaultValues ?? {
      title: "",
      text: "",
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
            <Input {...field} placeholder="e.g. Wi-Fi password" autoFocus />
          </Field>
        )}
      />

      <Controller
        name="text"
        control={form.control}
        render={({ field, fieldState: { invalid, error } }) => (
          <Field name="text" invalid={invalid}>
            <FieldLabel>Note</FieldLabel>
            {error && <FieldError>{error.message}</FieldError>}
            <Textarea {...field} placeholder="Write your note here..." rows={6} />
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
    text: payload.text,
  };
}

export function noteFormValuesToPayload(values: NoteItemDto): NotePayload {
  return {
    text: values.text,
  };
}
