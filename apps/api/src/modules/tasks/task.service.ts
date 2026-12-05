
import { prisma } from "../../config/database.js";
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from "./task.schema.js";

// CREATE TASK
export async function createTask(
  userId: string,
  input: CreateTaskInput,
) {
  // Verify that the subject belongs to the authenticated user.
  if (input.subjectId) {
    const subject = await prisma.subject.findFirst({
      where: {
        id: input.subjectId,
        ownerId: userId,
      },
      select: {
        id: true,
      },
    });

    if (!subject) {
      throw new Error("Subject not found.");
    }
  }

  return prisma.task.create({
    data: {
      title: input.title,
      description: input.description ?? null,
      priority: input.priority,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      subjectId: input.subjectId ?? null,

      // Ownership always comes from authenticated user.
      ownerId: userId,
    },
  });
}

// GET ALL USER TASKS
export async function getUserTasks(userId: string) {
  return prisma.task.findMany({
    where: {
      ownerId: userId,
    },
    orderBy: [
      {
        dueDate: "asc",
      },
      {
        createdAt: "desc",
      },
    ],
    include: {
      subject: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}


export async function getTaskById(
  userId: string,
  taskId: string,
) {
  return prisma.task.findFirst({
    where: {
      id: taskId,
      ownerId: userId,
    },
    include: {
      subject: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}



export async function updateTask(
  userId: string,
  taskId: string,
  input: UpdateTaskInput,
) {
  // Verify task ownership.
  const existingTask = await prisma.task.findFirst({
    where: {
      id: taskId,
      ownerId: userId,
    },
    select: {
      id: true,
    },
  });

  if (!existingTask) {
    return null;
  }

  // Verify subject ownership if a new subject is provided.
  if (input.subjectId) {
    const subject = await prisma.subject.findFirst({
      where: {
        id: input.subjectId,
        ownerId: userId,
      },
      select: {
        id: true,
      },
    });

    if (!subject) {
      throw new Error("Subject not found.");
    }
  }

  // Only include fields explicitly provided by the client.
  const data: Record<string, unknown> = {};

  if (input.title !== undefined) data.title = input.title;
  if (input.description !== undefined) data.description = input.description;
  if (input.status !== undefined) data.status = input.status;
  if (input.priority !== undefined) data.priority = input.priority;
  if (input.subjectId !== undefined) data.subjectId = input.subjectId;

  if (input.dueDate !== undefined) {
    data.dueDate = input.dueDate
      ? new Date(input.dueDate)
      : null;
  }

  if (input.status !== undefined) {
    data.completedAt =
      input.status === "completed" ? new Date() : null;
  }

  return prisma.task.update({
    where: {
      id: existingTask.id,
    },
    data,
  });
}



export async function deleteTask(
  userId: string,
  taskId: string,
) {
  const result = await prisma.task.deleteMany({
    where: {
      id: taskId,
      ownerId: userId,
    },
  });

  return result.count > 0;
}



