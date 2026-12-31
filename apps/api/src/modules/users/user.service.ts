
import { prisma } from "../../config/database.js";

type SyncUserInput = {
  id: string;
  email?: string;
  displayName?: string;
  username?: string;
};

export async function syncUserProfile(input: SyncUserInput) {
  const displayName = input.displayName?.trim();
  const username = input.username?.trim().toLowerCase();

  return prisma.user.upsert({
    where: {
      id: input.id,
    },

    create: {
      id: input.id,
      username: username!,
      displayName: displayName || null,
    },

    update: {
      ...(username ? { username } : {}),
      ...(displayName ? { displayName } : {}),
    },
  });
}

export async function isUsernameAvailable(username: string) {
  const normalizedUsername = username.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: {
      username: normalizedUsername,
    },
    select: {
      id: true,
    },
  });

  return !existingUser;
}


export async function searchUsers(
  currentUserId: string,
  query: string,
) {
  const searchTerm = query.trim();

  if (searchTerm.length < 2) {
    return [];
  }

  // Find the schools where the current student
  // has an active membership.
  const currentUserSchools = await prisma.schoolMembership.findMany({
    where: {
      userId: currentUserId,
      status: "active",
    },
    select: {
      schoolId: true,
    },
  });

  const schoolIds = currentUserSchools.map(
    (membership) => membership.schoolId,
  );

  const normalizedUsernameQuery = searchTerm.toLowerCase();

  return prisma.user.findMany({
    where: {
      id: {
        not: currentUserId,
      },

      OR: [
        // Students who allow discovery across all schools.
        {
          discoverability: "ALL_STUDENTS",
        },

        // Students discoverable within shared schools.
        {
          discoverability: "SCHOOL_ONLY",
          memberships: {
            some: {
              schoolId: {
                in: schoolIds,
              },
              status: "active",
            },
          },
        },
      ],

      AND: [
        {
          OR: [
            {
              username: {
                contains: normalizedUsernameQuery,
              },
            },
            {
              displayName: {
                contains: searchTerm,
                mode: "insensitive",
              },
            },
          ],
        },
      ],
    },

    select: {
      id: true,
      username: true,
      displayName: true,
      avatarUrl: true,
    },

    take: 10,

    orderBy: {
      displayName: "asc",
    },
  });
}


export async function updateUserDiscoverability(
  userId: string,
  discoverability: "ALL_STUDENTS" | "SCHOOL_ONLY" | "NOBODY",
) {
  return prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      discoverability,
    },
    select: {
      id: true,
      username: true,
      discoverability: true,
    },
  });
}

export async function getUserDiscoverability(userId: string) {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      discoverability: true,
    },
  });
}


