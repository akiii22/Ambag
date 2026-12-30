
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  FolderKanban,
  Crown,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { useGroup } from "../hooks/useGroups";
import { useAuth } from "../context/useAuth";
import StudentSearch from "../components/groups/StudentSearch";

export default function GroupDetailsPage() {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    data: group,
    isLoading,
    isError,
    error,
  } = useGroup(groupId ?? "");

  if (isLoading) {
    return (
      <div className="p-6">
        <p className="text-slate-500">Loading group...</p>
      </div>
    );
  }

  if (isError || !group) {
    return (
      <div className="p-6">
        <button
          onClick={() => navigate("/groups")}
          className="mb-6 flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Groups
        </button>

        <p className="text-red-500">
          {error instanceof Error
            ? error.message
            : "Group not found or you don't have access."}
        </p>
      </div>
    );
  }

  const currentMembership = group.memberships.find(
    (membership) => membership.userId === user?.id,
  );

  const canInviteStudents =
    currentMembership?.role === "owner" ||
    currentMembership?.role === "admin";

  // IDs of students who already belong to this group.
  const existingMemberIds = group.memberships.map(
    (membership) => membership.userId,
  );

  return (
    <div className="space-y-6 p-6">
      {/* Back button */}
      <button
        onClick={() => navigate("/groups")}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to Groups
      </button>

      {/* Group header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {group.name}
            </h1>

            <p className="mt-2 text-slate-500">
              {group.description || "No group description yet."}
            </p>
          </div>

          {currentMembership && (
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-sm font-medium capitalize text-blue-700">
              <UserRound size={15} />
              You're a {currentMembership.role}
            </span>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-6">
          <div className="flex items-center gap-2 text-slate-600">
            <Users size={18} />
            <span>{group._count.memberships} Members</span>
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            <FolderKanban size={18} />
            <span>{group._count.tasks} Tasks</span>
          </div>
        </div>
      </section>

      {/* Group owner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Group Owner
        </h2>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Crown size={20} />
          </div>

          <div>
            <p className="font-medium text-slate-800">
              {group.owner.displayName || "Unnamed student"}
            </p>
            <span className="text-sm text-slate-500">Owner</span>
          </div>

          {group.owner.id === user?.id && (
            <span className="ml-auto rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-600">
              You
            </span>
          )}
        </div>
      </section>

      {/* Invite students */}
      {canInviteStudents && (
        <StudentSearch
          groupId={group.id}
          existingMemberIds={existingMemberIds}
        />
      )}

      {/* Members */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Members
          </h2>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
            {group.memberships.length}
          </span>
        </div>

        <div className="space-y-4">
          {group.memberships.map((membership) => {
            const isCurrentUser = membership.userId === user?.id;

            return (
              <div
                key={membership.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <UserRound size={19} />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-slate-800">
                        {membership.user.displayName ||
                          "Unnamed student"}
                      </p>

                      {isCurrentUser && (
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600">
                          You
                        </span>
                      )}
                    </div>

                    <p className="mt-1 flex items-center gap-1 text-sm capitalize text-slate-500">
                      {membership.role === "owner" && (
                        <Crown size={13} />
                      )}

                      {membership.role === "admin" && (
                        <ShieldCheck size={13} />
                      )}

                      {membership.role}
                    </p>
                  </div>
                </div>

                <span className="text-xs text-slate-400">
                  Joined{" "}
                  {new Date(
                    membership.joinedAt,
                  ).toLocaleDateString()}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
