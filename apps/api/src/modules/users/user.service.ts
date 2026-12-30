
import { prisma } from "../../config/database.js";

type SyncUserInput = {
  id: string;
  email?: string;
  displayName?: string;
};

export async function syncUserProfile(input: SyncUserInput) {
  const displayName = input.displayName?.trim();

  return prisma.user.upsert({
    where: {
      id: input.id,
    },
    create: {
      id: input.id,
      displayName: displayName || null,
    },
    update: {
      ...(displayName ? { displayName } : {}),
    },
  });
}


export async function searchUsers(
  currentUserId: string,
  query: string,
) {
  const searchTerm = query.trim();

  if (searchTerm.length < 2) {
    return [];
  }

  return prisma.user.findMany({
    where: {
      id: {
        not: currentUserId,
      },
      displayName: {
        contains: searchTerm,
        mode: "insensitive",
      },
    },
    select: {
      id: true,
      displayName: true,
      avatarUrl: true,
    },
    take: 10,
    orderBy: {
      displayName: "asc",
    },
  });
}

