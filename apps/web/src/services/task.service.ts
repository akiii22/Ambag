
import type {
  Task,
  CreateTaskInput,
  UpdateTaskInput,
} from "../types/task.types";

const API_URL = import.meta.env.VITE_API_URL;

interface TasksResponse {
  message: string;
  tasks: Task[];
}

interface TaskResponse {
  message: string;
  task: Task;
}

interface DeleteTaskResponse {
  message: string;
}

async function taskRequest<T>(
  endpoint: string,
  accessToken: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}/tasks${endpoint}`, {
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

export const taskService = {
  async getTasks(accessToken: string) {
    const response = await taskRequest<TasksResponse>(
      "",
      accessToken,
    );

    return response.tasks;
  },

  async getTask(accessToken: string, taskId: string) {
    const response = await taskRequest<TaskResponse>(
      `/${encodeURIComponent(taskId)}`,
      accessToken,
    );

    return response.task;
  },

  async createTask(
    accessToken: string,
    input: CreateTaskInput,
  ) {
    const response = await taskRequest<TaskResponse>(
      "",
      accessToken,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );

    return response.task;
  },

  async updateTask(
    accessToken: string,
    taskId: string,
    input: UpdateTaskInput,
  ) {
    const response = await taskRequest<TaskResponse>(
      `/${encodeURIComponent(taskId)}`,
      accessToken,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      },
    );

    return response.task;
  },

  async deleteTask(accessToken: string, taskId: string) {
    return taskRequest<DeleteTaskResponse>(
      `/${encodeURIComponent(taskId)}`,
      accessToken,
      {
        method: "DELETE",
      },
    );
  },
};
