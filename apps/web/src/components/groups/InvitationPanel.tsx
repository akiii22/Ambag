
import { Check, X, Users, Inbox, Loader2 } from "lucide-react";
import {
  useReceivedInvitations,
  useRespondToInvitation,
} from "../../hooks/useGroups";

interface InvitationPanelProps {
  onClose: () => void;
}

export default function InvitationPanel({
  onClose,
}: InvitationPanelProps) {
  const {
    data: invitations = [],
    isLoading,
    isError,
    error,
  } = useReceivedInvitations();

  const respondMutation = useRespondToInvitation();

  const handleResponse = (
    invitationId: string,
    action: "accept" | "decline",
  ) => {
    respondMutation.mutate({
      invitationId,
      action,
    });
  };

  return (
    <div className="fixed left-4 right-4 top-24 z-[60] flex max-h-[calc(100vh-7rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:left-auto sm:right-6 sm:w-96 lg:left-64 lg:right-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Invitations
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Groups you've been invited to join.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close invitations"
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={19} />
        </button>
      </div>

      {/* Invitation content */}
      <div className="overflow-y-auto p-4">
        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
            <Loader2 size={18} className="animate-spin" />
            Loading invitations...
          </div>
        )}

        {isError && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Unable to load invitations."}
          </div>
        )}

        {!isLoading && !isError && invitations.length === 0 && (
          <div className="py-10 text-center">
            <Inbox
              size={36}
              className="mx-auto mb-3 text-slate-300"
            />
            <h3 className="font-semibold text-slate-800">
              All caught up!
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              You don't have any pending invitations.
            </p>
          </div>
        )}

        {!isLoading &&
          !isError &&
          invitations.map((invitation) => {
            const isResponding =
              respondMutation.isPending &&
              respondMutation.variables?.invitationId === invitation.id;

            return (
              <div
                key={invitation.id}
                className="mb-3 rounded-xl border border-slate-200 p-4 last:mb-0"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                    <Users size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-900">
                      {invitation.group.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Invited by{" "}
                      {invitation.inviter.displayName ||
                        "Unnamed student"}
                    </p>

                    {invitation.group.description && (
                      <p className="mt-2 line-clamp-2 text-xs text-slate-500">
                        {invitation.group.description}
                      </p>
                    )}

                    <p className="mt-2 text-xs text-slate-400">
                      {new Date(
                        invitation.createdAt,
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    disabled={isResponding}
                    onClick={() =>
                      handleResponse(invitation.id, "accept")
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isResponding ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Check size={15} />
                    )}
                    Accept
                  </button>

                  <button
                    type="button"
                    disabled={isResponding}
                    onClick={() =>
                      handleResponse(invitation.id, "decline")
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <X size={15} />
                    Decline
                  </button>
                </div>

                {isResponding && (
                  <p className="mt-2 text-center text-xs text-slate-400">
                    Processing your response...
                  </p>
                )}
              </div>
            );
          })}

        {respondMutation.isError && (
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-600">
            {respondMutation.error.message}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-100 p-3">
        <p className="text-center text-xs text-slate-400">
          Ambag · Your Student Workspace
        </p>
      </div>
    </div>
  );
}
