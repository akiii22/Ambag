
import type { StudentSearchResult } from "../types/group.types";

const API_URL = import.meta.env.VITE_API_URL;

interface StudentSearchResponse {
  message: string;
  users: StudentSearchResult[];
}



export const userService = {
  async searchStudents(
    accessToken: string,
    query: string,
  ): Promise<StudentSearchResult[]> {
    const params = new URLSearchParams({ q: query });

    const response = await fetch(
      `${API_URL}/users/search?${params.toString()}`,
      {
        method: "GET",
        credentials: "include",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to search students.",
      );
    }

    return (data as StudentSearchResponse).users;
  },

  async checkUsernameAvailability(
    username: string,
  ): Promise<boolean> {
    const params = new URLSearchParams({ username });

    const response = await fetch(
      `${API_URL}/users/username-availability?${params.toString()}`,
      {
        method: "GET",
        credentials: "include",
      },
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to check username availability.",
      );
    }

    return data.available;
  },
};

