"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { IconAlertCircle } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";

import { loginService } from "@/services/auth.api";
import { type LoginDto, loginSchema } from "@/validations/auth.dto";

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

export function LoginForm() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const form = useForm<LoginDto>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const { mutateAsync, error } = useMutation({
    mutationFn: loginService,
    onSuccess: () => {
      router.replace("/vault");
    },
  });

  async function onSubmit(data: LoginDto) {
    await mutateAsync(data);
  }

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.15, ease: [0.21, 0.47, 0.32, 0.98] }}
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
        {error && (
          <Alert variant="error">
            <AlertIndicator>
              <IconAlertCircle />
            </AlertIndicator>
            <AlertContent>
              <AlertTitle>Login Failed</AlertTitle>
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
          Login
        </Button>
      </form>
    </motion.div>
  );
}
