import type {
  Group,
  GroupInvitation,
  GroupDetails,
  CreateGroupInput,
  UpdateGroupInput,
} from "../types/group.types";

const API_URL = import.meta.env.VITE_API_URL;

interface GroupsResponse {
  message: string;
  groups: Group[];
}

interface GroupResponse {
  message: string;
  group: Group;
}

interface GroupDetailsResponse {
  message: string;
  group: GroupDetails;
}

interface InvitationsResponse {
  message: string;
  invitations: GroupInvitation[];
}

interface InvitationResponse {
  message: string;
  invitation: {
    invitationId: string;
    groupId?: string;
    status: "accepted" | "declined";
  };
}

interface DeleteGroupResponse {
  message: string;
}

interface CreateInvitationResponse {
  message: string;
  invitation: {
    id: string;
    groupId: string;
    inviterId: string;
    inviteeId: string;
    status: "pending";
    createdAt: string;
    respondedAt: string | null;
  };
}

async function groupRequest<T>(
  endpoint: string,
  accessToken: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}/groups${endpoint}`, {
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

export const groupService = {
  async getGroups(accessToken: string) {
    const response = await groupRequest<GroupsResponse>(
      "",
      accessToken,
    );

    return response.groups;
  },

  async getGroup(accessToken: string, groupId: string) {
    const response = await groupRequest<GroupDetailsResponse>(
      `/${encodeURIComponent(groupId)}`,
      accessToken,
    );

    return response.group;
  },

  async createGroup(
    accessToken: string,
    input: CreateGroupInput,
  ) {
    const response = await groupRequest<GroupResponse>(
      "",
      accessToken,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );

    return response.group;
  },

  async updateGroup(
    accessToken: string,
    groupId: string,
    input: UpdateGroupInput,
  ) {
    const response = await groupRequest<GroupResponse>(
      `/${encodeURIComponent(groupId)}`,
      accessToken,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      },
    );

    return response.group;
  },

  async deleteGroup(accessToken: string, groupId: string) {
    return groupRequest<DeleteGroupResponse>(
      `/${encodeURIComponent(groupId)}`,
      accessToken,
      {
        method: "DELETE",
      },
    );
  },

  async sendInvitation(
  accessToken: string,
  groupId: string,
  inviteeId: string,
) {
  const response = await groupRequest<CreateInvitationResponse>(
    `/${encodeURIComponent(groupId)}/invitations`,
    accessToken,
    {
      method: "POST",
      body: JSON.stringify({ inviteeId }),
    },
  );

  return response.invitation;
},

  async getReceivedInvitations(accessToken: string) {
    const response = await groupRequest<InvitationsResponse>(
      "/invitations/received",
      accessToken,
    );

    return response.invitations;
  },

  async acceptInvitation(accessToken: string, invitationId: string) {
    const response = await groupRequest<InvitationResponse>(
      `/invitations/${encodeURIComponent(invitationId)}/accept`,
      accessToken,
      {
        method: "POST",
      },
    );

    return response.invitation;
  },

  async declineInvitation(accessToken: string, invitationId: string) {
    const response = await groupRequest<InvitationResponse>(
      `/invitations/${encodeURIComponent(invitationId)}/decline`,
      accessToken,
      {
        method: "POST",
      },
    );

    return response.invitation;
  },
};

