export type GroupRole = "owner" | "admin" | "member";

export type GroupInvitationStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "cancelled";

export interface Group {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  _count: {
    memberships: number;
    tasks: number;
  };
  memberships: {
    role: GroupRole;
  }[];
}

export interface CreateGroupInput {
  name: string;
  description?: string | null;
}

export interface UpdateGroupInput {
  name?: string;
  description?: string | null;
}

export interface GroupInvitation {
  id: string;
  groupId: string;
  inviterId: string;
  inviteeId: string;
  status: GroupInvitationStatus;
  createdAt: string;
  respondedAt: string | null;
  group: {
    id: string;
    name: string;
    description: string | null;
  };
  inviter: {
    id: string;
    displayName: string | null;
    avatarUrl: string | null;
  };
}

export interface GroupOwner {
  id: string;
  displayName: string | null;
  avatarUrl: string | null;
}

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  role: GroupRole;
  joinedAt: string;
  user: {
    id: string;
    displayName: string | null;
    avatarUrl: string | null;
  };
}

export interface GroupDetails extends Omit<Group, "memberships"> {
  owner: GroupOwner;
  memberships: GroupMember[];
}

export interface StudentSearchResult {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}