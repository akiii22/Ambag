
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Users, FolderKanban } from "lucide-react";
import { useGroup } from "../hooks/useGroups";

export default function GroupDetailsPage() {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();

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
        <h1 className="text-2xl font-bold text-slate-900">
          {group.name}
        </h1>

        <p className="mt-2 text-slate-500">
          {group.description || "No group description yet."}
        </p>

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

        <p className="font-medium text-slate-800">
          {group.owner.displayName || "Unnamed student"}
        </p>

        <span className="text-sm text-slate-500">Owner</span>
      </section>

      {/* Members */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Members ({group.memberships.length})
        </h2>

        <div className="space-y-4">
          {group.memberships.map((membership) => (
            <div
              key={membership.id}
              className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0 last:pb-0"
            >
              <div>
                <p className="font-medium text-slate-800">
                  {membership.user.displayName || "Unnamed student"}
                </p>

                <p className="text-sm capitalize text-slate-500">
                  {membership.role}
                </p>
              </div>

              <span className="text-xs text-slate-400">
                Joined{" "}
                {new Date(membership.joinedAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
