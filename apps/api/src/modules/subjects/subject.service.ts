
import { prisma } from "../../config/database.js";
import type {
  CreateSubjectInput,
  UpdateSubjectInput,
} from "./subject.schema.js";

// Create a subject
export async function createSubject(
  userId: string,
  input: CreateSubjectInput,
) {
  return prisma.subject.create({
    data: {
      name: input.name,
      description: input.description ?? null,
      ownerId: userId,
    },
  });
}

// Get all subjects belonging to a user
export async function getUserSubjects(userId: string) {
  return prisma.subject.findMany({
    where: {
      ownerId: userId,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      _count: {
        select: {
          tasks: true,
        },
      },
    },
  });
}

// Get one subject belonging to a user
export async function getSubjectById(
  userId: string,
  subjectId: string,
) {
  return prisma.subject.findFirst({
    where: {
      id: subjectId,
      ownerId: userId,
    },
    include: {
      _count: {
        select: {
          tasks: true,
        },
      },
    },
  });
}

// Update a subject
export async function updateSubject(
  userId: string,
  subjectId: string,
  input: UpdateSubjectInput,
) {
  const existingSubject = await prisma.subject.findFirst({
    where: {
      id: subjectId,
      ownerId: userId,
    },
  });

  if (!existingSubject) {
    return null;
  }

  return prisma.subject.update({
    where: {
      id: subjectId,
    },
    data: input,
  });
}

// Delete a subject
export async function deleteSubject(
  userId: string,
  subjectId: string,
) {
  const result = await prisma.subject.deleteMany({
    where: {
      id: subjectId,
      ownerId: userId,
    },
  });

  return result.count > 0;
}
