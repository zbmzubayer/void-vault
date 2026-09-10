"use client";

import { motion, useReducedMotion } from "motion/react";
import { Controller, useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { IconAlertCircle, IconCircleCheckFilled } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";

import { registerService } from "@/services/auth.api";
import { type RegisterDto, registerSchema } from "@/validations/auth.dto";

import {
  Alert,
  AlertContent,
  AlertDescription,
  AlertIndicator,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";

export function RegisterForm() {
  const reduceMotion = useReducedMotion();
  const form = useForm<RegisterDto>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const { mutateAsync, error, isSuccess } = useMutation({
    mutationFn: registerService,
  });

  async function onSubmit(data: RegisterDto) {
    const { confirmPassword: _, ...payload } = data;
    await mutateAsync(payload);
  }

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.15, ease: [0.21, 0.47, 0.32, 0.98] }}
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Controller
          name="name"
          control={form.control}
          render={({
            field: { name, ...fieldProps },
            fieldState: { invalid, isTouched, isDirty, error },
          }) => (
            <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
              <div className="flex w-full items-center justify-between">
                <FieldLabel>Name</FieldLabel>
                <FieldError match={!!error} className="flex items-center gap-1">
                  <IconAlertCircle className="size-3.5" />
                  {error?.message}
                </FieldError>
              </div>
              <Input placeholder="Enter your name" {...fieldProps} />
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
              <div className="flex w-full items-center justify-between">
                <FieldLabel>Email</FieldLabel>
                <FieldError match={!!error} className="flex items-center gap-1">
                  <IconAlertCircle className="size-3.5" />
                  {error?.message}
                </FieldError>
              </div>
              <Input placeholder="Enter your email" {...fieldProps} />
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
              <div className="flex w-full items-center justify-between">
                <FieldLabel>Master Password</FieldLabel>
                <FieldError match={!!error} className="flex items-center gap-1">
                  <IconAlertCircle className="size-3.5" />
                  {error?.message}
                </FieldError>
              </div>
              <PasswordInput placeholder="Enter your master password" {...fieldProps} />
            </Field>
          )}
        />
        <Controller
          name="confirmPassword"
          control={form.control}
          render={({
            field: { name, ...fieldProps },
            fieldState: { invalid, isTouched, isDirty, error },
          }) => (
            <Field name={name} invalid={invalid} touched={isTouched} dirty={isDirty}>
              <div className="flex w-full items-center justify-between">
                <FieldLabel>Confirm Master Password</FieldLabel>
                <FieldError match={!!error} className="flex items-center gap-1">
                  <IconAlertCircle className="size-3.5" />
                  {error?.message}
                </FieldError>
              </div>
              <PasswordInput placeholder="Confirm your master password" {...fieldProps} />
            </Field>
          )}
        />
        {isSuccess && (
          <Alert variant="success">
            <AlertIndicator>
              <IconCircleCheckFilled />
            </AlertIndicator>
            <AlertContent>
              <AlertTitle>Registration Successful</AlertTitle>
              <AlertDescription>Please check your email to verify your account.</AlertDescription>
            </AlertContent>
          </Alert>
        )}
        {error && (
          <Alert variant="error">
            <AlertIndicator>
              <IconAlertCircle />
            </AlertIndicator>
            <AlertContent>
              <AlertTitle>Registration Failed</AlertTitle>
              <AlertDescription>{error.message}</AlertDescription>
            </AlertContent>
          </Alert>
        )}
        <Button
          type="submit"
          disabled={form.formState.isSubmitting}
          focusableWhenDisabled
          className="w-full"
        >
          {form.formState.isSubmitting && <Spinner />}
          Register
        </Button>
      </form>
    </motion.div>
  );
}
