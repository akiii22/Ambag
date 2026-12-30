
import { Users, Plus, UsersRound, FolderKanban, X } from "lucide-react";
import { useGroups } from "../hooks/useGroups";
import { useState } from "react";
import {useNavigate} from "react-router-dom";
import GroupCard from "../components/groups/GroupCard";
import CreateGroupForm from "../components/groups/CreateGroupForm";

export default function GroupsPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const {
    data: groups = [],
    isLoading,
    isError,
    error,
  } = useGroups();

  const totalMembers = groups.reduce(
    (total, group) => total + group._count.memberships,
    0,
  );

  const navigate = useNavigate();
  return (
    <main className="p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Groups
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Collaborate, organize projects, and work together.
          </p>
        </div>

        <button
  type="button"
  onClick={() => setIsCreateOpen(true)}
  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
>
  <Plus size={18} />
  Create group
</button>
      </div>

      {/* Statistics */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <UsersRound size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                My Groups
              </p>

              <h2 className="text-2xl font-bold text-slate-900">
                {groups.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-cyan-50 p-3 text-cyan-600">
              <Users size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Total Memberships
              </p>

              <h2 className="text-2xl font-bold text-slate-900">
                {totalMembers}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Groups Section */}
      <section className="mt-10">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Your Groups
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Groups you own or have joined.
          </p>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="py-12 text-center text-sm text-slate-500">
            Loading your groups...
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Unable to load groups. Please try again."}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && groups.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <FolderKanban size={26} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No groups yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Create your first group and start collaborating
              with your classmates.
            </p>
          </div>
        )}

        {/* Groups Grid */}
        {!isLoading && !isError && groups.length > 0 && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {groups.map((group) => (
                 <GroupCard
    key={group.id}
    group={group}
    onClick={() => navigate(`/groups/${group.id}`)}
  />
            ))}
          </div>
        )}
      </section>

      {/* Create Group Modal */}
{isCreateOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Create a new group
        </h2>

        <button
          type="button"
          onClick={() => setIsCreateOpen(false)}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          aria-label="Close create group modal"
        >
          <X size={20} />
        </button>
      </div>

      <CreateGroupForm
        onSuccess={() => setIsCreateOpen(false)}
        onCancel={() => setIsCreateOpen(false)}
      />
    </div>
  </div>
)}
    </main>
  );
}
