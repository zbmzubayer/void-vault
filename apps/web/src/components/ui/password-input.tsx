"use client";

import { useState } from "react";

import { IconEye, IconEyeOff } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { Button } from "@/components/ui/button";
import { Input, type InputProps } from "@/components/ui/input";

type PasswordInputProps = Omit<InputProps, "type">;

function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div data-slot="password-input" className="relative w-full">
      <Input
        type={visible ? "text" : "password"}
        autoComplete={props.autoComplete ?? "current-password"}
        className={cn("pe-8", className)}
        {...props}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        onClick={() => setVisible((previous) => !previous)}
        className="absolute top-1/2 right-1 -translate-y-1/2"
      >
        {visible ? <IconEyeOff /> : <IconEye />}
      </Button>
    </div>
  );
}

export { PasswordInput, type PasswordInputProps };
