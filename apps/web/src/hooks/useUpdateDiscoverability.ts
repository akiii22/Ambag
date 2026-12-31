import { useMutation, useQueryClient } from "@tanstack/react-query";
import { userService } from "../services/user.service";
import type { UserDiscoverability } from "../services/user.service";
import { useAuth } from "../context/useAuth";

export function useUpdateDiscoverability() {
  const queryClient = useQueryClient();
  const { accessToken } = useAuth();

  return useMutation({
    mutationFn: async (discoverability: UserDiscoverability) => {
      if (!accessToken) {
        throw new Error("You must be logged in.");
      }

      return userService.updateDiscoverability(
        accessToken,
        discoverability,
      );
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["current-user", "discoverability"],
      });
    },
  });
}