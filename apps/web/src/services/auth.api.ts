import { apiFetchClient } from "@/lib/api-client";
import type { AuthSessionResponseDto, AuthUserResponseDto } from "@/types/client";
import type { LoginDto, RegisterDto } from "@/validations/auth.dto";

export const registerService = async (data: Omit<RegisterDto, "confirmPassword">) => {
  return await apiFetchClient<AuthUserResponseDto>("/auth/register", {
    method: "POST",
    body: data,
    skipAuth: true,
  });
};

export const loginService = async (data: LoginDto) => {
  return await apiFetchClient<AuthSessionResponseDto>("/auth/login", {
    method: "POST",
    body: data,
    skipAuth: true,
  });
};
