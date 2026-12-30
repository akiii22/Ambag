
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/useAuth";
import { userService } from "../services/user.service";

export function useStudentSearch(query: string) {
  const { accessToken } = useAuth();
  const searchTerm = query.trim();

  return useQuery({
    queryKey: ["student-search", searchTerm],

    queryFn: () => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return userService.searchStudents(accessToken, searchTerm);
    },

    enabled: Boolean(accessToken && searchTerm.length >= 2),

    staleTime: 30_000,
  });
}
