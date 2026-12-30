
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useAuth } from "../context/useAuth";
import { groupService } from "../services/group.service";

import type {
  CreateGroupInput,
  UpdateGroupInput,
} from "../types/group.types";

// Query keys
const GROUPS_QUERY_KEY = ["groups"];

// Fetch all groups belonging to the authenticated student.
export function useGroups() {
  const { accessToken } = useAuth();

  return useQuery({
    queryKey: GROUPS_QUERY_KEY,
    queryFn: () => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return groupService.getGroups(accessToken);
    },
    enabled: Boolean(accessToken),
  });
}

// Create a new group.
export function useCreateGroup() {
  const { accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateGroupInput) => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return groupService.createGroup(accessToken, input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: GROUPS_QUERY_KEY,
      });
    },
  });
}

// Update an existing group.
export function useUpdateGroup() {
  const { accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      groupId,
      input,
    }: {
      groupId: string;
      input: UpdateGroupInput;
    }) => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return groupService.updateGroup(
        accessToken,
        groupId,
        input,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: GROUPS_QUERY_KEY,
      });
    },
  });
}

// Delete an existing group.
export function useDeleteGroup() {
  const { accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (groupId: string) => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return groupService.deleteGroup(accessToken, groupId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: GROUPS_QUERY_KEY,
      });
    },
  });
}


export function useGroup(groupId: string) {
  const { accessToken } = useAuth();

  return useQuery({
    queryKey: [...GROUPS_QUERY_KEY, groupId],
    queryFn: () => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return groupService.getGroup(accessToken, groupId);
    },
    enabled: Boolean(accessToken && groupId),
  });
}

export function useSendGroupInvitation(groupId: string) {
  const { accessToken } = useAuth();

  return useMutation({
    mutationFn: (inviteeId: string) => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return groupService.sendInvitation(
        accessToken,
        groupId,
        inviteeId,
      );
    },
  });
}


export function useReceivedInvitations() {
  const { accessToken } = useAuth();

  return useQuery({
    queryKey: [...GROUPS_QUERY_KEY, "invitations", "received"],
    queryFn: () => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return groupService.getReceivedInvitations(accessToken);
    },
    enabled: Boolean(accessToken),
  });
}

export function useRespondToInvitation() {
  const { accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      invitationId,
      action,
    }: {
      invitationId: string;
      action: "accept" | "decline";
    }) => {
      if (!accessToken) {
        throw new Error("You are not authenticated.");
      }

      return action === "accept"
        ? groupService.acceptInvitation(accessToken, invitationId)
        : groupService.declineInvitation(accessToken, invitationId);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: GROUPS_QUERY_KEY,
      });
    },
  });
}
