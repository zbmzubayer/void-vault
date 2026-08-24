import { useRouter } from "next/navigation";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useVaultKey } from "@/providers/vault-key-provider";
import { getMeService, logoutService } from "@/services/auth.api";

export function useCurrentUser() {
  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: getMeService,
    retry: (failureCount, error) => {
      if (error instanceof Error && error.name === "ApiError") return false;
      return failureCount < 3;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogout() {
  const router = useRouter();
  const { lockVault } = useVaultKey();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutService,
    onSuccess: () => {
      lockVault();
      queryClient.removeQueries({ queryKey: ["auth"] });
      router.replace("/login");
    },
  });
}
