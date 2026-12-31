
import type { StudentSearchResult } from "../types/group.types";

const API_URL = import.meta.env.VITE_API_URL;

// Response types
interface StudentSearchResponse {
  message: string;
  users: StudentSearchResult[];
}

interface UserDiscoverabilityResponse {
  discoverability: UserDiscoverability;
}

interface UpdateDiscoverabilityResponse {
  message: string;
  user: {
    id: string;
    username: string;
    discoverability: UserDiscoverability;
  };
}

interface UsernameAvailabilityResponse {
  available: boolean;
}

// Supported privacy settings
export type UserDiscoverability =
  | "ALL_STUDENTS"
  | "SCHOOL_ONLY"
  | "NOBODY";

export const userService = {
  // Search for students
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

  // Get current user's discoverability setting
  async getDiscoverability(
    accessToken: string,
  ): Promise<UserDiscoverability> {
    const response = await fetch(
      `${API_URL}/users/me/discoverability`,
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
        data.message || "Unable to retrieve privacy settings.",
      );
    }

    return (data as UserDiscoverabilityResponse).discoverability;
  },

  // Update current user's discoverability setting
  async updateDiscoverability(
    accessToken: string,
    discoverability: UserDiscoverability,
  ): Promise<UserDiscoverability> {
    const response = await fetch(
      `${API_URL}/users/me/discoverability`,
      {
        method: "PATCH",
        credentials: "include",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ discoverability }),
      },
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to update privacy settings.",
      );
    }

    return (data as UpdateDiscoverabilityResponse)
      .user.discoverability;
  },

  // Check username availability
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

    return (data as UsernameAvailabilityResponse).available;
  },
};




