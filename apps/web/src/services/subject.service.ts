
import type {
  Subject,
  CreateSubjectInput,
  UpdateSubjectInput,
} from "../types/subject.types";

const API_URL = import.meta.env.VITE_API_URL;

interface SubjectsResponse {
  message: string;
  subjects: Subject[];
}

interface SubjectResponse {
  message: string;
  subject: Subject;
}

interface DeleteSubjectResponse {
  message: string;
}

async function subjectRequest<T>(
  endpoint: string,
  accessToken: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}/subjects${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || "Something went wrong. Please try again.",
    );
  }

  return data as T;
}

export const subjectService = {
  async getSubjects(accessToken: string) {
    const response = await subjectRequest<SubjectsResponse>(
      "",
      accessToken,
    );

    return response.subjects;
  },

  async getSubject(accessToken: string, subjectId: string) {
    const response = await subjectRequest<SubjectResponse>(
      `/${encodeURIComponent(subjectId)}`,
      accessToken,
    );

    return response.subject;
  },

  async createSubject(
    accessToken: string,
    input: CreateSubjectInput,
  ) {
    const response = await subjectRequest<SubjectResponse>(
      "",
      accessToken,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );

    return response.subject;
  },

  async updateSubject(
    accessToken: string,
    subjectId: string,
    input: UpdateSubjectInput,
  ) {
    const response = await subjectRequest<SubjectResponse>(
      `/${encodeURIComponent(subjectId)}`,
      accessToken,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      },
    );

    return response.subject;
  },

  async deleteSubject(accessToken: string, subjectId: string) {
    return subjectRequest<DeleteSubjectResponse>(
      `/${encodeURIComponent(subjectId)}`,
      accessToken,
      {
        method: "DELETE",
      },
    );
  },
};
