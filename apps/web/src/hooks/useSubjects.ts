
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/useAuth";
import { subjectService } from "../services/subject.service";
import type {
  CreateSubjectInput,
  UpdateSubjectInput,
} from "../types/subject.types";

export function useSubjects() {
  const { accessToken } = useAuth();

  return useQuery({
    queryKey: ["subjects"],
    queryFn: () => subjectService.getSubjects(accessToken!),
    enabled: !!accessToken,
  });
}

export function useCreateSubject() {
  const { accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateSubjectInput) =>
      subjectService.createSubject(accessToken!, input),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["subjects"],
      });
    },
  });
}

export function useUpdateSubject() {
  const { accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subjectId,
      input,
    }: {
      subjectId: string;
      input: UpdateSubjectInput;
    }) =>
      subjectService.updateSubject(
        accessToken!,
        subjectId,
        input,
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["subjects"],
      });
    },
  });
}

export function useDeleteSubject() {
  const { accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (subjectId: string) =>
      subjectService.deleteSubject(accessToken!, subjectId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["subjects"],
      });
    },
  });
}
