
import { prisma } from "../../config/database.js";
import type { CreateGroupInput, UpdateGroupInput, CreateGroupInvitationInput } from "./group.schema.js";

// CREATE GROUP
export async function createGroup(
  userId: string,
  input: CreateGroupInput,
) {
  return prisma.$transaction(async (tx) => {
    // 1. Create the group.
    const group = await tx.group.create({
      data: {
        name: input.name,
        description: input.description ?? null,
        ownerId: userId,
      },
    });

    // 2. Add the creator as the group owner.
    await tx.groupMembership.create({
      data: {
        groupId: group.id,
        userId,
        role: "owner",
      },
    });

    // 3. Return the created group.
    return group;
  });
}



// GET ALL GROUPS FOR A USER
export async function getUserGroups(userId: string) {
  return prisma.group.findMany({
    where: {
      memberships: {
        some: {
          userId,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      _count: {
        select: {
          memberships: true,
          tasks: true,
        },
      },
      memberships: {
        where: {
          userId,
        },
        select: {
          role: true,
        },
      },
    },
  });
}



export async function getGroupById(
  userId: string,
  groupId: string,
) {
  return prisma.group.findFirst({
    where: {
      id: groupId,
      memberships: {
        some: {
          userId,
        },
      },
    },
    include: {
      owner: {
        select: {
          id: true,
          displayName: true,
          avatarUrl: true,
        },
      },
      memberships: {
        include: {
          user: {
            select: {
              id: true,
              displayName: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: {
          joinedAt: "asc",
        },
      },
      _count: {
        select: {
          memberships: true,
          tasks: true,
        },
      },
    },
  });
}



export async function updateGroup(
  userId: string,
  groupId: string,
  input: UpdateGroupInput,
) {
  // Check whether the user has permission to update this group.
  const membership = await prisma.groupMembership.findFirst({
    where: {
      groupId,
      userId,
    },
    select: {
      role: true,
    },
  });

  // User is not a member of this group.
  if (!membership) {
    return null;
  }

  // Only owners and admins can update group information.
  if (
    membership.role !== "owner" &&
    membership.role !== "admin"
  ) {
    throw new Error("You do not have permission to update this group.");
  }

  return prisma.group.update({
    where: {
      id: groupId,
    },
    data: {
      ...(input.name !== undefined && {
        name: input.name,
      }),
      ...(input.description !== undefined && {
        description: input.description,
      }),
    },
  });
}



export async function deleteGroup(
  userId: string,
  groupId: string,
) {
  // Only the group owner can delete the group.
  const membership = await prisma.groupMembership.findFirst({
    where: {
      groupId,
      userId,
      role: "owner",
    },
    select: {
      id: true,
    },
  });

  if (!membership) {
    return false;
  }

  // Delete the group.
  // Related records are deleted through database cascade rules.
  const result = await prisma.group.deleteMany({
    where: {
      id: groupId,
      ownerId: userId,
    },
  });

  return result.count > 0;
}


export async function sendGroupInvitation(
  inviterId: string,
  groupId: string,
  input: CreateGroupInvitationInput,
) {
  // 1. Check whether the inviter belongs to the group.
  const inviterMembership = await prisma.groupMembership.findFirst({
    where: {
      groupId,
      userId: inviterId,
    },
    select: {
      role: true,
    },
  });

  if (!inviterMembership) {
    throw new Error("Group not found.");
  }

  // 2. Only owners and admins can invite students.
  if (
    inviterMembership.role !== "owner" &&
    inviterMembership.role !== "admin"
  ) {
    throw new Error("You do not have permission to invite students.");
  }

  // 3. Prevent inviting yourself.
  if (inviterId === input.inviteeId) {
    throw new Error("You cannot invite yourself.");
  }

  // 4. Verify that the invited student exists.
const invitee = await prisma.user.findUnique({
  where: {
    id: input.inviteeId,
  },
  select: {
    id: true,
    discoverability: true,
  },
});



  if (!invitee) {
    throw new Error("Student not found.");
  }


  // 5. Check the invitee's discoverability settings.
if (invitee.discoverability === "NOBODY") {
  throw new Error("This student is not accepting invitations.");
}

if (invitee.discoverability === "SCHOOL_ONLY") {
  // Find the inviter's active school memberships.
  const inviterSchools = await prisma.schoolMembership.findMany({
    where: {
      userId: inviterId,
      status: "active",
    },
    select: {
      schoolId: true,
    },
  });

  const schoolIds = inviterSchools.map(
    (membership) => membership.schoolId,
  );

  // Check whether both students share an active school.
  const sharedSchool = await prisma.schoolMembership.findFirst({
    where: {
      userId: input.inviteeId,
      status: "active",
      schoolId: {
        in: schoolIds,
      },
    },
    select: {
      id: true,
    },
  });

  if (!sharedSchool) {
    throw new Error(
      "You cannot invite this student because of their privacy settings.",
    );
  }
}

  // 5. Prevent inviting existing members.
  const existingMembership = await prisma.groupMembership.findUnique({
    where: {
      groupId_userId: {
        groupId,
        userId: input.inviteeId,
      },
    },
    select: {
      id: true,
    },
  });

  if (existingMembership) {
    throw new Error("Student is already a group member.");
  }

  // 6. Prevent duplicate pending invitations.
  const existingInvitation = await prisma.groupInvitation.findFirst({
    where: {
      groupId,
      inviteeId: input.inviteeId,
      status: "pending",
    },
    select: {
      id: true,
    },
  });

  if (existingInvitation) {
    throw new Error("An invitation is already pending.");
  }

  // 7. Create the invitation.
  return prisma.groupInvitation.create({
    data: {
      groupId,
      inviterId,
      inviteeId: input.inviteeId,
    },
  });
}

export async function acceptGroupInvitation(
  userId: string,
  invitationId: string
) {
  return prisma.$transaction(async (tx) => {
    // 1. Find a pending invitation belonging to the authenticated user.
    const invitation = await tx.groupInvitation.findFirst({
      where: {
        id: invitationId,
        inviteeId: userId,
        status: "pending",
      },
      select: {
        id: true,
        groupId: true,
      },
    });

    if (!invitation) {
      return null;
    }

    // 2. Change the invitation status.
    const updated = await tx.groupInvitation.updateMany({
      where: {
        id: invitation.id,
        inviteeId: userId,
        status: "pending",
      },
      data: {
        status: "accepted",
        respondedAt: new Date(),
      },
    });

    if (updated.count !== 1) {
      return null;
    }

    // 3. Add the student to the group.
    await tx.groupMembership.create({
      data: {
        groupId: invitation.groupId,
        userId,
        role: "member",
      },
    });

    // 4. Return the result.
    return {
      invitationId: invitation.id,
      groupId: invitation.groupId,
      status: "accepted" as const,
    };
  });
}

export async function declineGroupInvitation(
  userId: string,
  invitationId: string
) {
  const result = await prisma.groupInvitation.updateMany({
    where: {
      id: invitationId,
      inviteeId: userId,
      status: "pending",
    },
    data: {
      status: "declined",
      respondedAt: new Date(),
    },
  });

  if (result.count === 0) {
    return null;
  }

  return {
    invitationId,
    status: "declined" as const,
  };
}

export async function getReceivedInvitations(userId: string) {
  return prisma.groupInvitation.findMany({
    where: {
      inviteeId: userId,
      status: "pending",
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      group: {
        select: {
          id: true,
          name: true,
          description: true,
        },
      },
      inviter: {
        select: {
          id: true,
          displayName: true,
          avatarUrl: true,
        },
      },
    },
  });
}

