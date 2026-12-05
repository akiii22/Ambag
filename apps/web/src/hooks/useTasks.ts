import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/useAuth";
import { taskService } from "../services/task.service";
import type { CreateTaskInput, UpdateTaskInput } from "../types/task.types";



const TASKS_QUERY_KEY = ["tasks"];

export function useTasks() {
  const { accessToken } = useAuth();

  return useQuery({
    queryKey: TASKS_QUERY_KEY,
    queryFn: () => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return taskService.getTasks(accessToken);
    },
    enabled: Boolean(accessToken),
  });
}

export function useCreateTask() {
  const { accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTaskInput) => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return taskService.createTask(accessToken, input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
    },
  });
}

export function useUpdateTask() {
  const { accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      input,
    }: {
      taskId: string;
      input: UpdateTaskInput;
    }) => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return taskService.updateTask(accessToken, taskId, input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
    },
  });
}

export function useDeleteTask() {
  const { accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return taskService.deleteTask(accessToken, taskId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
    },
  });
}