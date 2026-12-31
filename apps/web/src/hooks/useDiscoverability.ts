
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/useAuth";
import { userService } from "../services/user.service";

export function useDiscoverability() {
  const { accessToken } = useAuth();

  return useQuery({
    queryKey: ["current-user", "discoverability"],

    queryFn: async () => {
      if (!accessToken) {
        throw new Error("You must be logged in.");
      }

      return userService.getDiscoverability(accessToken);
    },

    enabled: !!accessToken,
    staleTime: 1000 * 60 * 5,
  });
}
